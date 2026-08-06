const { pool } = require("../config/db");
const carritoModel = require("./carritoModel");

async function listarMetodosPago() {
    const [rows] = await pool.query(
        `
    SELECT
      id_metodo_pago AS idMetodoPago,
      nombre,
      descripcion
    FROM metodos_pago
    WHERE estado = 1
    ORDER BY id_metodo_pago ASC
    `
    );

    return rows;
}

async function obtenerClientePorUsuario(idUsuario) {
    const [rows] = await pool.query(
        `
    SELECT id_cliente AS idCliente
    FROM clientes
    WHERE id_usuario = ?
    LIMIT 1
    `,
        [idUsuario]
    );

    return rows[0];
}


function obtenerFechaActualISO() {
    const hoy = new Date();
    const fechaLocal = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000);
    return fechaLocal.toISOString().slice(0, 10);
}

function validarFechaEntrega(fechaEntrega, nombreProducto) {
    if (!fechaEntrega) {
        throw new Error(`Seleccione la fecha de entrega o recojo para ${nombreProducto}`);
    }

    const fechaLimpia = String(fechaEntrega).slice(0, 10);

    if (fechaLimpia < obtenerFechaActualISO()) {
        throw new Error(`La fecha de entrega o recojo de ${nombreProducto} no puede ser anterior al día actual`);
    }

    return fechaLimpia;
}

function leerPersonalizacion(personalizacionJson) {
    if (!personalizacionJson) return null;

    try {
        if (typeof personalizacionJson === "string") {
            return JSON.parse(personalizacionJson);
        }

        return personalizacionJson;
    } catch {
        return null;
    }
}

async function registrarSalidaInventarioPorPedido(connection, item, carrito, idPedido, codigoPedido) {
    const [stockRows] = await connection.query(
        `
    SELECT
      id_producto_sucursal AS idProductoSucursal,
      stock
    FROM producto_sucursal
    WHERE id_producto = ?
      AND id_sucursal = ?
    FOR UPDATE
    `,
        [item.idProducto, carrito.idSucursal]
    );

    const stockItem = stockRows[0];

    if (!stockItem) {
        throw new Error(
            `No existe stock para ${item.nombre} en la sucursal seleccionada`
        );
    }

    const stockAnterior = Number(stockItem.stock || 0);
    const cantidad = Number(item.cantidad || 0);

    if (stockAnterior < cantidad) {
        throw new Error(`Stock insuficiente para ${item.nombre}`);
    }

    const stockNuevo = stockAnterior - cantidad;

    await connection.query(
        `
    UPDATE producto_sucursal
    SET stock = ?,
        estado = ?
    WHERE id_producto_sucursal = ?
    `,
        [
            stockNuevo,
            stockNuevo <= 0 ? "AGOTADO" : "DISPONIBLE",
            stockItem.idProductoSucursal,
        ]
    );

    await connection.query(
        `
    INSERT INTO movimientos_inventario
    (
      id_producto_sucursal,
      id_trabajador,
      id_pedido,
      tipo_movimiento,
      cantidad,
      stock_anterior,
      stock_nuevo,
      motivo,
      referencia,
      observacion
    )
    VALUES (?, NULL, ?, 'SALIDA', ?, ?, ?, ?, ?, ?)
    `,
        [
            stockItem.idProductoSucursal,
            idPedido,
            cantidad,
            stockAnterior,
            stockNuevo,
            "Venta por pedido",
            codigoPedido,
            `Salida automática generada por el pedido ${codigoPedido}`,
        ]
    );
}

