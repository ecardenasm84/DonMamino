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

async function listarPedidosPorUsuario(idUsuario, estadoFiltro = "TODOS") {
    const cliente = await obtenerClientePorUsuario(idUsuario);

    if (!cliente) {
        return [];
    }

    const params = [cliente.idCliente];

    let whereEstado = "";

    if (estadoFiltro && estadoFiltro !== "TODOS") {
        whereEstado = " AND p.estado = ? ";
        params.push(estadoFiltro);
    }

    const [pedidos] = await pool.query(
        `
    SELECT
      p.id_pedido AS idPedido,
      p.codigo_pedido AS codigoPedido,
      p.fecha_pedido AS fechaPedido,
      p.fecha_entrega AS fechaEntrega,
      p.tipo_entrega AS tipoEntrega,
      p.direccion_entrega AS direccionEntrega,
      p.referencia,
      p.subtotal,
      p.costo_envio AS costoEnvio,
      p.descuento,
      p.total,
      p.estado,
      s.nombre AS sucursal,
      mp.nombre AS metodoPago,
      pa.estado_pago AS estadoPago
    FROM pedidos p
    INNER JOIN sucursales s ON s.id_sucursal = p.id_sucursal
    LEFT JOIN pagos pa ON pa.id_pedido = p.id_pedido
    LEFT JOIN metodos_pago mp ON mp.id_metodo_pago = pa.id_metodo_pago
    WHERE p.id_cliente = ?
    ${whereEstado}
    ORDER BY p.fecha_pedido DESC
    `,
        params
    );

    if (pedidos.length === 0) {
        return [];
    }

    const idsPedidos = pedidos.map((pedido) => pedido.idPedido);

    const [detalles] = await pool.query(
        `
  SELECT
    pd.id_pedido AS idPedido,
    pd.id_pedido_detalle AS idPedidoDetalle,
    pd.id_producto AS idProducto,
    CASE
      WHEN pp.id_personalizacion IS NOT NULL THEN 'Pastel personalizado'
      ELSE p.nombre
    END AS nombre,
    CASE
      WHEN pp.id_personalizacion IS NOT NULL THEN CONCAT_WS(' | ',
        CONCAT('Forma: ', COALESCE(pp.forma, '-')),
        CONCAT('Tamaño: ', COALESCE(pp.tamano, '-')),
        CONCAT('Porciones: ', COALESCE(pp.porciones, '-')),
        CONCAT('Masa: ', COALESCE(pp.sabor_masa, '-')),
        CONCAT('Relleno: ', COALESCE(pp.relleno, '-')),
        CONCAT('Decoración: ', COALESCE(pp.decoracion, '-')),
        CONCAT('Color: ', COALESCE(pp.color_predominante, '-')),
        CONCAT('Mensaje: ', COALESCE(pp.mensaje, 'Sin mensaje'))
      )
      ELSE p.descripcion
    END AS descripcion,
    p.imagen,
    pd.cantidad,
    pd.precio_unitario AS precioUnitario,
    pd.subtotal,
    pp.id_personalizacion AS idPersonalizacion,
    pp.forma,
    pp.tamano,
    pp.porciones,
    pp.sabor_masa AS saborMasa,
    pp.relleno,
    pp.decoracion,
    pp.color_predominante AS colorPredominante,
    pp.mensaje,
    pp.color_mensaje AS colorMensaje,
    pp.ubicacion_mensaje AS ubicacionMensaje
  FROM pedido_detalle pd
  INNER JOIN productos p ON p.id_producto = pd.id_producto
  LEFT JOIN personalizacion_pastel pp
    ON pp.id_pedido_detalle = pd.id_pedido_detalle
  WHERE pd.id_pedido IN (?)
  ORDER BY pd.id_pedido_detalle ASC
  `,
        [idsPedidos]
    );

    const [seguimientos] = await pool.query(
        `
    SELECT
      id_pedido AS idPedido,
      estado,
      descripcion,
      fecha_estado AS fechaEstado
    FROM seguimiento_pedido
    WHERE id_pedido IN (?)
    ORDER BY fecha_estado ASC
    `,
        [idsPedidos]
    );

    return pedidos.map((pedido) => ({
        ...pedido,
        productos: detalles.filter((detalle) => detalle.idPedido === pedido.idPedido),
        seguimiento: seguimientos.filter(
            (seguimiento) => seguimiento.idPedido === pedido.idPedido
        ),
    }));
}

