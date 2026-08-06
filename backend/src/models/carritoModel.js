const { pool } = require("../config/db");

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

async function obtenerCarritoAbiertoPorCliente(idCliente) {
    const [rows] = await pool.query(
        `
    SELECT
      id_carrito AS idCarrito,
      id_sucursal AS idSucursal
    FROM carritos
    WHERE id_cliente = ?
      AND estado = 'ABIERTO'
    ORDER BY id_carrito DESC
    LIMIT 1
    `,
        [idCliente]
    );

    return rows[0];
}

async function contarItemsCarrito(idCarrito) {
    const [rows] = await pool.query(
        `
    SELECT COALESCE(SUM(cantidad), 0) AS total
    FROM carrito_detalle
    WHERE id_carrito = ?
      AND estado = 1
    `,
        [idCarrito]
    );

    return Number(rows[0]?.total || 0);
}

async function crearCarrito(idCliente, idSucursal) {
    const [result] = await pool.query(
        `
    INSERT INTO carritos (id_cliente, id_sucursal, estado)
    VALUES (?, ?, 'ABIERTO')
    `,
        [idCliente, idSucursal]
    );

    return result.insertId;
}

async function actualizarSucursalCarrito(idCarrito, idSucursal) {
    await pool.query(
        `
    UPDATE carritos
    SET id_sucursal = ?
    WHERE id_carrito = ?
    `,
        [idSucursal, idCarrito]
    );
}

async function obtenerProductoSucursal(idProducto, idSucursal) {
    const [rows] = await pool.query(
        `
    SELECT
      p.id_producto AS idProducto,
      p.nombre,
      p.precio,
      p.precio_oferta AS precioOferta,
      COALESCE(p.precio_oferta, p.precio) AS precioFinal,
      ps.stock
    FROM productos p
    INNER JOIN producto_sucursal ps ON ps.id_producto = p.id_producto
    WHERE p.id_producto = ?
      AND ps.id_sucursal = ?
      AND (p.estado = 'ACTIVO' OR p.estado = 1)
      AND (ps.estado = 'DISPONIBLE' OR ps.estado = 1)
    LIMIT 1
    `,
        [idProducto, idSucursal]
    );

    return rows[0];
}

async function prepararCarritoParaCliente(idCliente, idSucursal) {
    let carrito = await obtenerCarritoAbiertoPorCliente(idCliente);

    if (carrito && Number(carrito.idSucursal) !== Number(idSucursal)) {
        const totalItems = await contarItemsCarrito(carrito.idCarrito);

        if (totalItems > 0) {
            return {
                ok: false,
                codigo: 400,
                mensaje:
                    "Ya tienes productos de otra sucursal en el carrito. Finaliza o vacía el carrito antes de cambiar de sucursal.",
            };
        }

        await actualizarSucursalCarrito(carrito.idCarrito, idSucursal);

        carrito = {
            ...carrito,
            idSucursal,
        };
    }

    let idCarrito = carrito?.idCarrito;

    if (!idCarrito) {
        idCarrito = await crearCarrito(idCliente, idSucursal);
    }

    return {
        ok: true,
        idCarrito,
    };
}