async function crearPedidoDesdeCarrito(idUsuario, datos) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const cliente = await obtenerClientePorUsuario(idUsuario);

        if (!cliente) {
            throw new Error("Cliente no encontrado");
        }

        const carrito = await carritoModel.obtenerCarrito(idUsuario);

        if (!carrito.idCarrito || carrito.items.length === 0) {
            throw new Error("El carrito está vacío");
        }

        const envioItems = Array.isArray(datos.envioItems) ? datos.envioItems : [];
        const pedidosGenerados = [];

        for (const item of carrito.items) {
            if (Number(item.stock) < Number(item.cantidad)) {
                throw new Error(`Stock insuficiente para ${item.nombre}`);
            }

            const envioItem =
                envioItems.find(
                    (envio) => Number(envio.idDetalle) === Number(item.idDetalle)
                ) || {};

            const tipoEntrega =
                envioItem.tipoEntrega || datos.tipoEntrega || "ENVIO_DOMICILIO";

            const costoEnvioItem =
                tipoEntrega === "RECOJO_TIENDA"
                    ? 0
                    : Number(envioItem.costoEnvio ?? datos.costoEnvio ?? 15);

            const descuentoItem = 0;
            const subtotalItem = Number(item.subtotal || 0);
            const totalItem = subtotalItem + costoEnvioItem - descuentoItem;

            const fechaEntrega = validarFechaEntrega(
                envioItem.fechaEntrega || datos.fechaEntrega,
                item.nombre
            );

            const direccionEntrega =
                envioItem.direccionEntrega || datos.direccionEntrega || "";

            const referenciaEntrega =
                envioItem.referenciaEntrega || datos.referenciaEntrega || "";

            const [pedidoResult] = await connection.query(
                `
        INSERT INTO pedidos
        (
          codigo_pedido,
          id_cliente,
          id_sucursal,
          fecha_entrega,
          tipo_entrega,
          direccion_entrega,
          referencia,
          subtotal,
          costo_envio,
          descuento,
          total,
          estado
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMADO')
        `,
                [
                    "TEMP",
                    cliente.idCliente,
                    carrito.idSucursal,
                    fechaEntrega,
                    tipoEntrega,
                    direccionEntrega,
                    referenciaEntrega,
                    subtotalItem,
                    costoEnvioItem,
                    descuentoItem,
                    totalItem,
                ]
            );

            const idPedido = pedidoResult.insertId;
            const codigoPedido = `PED-${String(idPedido).padStart(6, "0")}`;

            await connection.query(
                `
        UPDATE pedidos
        SET codigo_pedido = ?
        WHERE id_pedido = ?
        `,
                [codigoPedido, idPedido]
            );

            const [detalleResult] = await connection.query(
                `
        INSERT INTO pedido_detalle
        (
          id_pedido,
          id_producto,
          cantidad,
          precio_unitario,
          subtotal
        )
        VALUES (?, ?, ?, ?, ?)
        `,
                [
                    idPedido,
                    item.idProducto,
                    item.cantidad,
                    item.precioUnitario,
                    item.subtotal,
                ]
            );

            const idPedidoDetalle = detalleResult.insertId;

            if (Number(item.esPersonalizado) === 1 && item.personalizacionJson) {
                const personalizacion = leerPersonalizacion(item.personalizacionJson);

                if (personalizacion) {
                    await connection.query(
                        `
            INSERT INTO personalizacion_pastel
            (
              id_pedido,
              id_pedido_detalle,
              forma,
              tamano,
              porciones,
              sabor_masa,
              relleno,
              decoracion,
              color_predominante,
              mensaje,
              color_mensaje,
              ubicacion_mensaje,
              precio_estimado
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `,
                        [
                            idPedido,
                            idPedidoDetalle,
                            personalizacion.forma?.nombre || null,
                            personalizacion.tamano?.nombre || null,
                            personalizacion.tamano?.porciones || null,
                            personalizacion.saborMasa?.nombre || null,
                            personalizacion.relleno?.nombre || null,
                            personalizacion.decoracion?.nombre || null,
                            personalizacion.colorDecoracion?.nombre || null,
                            personalizacion.mensaje || null,
                            personalizacion.colorMensaje?.nombre || null,
                            personalizacion.ubicacionMensaje?.nombre || null,
                            personalizacion.precioEstimado || item.precioUnitario,
                        ]
                    );
                }
            }

            await registrarSalidaInventarioPorPedido(
                connection,
                item,
                carrito,
                idPedido,
                codigoPedido
            );

            await connection.query(
                `
        INSERT INTO pagos
        (
          id_pedido,
          id_metodo_pago,
          monto,
          estado_pago,
          codigo_operacion
        )
        VALUES (?, ?, ?, 'PENDIENTE', ?)
        `,
                [
                    idPedido,
                    datos.idMetodoPago,
                    totalItem,
                    datos.codigoOperacion || null,
                ]
            );

            await connection.query(
                `
        INSERT INTO seguimiento_pedido
        (
          id_pedido,
          estado,
          descripcion
        )
        VALUES (?, 'CONFIRMADO', 'Pedido registrado desde la tienda web')
        `,
                [idPedido]
            );

            pedidosGenerados.push({
                idPedido,
                codigoPedido,
                subtotal: subtotalItem,
                costoEnvio: costoEnvioItem,
                descuento: descuentoItem,
                total: totalItem,
            });
        }

        await connection.query(
            `
      UPDATE carritos
      SET estado = 'CONVERTIDO'
      WHERE id_carrito = ?
      `,
            [carrito.idCarrito]
        );

        await connection.query(
            `
      UPDATE carrito_detalle
      SET estado = 0
      WHERE id_carrito = ?
      `,
            [carrito.idCarrito]
        );

        await connection.commit();

        return {
            codigoPedido: pedidosGenerados
                .map((pedido) => pedido.codigoPedido)
                .join(", "),
            pedidos: pedidosGenerados,
            totalGeneral: pedidosGenerados.reduce(
                (total, pedido) => total + Number(pedido.total),
                0
            ),
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

module.exports = {
    listarMetodosPago,
    crearPedidoDesdeCarrito,
};