async function obtenerDetallePedido(idUsuario, idPedido) {
    const cliente = await obtenerClientePorUsuario(idUsuario);

    if (!cliente) {
        return null;
    }

    const [pedidos] = await pool.query(
        `
    SELECT
      p.id_pedido AS idPedido,
      p.codigo_pedido AS codigoPedido,
      p.fecha_pedido AS fechaPedido,
      p.fecha_entrega AS fechaEntrega,
      p.tipo_entrega AS tipoEntrega,
      p.direccion_entrega AS direccionEntrega,
      p.referencia,
      p.subtotal,
      p.costo_envio AS costoEnvio,
      p.descuento,
      p.total,
      p.estado,
      s.nombre AS sucursal,
      s.direccion AS direccionSucursal,
      s.distrito AS distritoSucursal,
      mp.nombre AS metodoPago,
      pa.estado_pago AS estadoPago,
      pa.codigo_operacion AS codigoOperacion,
      pa.fecha_pago AS fechaPago
    FROM pedidos p
    INNER JOIN sucursales s ON s.id_sucursal = p.id_sucursal
    LEFT JOIN pagos pa ON pa.id_pedido = p.id_pedido
    LEFT JOIN metodos_pago mp ON mp.id_metodo_pago = pa.id_metodo_pago
    WHERE p.id_cliente = ?
      AND p.id_pedido = ?
    LIMIT 1
    `,
        [cliente.idCliente, idPedido]
    );

    const pedido = pedidos[0];

    if (!pedido) {
        return null;
    }

    const [productos] = await pool.query(
        `
  SELECT
    pd.id_pedido_detalle AS idPedidoDetalle,
    pd.id_producto AS idProducto,
    CASE
      WHEN pp.id_personalizacion IS NOT NULL THEN 'Pastel personalizado'
      ELSE p.nombre
    END AS nombre,
    CASE
      WHEN pp.id_personalizacion IS NOT NULL THEN CONCAT_WS(' | ',
        CONCAT('Forma: ', COALESCE(pp.forma, '-')),
        CONCAT('Tamaño: ', COALESCE(pp.tamano, '-')),
        CONCAT('Porciones: ', COALESCE(pp.porciones, '-')),
        CONCAT('Masa: ', COALESCE(pp.sabor_masa, '-')),
        CONCAT('Relleno: ', COALESCE(pp.relleno, '-')),
        CONCAT('Decoración: ', COALESCE(pp.decoracion, '-')),
        CONCAT('Color: ', COALESCE(pp.color_predominante, '-')),
        CONCAT('Mensaje: ', COALESCE(pp.mensaje, 'Sin mensaje'))
      )
      ELSE p.descripcion
    END AS descripcion,
    p.imagen,
    pd.cantidad,
    pd.precio_unitario AS precioUnitario,
    pd.subtotal,
    pp.id_personalizacion AS idPersonalizacion,
    pp.forma,
    pp.tamano,
    pp.porciones,
    pp.sabor_masa AS saborMasa,
    pp.relleno,
    pp.decoracion,
    pp.color_predominante AS colorPredominante,
    pp.mensaje,
    pp.color_mensaje AS colorMensaje,
    pp.ubicacion_mensaje AS ubicacionMensaje
  FROM pedido_detalle pd
  INNER JOIN productos p ON p.id_producto = pd.id_producto
  LEFT JOIN personalizacion_pastel pp
    ON pp.id_pedido_detalle = pd.id_pedido_detalle
  WHERE pd.id_pedido = ?
  ORDER BY pd.id_pedido_detalle ASC
  `,
        [idPedido]
    );

    const [seguimiento] = await pool.query(
        `
    SELECT
      estado,
      descripcion,
      fecha_estado AS fechaEstado
    FROM seguimiento_pedido
    WHERE id_pedido = ?
    ORDER BY fecha_estado ASC
    `,
        [idPedido]
    );

    return {
        ...pedido,
        productos,
        seguimiento,
    };
}

module.exports = {
    listarPedidosPorUsuario,
    obtenerDetallePedido,
};