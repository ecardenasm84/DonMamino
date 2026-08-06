const { pool } = require("../config/db");

function esPerfilAdministrador(perfil) {
    const perfilTexto = String(perfil || "").trim().toUpperCase();
    return perfilTexto === "ADMINISTRADOR" || perfilTexto.includes("ADMIN");
}

function crearFiltroInventario(filtros = {}, aliasSucursal = "ps") {
    const where = [];
    const params = [];

    const esAdmin = esPerfilAdministrador(filtros.perfil);

    if (esAdmin) {
        if (
            filtros.idSucursalSeleccionada &&
            filtros.idSucursalSeleccionada !== "TODOS"
        ) {
            where.push(`${aliasSucursal}.id_sucursal = ?`);
            params.push(Number(filtros.idSucursalSeleccionada));
        }
    } else {
        where.push(`${aliasSucursal}.id_sucursal = ?`);
        params.push(Number(filtros.idSucursal || 0));
    }

    if (filtros.buscar) {
        where.push(`
      (
        p.nombre LIKE ?
        OR p.sku LIKE ?
        OR c.nombre LIKE ?
        OR s.nombre LIKE ?
      )
    `);

        const buscar = `%${filtros.buscar}%`;

        params.push(buscar, buscar, buscar, buscar);
    }

    return {
        where,
        params,
        esAdmin,
    };
}

async function listarInventario(filtros = {}) {
    const filtro = crearFiltroInventario(filtros, "ps");

    const whereSql = filtro.where.length
        ? `WHERE ${filtro.where.join(" AND ")}`
        : "";

    const [stock] = await pool.query(
        `
    SELECT
      ps.id_producto_sucursal AS idProductoSucursal,
      ps.id_producto AS idProducto,
      ps.id_sucursal AS idSucursal,
      p.nombre AS producto,
      p.sku,
      p.imagen,
      c.nombre AS categoria,
      s.nombre AS sucursal,
      s.distrito,
      ps.stock,
      ps.stock_minimo AS stockMinimo,
      ps.estado
    FROM producto_sucursal ps
    INNER JOIN productos p ON p.id_producto = ps.id_producto
    INNER JOIN categorias c ON c.id_categoria = p.id_categoria
    INNER JOIN sucursales s ON s.id_sucursal = ps.id_sucursal
    ${whereSql}
    ORDER BY s.nombre ASC, p.nombre ASC
    `,
        filtro.params
    );

    const resumen = {
        productos: stock.length,
        stockTotal: stock.reduce((total, item) => total + Number(item.stock || 0), 0),
        bajoStock: stock.filter(
            (item) => Number(item.stock || 0) <= Number(item.stockMinimo || 0)
        ).length,
        agotados: stock.filter((item) => Number(item.stock || 0) <= 0).length,
    };

    const [sucursales] = await pool.query(
        `
    SELECT
      id_sucursal AS idSucursal,
      nombre
    FROM sucursales
    WHERE estado = 1
    ORDER BY nombre ASC
    `
    );

    return {
        alcance: filtro.esAdmin ? "TODAS_LAS_SUCURSALES" : "MI_SUCURSAL",
        sucursales: filtro.esAdmin ? sucursales : [],
        resumen,
        stock,
    };
}