async function agregarProducto(idUsuario, idSucursal, idProducto, cantidad = 1) {
    const cliente = await obtenerClientePorUsuario(idUsuario);

    if (!cliente) {
        return {
            ok: false,
            codigo: 404,
            mensaje: "Cliente no encontrado",
        };
    }

    const producto = await obtenerProductoSucursal(idProducto, idSucursal);

    if (!producto) {
        return {
            ok: false,
            codigo: 404,
            mensaje: "Producto no disponible en esta sucursal",
        };
    }

    if (Number(producto.stock) < Number(cantidad)) {
        return {
            ok: false,
            codigo: 400,
            mensaje: "Stock insuficiente",
        };
    }

    const carritoPreparado = await prepararCarritoParaCliente(
        cliente.idCliente,
        idSucursal
    );

    if (!carritoPreparado.ok) {
        return carritoPreparado;
    }

    const idCarrito = carritoPreparado.idCarrito;

    const [detalleExistente] = await pool.query(
        `
    SELECT
      id_carrito_detalle AS idDetalle,
      cantidad
    FROM carrito_detalle
    WHERE id_carrito = ?
      AND id_producto = ?
      AND estado = 1
      AND COALESCE(es_personalizado, 0) = 0
    LIMIT 1
    `,
        [idCarrito, idProducto]
    );

    const precioUnitario = Number(producto.precioFinal);

    if (detalleExistente.length > 0) {
        const nuevaCantidad =
            Number(detalleExistente[0].cantidad) + Number(cantidad);

        if (Number(producto.stock) < nuevaCantidad) {
            return {
                ok: false,
                codigo: 400,
                mensaje: "No hay stock suficiente para agregar más unidades",
            };
        }

        await pool.query(
            `
      UPDATE carrito_detalle
      SET cantidad = ?,
          precio_unitario = ?,
          subtotal = ?
      WHERE id_carrito_detalle = ?
      `,
            [
                nuevaCantidad,
                precioUnitario,
                nuevaCantidad * precioUnitario,
                detalleExistente[0].idDetalle,
            ]
        );
    } else {
        await pool.query(
            `
      INSERT INTO carrito_detalle
      (
        id_carrito,
        id_producto,
        cantidad,
        precio_unitario,
        subtotal,
        estado,
        es_personalizado,
        nombre_personalizado,
        personalizacion_json
      )
      VALUES (?, ?, ?, ?, ?, 1, 0, NULL, NULL)
      `,
            [
                idCarrito,
                idProducto,
                cantidad,
                precioUnitario,
                cantidad * precioUnitario,
            ]
        );
    }

    return {
        ok: true,
        mensaje: "Producto agregado al carrito",
    };
}

async function agregarProductoPersonalizado(datos) {
    const {
        idUsuario,
        idSucursal,
        idProducto,
        cantidad = 1,
        precioEstimado,
        personalizacion,
    } = datos;

    const cliente = await obtenerClientePorUsuario(idUsuario);

    if (!cliente) {
        return {
            ok: false,
            codigo: 404,
            mensaje: "Cliente no encontrado",
        };
    }

    const carritoPreparado = await prepararCarritoParaCliente(
        cliente.idCliente,
        idSucursal
    );

    if (!carritoPreparado.ok) {
        return carritoPreparado;
    }

    const idCarrito = carritoPreparado.idCarrito;

    const nombrePersonalizado = `Pastel personalizado - ${personalizacion?.forma?.nombre || "Personalizado"
        }`;

    const precioUnitario = Number(precioEstimado || 0);
    const cantidadFinal = Number(cantidad || 1);

    await pool.query(
        `
    INSERT INTO carrito_detalle
    (
      id_carrito,
      id_producto,
      cantidad,
      precio_unitario,
      subtotal,
      estado,
      es_personalizado,
      nombre_personalizado,
      personalizacion_json
    )
    VALUES (?, ?, ?, ?, ?, 1, 1, ?, ?)
    `,
        [
            idCarrito,
            idProducto,
            cantidadFinal,
            precioUnitario,
            cantidadFinal * precioUnitario,
            nombrePersonalizado,
            JSON.stringify(personalizacion),
        ]
    );

    return {
        ok: true,
        mensaje: "Pastel personalizado agregado al carrito",
    };
}