async function listarMovimientosInventario(filtros = {}) {
    const filtro = crearFiltroInventario(filtros, "ps");

    const where = [...filtro.where];
    const params = [...filtro.params];

    if (filtros.tipoMovimiento && filtros.tipoMovimiento !== "TODOS") {
        where.push("mi.tipo_movimiento = ?");
        params.push(filtros.tipoMovimiento);
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

    const [rows] = await pool.query(
        `
    SELECT
      mi.id_movimiento AS idMovimiento,
      mi.id_producto_sucursal AS idProductoSucursal,
      mi.id_pedido AS idPedido,
      pe.codigo_pedido AS codigoPedido,
      mi.id_trabajador AS idTrabajador,
      ut.nombre_completo AS trabajador,
      mi.tipo_movimiento AS tipoMovimiento,
      mi.cantidad,
      mi.stock_anterior AS stockAnterior,
      mi.stock_nuevo AS stockNuevo,
      mi.motivo,
      mi.referencia,
      mi.observacion,
      mi.fecha_movimiento AS fechaMovimiento,

      p.nombre AS producto,
      p.sku,
      p.imagen,
      c.nombre AS categoria,
      s.nombre AS sucursal
    FROM movimientos_inventario mi
    INNER JOIN producto_sucursal ps 
      ON ps.id_producto_sucursal = mi.id_producto_sucursal
    INNER JOIN productos p 
      ON p.id_producto = ps.id_producto
    INNER JOIN categorias c 
      ON c.id_categoria = p.id_categoria
    INNER JOIN sucursales s 
      ON s.id_sucursal = ps.id_sucursal
    LEFT JOIN trabajadores t 
      ON t.id_trabajador = mi.id_trabajador
    LEFT JOIN usuarios ut 
      ON ut.id_usuario = t.id_usuario
    LEFT JOIN pedidos pe 
      ON pe.id_pedido = mi.id_pedido
    ${whereSql}
    ORDER BY mi.fecha_movimiento DESC
    LIMIT 300
    `,
        params
    );

    return rows;
}

async function registrarMovimientoInventario(datos = {}) {
    const tipoMovimiento = String(datos.tipoMovimiento || "").trim().toUpperCase();

    const tiposPermitidos = ["ENTRADA", "SALIDA", "AJUSTE"];

    if (!tiposPermitidos.includes(tipoMovimiento)) {
        throw new Error("Tipo de movimiento no permitido");
    }

    const idProductoSucursal = Number(datos.idProductoSucursal || 0);
    const cantidad = Number(datos.cantidad || 0);
    const stockNuevoAjuste = Number(datos.stockNuevo || 0);

    if (!idProductoSucursal) {
        throw new Error("Seleccione un producto de inventario");
    }

    if (tipoMovimiento !== "AJUSTE" && cantidad <= 0) {
        throw new Error("La cantidad debe ser mayor a cero");
    }

    if (tipoMovimiento === "AJUSTE" && stockNuevoAjuste < 0) {
        throw new Error("El stock nuevo no puede ser negativo");
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.query(
            `
      SELECT
        ps.id_producto_sucursal AS idProductoSucursal,
        ps.id_producto AS idProducto,
        ps.id_sucursal AS idSucursal,
        ps.stock,
        ps.stock_minimo AS stockMinimo,
        p.nombre AS producto
      FROM producto_sucursal ps
      INNER JOIN productos p ON p.id_producto = ps.id_producto
      WHERE ps.id_producto_sucursal = ?
      FOR UPDATE
      `,
            [idProductoSucursal]
        );

        const item = rows[0];

        if (!item) {
            throw new Error("Producto de inventario no encontrado");
        }

        const esAdmin = esPerfilAdministrador(datos.perfil);

        if (!esAdmin && Number(item.idSucursal) !== Number(datos.idSucursal)) {
            throw new Error("No tiene permiso para mover inventario de esta sucursal");
        }

        const stockAnterior = Number(item.stock || 0);
        let stockNuevo = stockAnterior;
        let cantidadMovimiento = cantidad;

        if (tipoMovimiento === "ENTRADA") {
            stockNuevo = stockAnterior + cantidad;
            cantidadMovimiento = cantidad;
        }

        if (tipoMovimiento === "SALIDA") {
            if (stockAnterior < cantidad) {
                throw new Error(`Stock insuficiente para ${item.producto}`);
            }

            stockNuevo = stockAnterior - cantidad;
            cantidadMovimiento = cantidad;
        }

        if (tipoMovimiento === "AJUSTE") {
            stockNuevo = stockNuevoAjuste;
            cantidadMovimiento = stockNuevo - stockAnterior;
        }

        const nuevoEstado = stockNuevo <= 0 ? "AGOTADO" : "DISPONIBLE";

        await connection.query(
            `
      UPDATE producto_sucursal
      SET stock = ?,
          estado = ?
      WHERE id_producto_sucursal = ?
      `,
            [stockNuevo, nuevoEstado, idProductoSucursal]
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
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
            [
                idProductoSucursal,
                datos.idTrabajador || null,
                datos.idPedido || null,
                tipoMovimiento,
                cantidadMovimiento,
                stockAnterior,
                stockNuevo,
                datos.motivo || null,
                datos.referencia || null,
                datos.observacion || null,
            ]
        );

        await connection.commit();

        return {
            stockAnterior,
            stockNuevo,
            tipoMovimiento,
            cantidad: cantidadMovimiento,
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

module.exports = {
    listarInventario,
    listarMovimientosInventario,
    registrarMovimientoInventario,
};