async function obtenerCarrito(idUsuario) {
    const cliente = await obtenerClientePorUsuario(idUsuario);

    if (!cliente) {
        return {
            idCarrito: null,
            idSucursal: null,
            sucursal: null,
            items: [],
            subtotal: 0,
            cantidadItems: 0,
        };
    }

    const carrito = await obtenerCarritoAbiertoPorCliente(cliente.idCliente);

    if (!carrito) {
        return {
            idCarrito: null,
            idSucursal: null,
            sucursal: null,
            items: [],
            subtotal: 0,
            cantidadItems: 0,
        };
    }

    const [sucursalRows] = await pool.query(
        `
    SELECT nombre
    FROM sucursales
    WHERE id_sucursal = ?
    LIMIT 1
    `,
        [carrito.idSucursal]
    );

    const [items] = await pool.query(
        `
    SELECT
      cd.id_carrito_detalle AS idDetalle,
      p.id_producto AS idProducto,
      CASE
        WHEN COALESCE(cd.es_personalizado, 0) = 1 THEN cd.nombre_personalizado
        ELSE p.nombre
      END AS nombre,
      p.descripcion,
      p.imagen,
      cd.cantidad,
      cd.precio_unitario AS precioUnitario,
      cd.subtotal,
      COALESCE(ps.stock, 9999) AS stock,
      COALESCE(cd.es_personalizado, 0) AS esPersonalizado,
      cd.personalizacion_json AS personalizacionJson
    FROM carrito_detalle cd
    INNER JOIN productos p ON p.id_producto = cd.id_producto
    LEFT JOIN producto_sucursal ps
      ON ps.id_producto = p.id_producto
      AND ps.id_sucursal = ?
    WHERE cd.id_carrito = ?
      AND cd.estado = 1
    ORDER BY cd.id_carrito_detalle DESC
    `,
        [carrito.idSucursal, carrito.idCarrito]
    );

    const subtotal = items.reduce(
        (total, item) => total + Number(item.subtotal),
        0
    );

    const cantidadItems = items.reduce(
        (total, item) => total + Number(item.cantidad),
        0
    );

    return {
        idCarrito: carrito.idCarrito,
        idSucursal: carrito.idSucursal,
        sucursal: sucursalRows[0]?.nombre || "",
        items,
        subtotal,
        cantidadItems,
    };
}

async function actualizarCantidad(idDetalle, cantidad) {
    const [rows] = await pool.query(
        `
    SELECT
      cd.id_carrito_detalle AS idDetalle,
      cd.precio_unitario AS precioUnitario,
      COALESCE(cd.es_personalizado, 0) AS esPersonalizado,
      COALESCE(ps.stock, 9999) AS stock
    FROM carrito_detalle cd
    INNER JOIN carritos c ON c.id_carrito = cd.id_carrito
    LEFT JOIN producto_sucursal ps
      ON ps.id_producto = cd.id_producto
      AND ps.id_sucursal = c.id_sucursal
    WHERE cd.id_carrito_detalle = ?
      AND cd.estado = 1
    LIMIT 1
    `,
        [idDetalle]
    );

    const item = rows[0];

    if (!item) {
        return {
            ok: false,
            codigo: 404,
            mensaje: "Producto no encontrado en el carrito",
        };
    }

    if (Number(cantidad) > Number(item.stock)) {
        return {
            ok: false,
            codigo: 400,
            mensaje: "Cantidad mayor al stock disponible",
        };
    }

    if (Number(cantidad) <= 0) {
        await pool.query(
            `
      UPDATE carrito_detalle
      SET estado = 0
      WHERE id_carrito_detalle = ?
      `,
            [idDetalle]
        );

        return {
            ok: true,
            mensaje: "Producto eliminado del carrito",
        };
    }

    await pool.query(
        `
    UPDATE carrito_detalle
    SET cantidad = ?,
        subtotal = ?
    WHERE id_carrito_detalle = ?
    `,
        [cantidad, Number(cantidad) * Number(item.precioUnitario), idDetalle]
    );

    return {
        ok: true,
        mensaje: "Carrito actualizado",
    };
}

async function eliminarItem(idDetalle) {
    await pool.query(
        `
    UPDATE carrito_detalle
    SET estado = 0
    WHERE id_carrito_detalle = ?
    `,
        [idDetalle]
    );

    return {
        ok: true,
        mensaje: "Producto eliminado del carrito",
    };
}

async function contarItems(idUsuario) {
    const carrito = await obtenerCarrito(idUsuario);
    return carrito.cantidadItems || 0;
}

module.exports = {
    agregarProducto,
    agregarProductoPersonalizado,
    obtenerCarrito,
    actualizarCantidad,
    eliminarItem,
    contarItems,
};