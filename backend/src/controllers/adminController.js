const adminModel = require("../models/adminModel");

function manejarError(res, error, mensaje, codigo = 500) {
  return res.status(codigo).json({
    mensaje,
    error: error.message,
  });
}

async function obtenerConfiguracion(req, res) {
  try {
    const configuracion = await adminModel.listarConfiguracion();
    return res.json(configuracion);
  } catch (error) {
    return manejarError(
      res,
      error,
      "Error al obtener configuracion administrativa"
    );
  }
}

async function crearUsuario(req, res) {
  try {
    const id = await adminModel.crearUsuario(req.body);
    return res.json({
      mensaje: "Usuario creado correctamente",
      id,
    });
  } catch (error) {
    return manejarError(res, error, "Error al crear usuario");
  }
}

async function actualizarUsuario(req, res) {
  try {
    await adminModel.actualizarUsuario(Number(req.params.id), req.body);
    return res.json({
      mensaje: "Usuario actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al actualizar usuario");
  }
}

async function cambiarEstadoUsuario(req, res) {
  try {
    await adminModel.cambiarEstadoUsuario(
      Number(req.params.id),
      Number(req.body.estado)
    );

    return res.json({
      mensaje: "Estado del usuario actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al cambiar estado del usuario");
  }
}

async function crearTrabajador(req, res) {
  try {
    const id = await adminModel.crearTrabajador(req.body);
    return res.json({
      mensaje: "Trabajador creado correctamente",
      id,
    });
  } catch (error) {
    return manejarError(res, error, "Error al crear trabajador");
  }
}

async function actualizarTrabajador(req, res) {
  try {
    await adminModel.actualizarTrabajador(Number(req.params.id), req.body);
    return res.json({
      mensaje: "Trabajador actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al actualizar trabajador");
  }
}

async function cambiarEstadoTrabajador(req, res) {
  try {
    await adminModel.cambiarEstadoTrabajador(
      Number(req.params.id),
      Number(req.body.estado)
    );

    return res.json({
      mensaje: "Estado del trabajador actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al cambiar estado del trabajador");
  }
}

async function crearPerfil(req, res) {
  try {
    const id = await adminModel.crearPerfil(req.body);
    return res.json({
      mensaje: "Perfil creado correctamente",
      id,
    });
  } catch (error) {
    return manejarError(res, error, "Error al crear perfil");
  }
}

async function actualizarPerfil(req, res) {
  try {
    await adminModel.actualizarPerfil(Number(req.params.id), req.body);
    return res.json({
      mensaje: "Perfil actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al actualizar perfil");
  }
}

async function cambiarEstadoPerfil(req, res) {
  try {
    await adminModel.cambiarEstadoPerfil(
      Number(req.params.id),
      Number(req.body.estado)
    );

    return res.json({
      mensaje: "Estado del perfil actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al cambiar estado del perfil");
  }
}

async function guardarPermisosPerfil(req, res) {
  try {
    await adminModel.guardarPermisosPerfil(
      Number(req.params.id),
      req.body.permisos || []
    );

    return res.json({
      mensaje: "Permisos actualizados correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al guardar permisos");
  }
}

async function crearModulo(req, res) {
  try {
    const id = await adminModel.crearModulo(req.body);
    return res.json({
      mensaje: "Modulo creado correctamente",
      id,
    });
  } catch (error) {
    return manejarError(res, error, "Error al crear modulo");
  }
}

async function actualizarModulo(req, res) {
  try {
    await adminModel.actualizarModulo(Number(req.params.id), req.body);
    return res.json({
      mensaje: "Modulo actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al actualizar modulo");
  }
}

async function cambiarEstadoModulo(req, res) {
  try {
    await adminModel.cambiarEstadoModulo(
      Number(req.params.id),
      Number(req.body.estado)
    );

    return res.json({
      mensaje: "Estado del modulo actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al cambiar estado del modulo");
  }
}

async function crearSucursal(req, res) {
  try {
    const id = await adminModel.crearSucursal(req.body);
    return res.json({
      mensaje: "Sucursal creada correctamente",
      id,
    });
  } catch (error) {
    return manejarError(res, error, "Error al crear sucursal");
  }
}

async function actualizarSucursal(req, res) {
  try {
    await adminModel.actualizarSucursal(Number(req.params.id), req.body);
    return res.json({
      mensaje: "Sucursal actualizada correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al actualizar sucursal");
  }
}

async function cambiarEstadoSucursal(req, res) {
  try {
    await adminModel.cambiarEstadoSucursal(
      Number(req.params.id),
      Number(req.body.estado)
    );

    return res.json({
      mensaje: "Estado de la sucursal actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al cambiar estado de sucursal");
  }
}

async function crearMetodoPago(req, res) {
  try {
    const id = await adminModel.crearMetodoPago(req.body);
    return res.json({
      mensaje: "Metodo de pago creado correctamente",
      id,
    });
  } catch (error) {
    return manejarError(res, error, "Error al crear metodo de pago");
  }
}

async function actualizarMetodoPago(req, res) {
  try {
    await adminModel.actualizarMetodoPago(Number(req.params.id), req.body);
    return res.json({
      mensaje: "Metodo de pago actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al actualizar metodo de pago");
  }
}

async function cambiarEstadoMetodoPago(req, res) {
  try {
    await adminModel.cambiarEstadoMetodoPago(
      Number(req.params.id),
      Number(req.body.estado)
    );

    return res.json({
      mensaje: "Estado del metodo de pago actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al cambiar estado del metodo");
  }
}

async function eliminarUsuario(req, res) {
  try {
    await adminModel.eliminarUsuario(Number(req.params.id));

    return res.json({
      mensaje: "Usuario eliminado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al eliminar usuario");
  }
}

async function eliminarTrabajador(req, res) {
  try {
    await adminModel.eliminarTrabajador(Number(req.params.id));

    return res.json({
      mensaje: "Trabajador eliminado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al eliminar trabajador");
  }
}

async function eliminarPerfil(req, res) {
  try {
    await adminModel.eliminarPerfil(Number(req.params.id));

    return res.json({
      mensaje: "Perfil eliminado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al eliminar perfil");
  }
}

async function eliminarModulo(req, res) {
  try {
    await adminModel.eliminarModulo(Number(req.params.id));

    return res.json({
      mensaje: "Módulo eliminado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al eliminar módulo");
  }
}

async function eliminarSucursal(req, res) {
  try {
    await adminModel.eliminarSucursal(Number(req.params.id));

    return res.json({
      mensaje: "Sucursal eliminada correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al eliminar sucursal");
  }
}

async function eliminarMetodoPago(req, res) {
  try {
    await adminModel.eliminarMetodoPago(Number(req.params.id));

    return res.json({
      mensaje: "Método de pago eliminado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al eliminar método de pago");
  }
}


async function crearCliente(req, res) {
  try {
    const id = await adminModel.crearCliente(req.body);
    return res.json({ mensaje: "Cliente creado correctamente", id });
  } catch (error) {
    return manejarError(res, error, "Error al crear cliente");
  }
}

async function actualizarCliente(req, res) {
  try {
    await adminModel.actualizarCliente(Number(req.params.id), req.body);
    return res.json({ mensaje: "Cliente actualizado correctamente" });
  } catch (error) {
    return manejarError(res, error, "Error al actualizar cliente");
  }
}

async function cambiarEstadoCliente(req, res) {
  try {
    await adminModel.cambiarEstadoCliente(
      Number(req.params.id),
      Number(req.body.estado)
    );
    return res.json({ mensaje: "Estado del cliente actualizado correctamente" });
  } catch (error) {
    return manejarError(res, error, "Error al cambiar estado del cliente");
  }
}

async function eliminarCliente(req, res) {
  try {
    await adminModel.eliminarCliente(Number(req.params.id));
    return res.json({ mensaje: "Cliente eliminado correctamente" });
  } catch (error) {
    return manejarError(res, error, "Error al eliminar cliente");
  }
}

async function crearCategoria(req, res) {
  try {
    const id = await adminModel.crearCategoria(req.body);
    return res.json({ mensaje: "Categoría creada correctamente", id });
  } catch (error) {
    return manejarError(res, error, "Error al crear categoría");
  }
}

async function actualizarCategoria(req, res) {
  try {
    await adminModel.actualizarCategoria(Number(req.params.id), req.body);
    return res.json({ mensaje: "Categoría actualizada correctamente" });
  } catch (error) {
    return manejarError(res, error, "Error al actualizar categoría");
  }
}

async function cambiarEstadoCategoria(req, res) {
  try {
    await adminModel.cambiarEstadoCategoria(
      Number(req.params.id),
      Number(req.body.estado)
    );
    return res.json({ mensaje: "Estado de categoría actualizado correctamente" });
  } catch (error) {
    return manejarError(res, error, "Error al cambiar estado de categoría");
  }
}

async function eliminarCategoria(req, res) {
  try {
    await adminModel.eliminarCategoria(Number(req.params.id));
    return res.json({ mensaje: "Categoría eliminada correctamente" });
  } catch (error) {
    return manejarError(res, error, "Error al eliminar categoría");
  }
}

function prepararDatosProducto(req) {
  const body = req.body;

  let stockPorSucursal = [];

  if (body.stockPorSucursal) {
    try {
      stockPorSucursal =
        typeof body.stockPorSucursal === "string"
          ? JSON.parse(body.stockPorSucursal)
          : body.stockPorSucursal;
    } catch {
      stockPorSucursal = [];
    }
  }

  return {
    idCategoria: Number(body.idCategoria),
    nombre: body.nombre,
    descripcion: body.descripcion || null,
    precio: Number(body.precio || 0),
    precioOferta:
      body.precioOferta === "" || body.precioOferta === "null"
        ? null
        : Number(body.precioOferta || 0),
    sku: body.sku || null,

    imagen: req.file
      ? `/uploads/productos/${req.file.filename}`
      : body.imagen || null,

    destacado:
      body.destacado === "1" ||
        body.destacado === 1 ||
        body.destacado === "true" ||
        body.destacado === true
        ? 1
        : 0,

    estado: body.estado || "ACTIVO",
    stockPorSucursal,
  };
}

async function crearProducto(req, res) {
  try {
    const datosProducto = prepararDatosProducto(req);

    const id = await adminModel.crearProducto(datosProducto);

    return res.json({
      mensaje: "Producto creado correctamente",
      id,
    });
  } catch (error) {
    return manejarError(res, error, "Error al crear producto");
  }
}

async function actualizarProducto(req, res) {
  try {
    const datosProducto = prepararDatosProducto(req);

    await adminModel.actualizarProducto(Number(req.params.id), datosProducto);

    return res.json({
      mensaje: "Producto actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al actualizar producto");
  }
}

async function cambiarEstadoProducto(req, res) {
  try {
    await adminModel.cambiarEstadoProducto(
      Number(req.params.id),
      req.body.estado
    );
    return res.json({ mensaje: "Estado del producto actualizado correctamente" });
  } catch (error) {
    return manejarError(res, error, "Error al cambiar estado del producto");
  }
}

async function eliminarProducto(req, res) {
  try {
    await adminModel.eliminarProducto(Number(req.params.id));
    return res.json({ mensaje: "Producto eliminado correctamente" });
  } catch (error) {
    return manejarError(res, error, "Error al eliminar producto");
  }
}



async function obtenerPedidosAdmin(req, res) {
  try {
    const resultado = await adminModel.listarPedidosAdministracion({
      perfil: req.query.perfil,
      idSucursal: req.query.idSucursal,
      estado: req.query.estado || "TODOS",
      buscar: req.query.buscar || "",
    });

    return res.json(resultado);
  } catch (error) {
    return manejarError(res, error, "Error al obtener pedidos");
  }
}

async function obtenerDetallePedidoAdmin(req, res) {
  try {
    const pedido = await adminModel.obtenerDetallePedidoAdministracion(
      Number(req.params.id),
      {
        perfil: req.query.perfil,
        idSucursal: req.query.idSucursal,
      }
    );

    if (!pedido) {
      return res.status(404).json({
        mensaje: "Pedido no encontrado o sin permiso de acceso",
      });
    }

    return res.json(pedido);
  } catch (error) {
    return manejarError(res, error, "Error al obtener detalle del pedido");
  }
}

async function cambiarEstadoPedidoAdmin(req, res) {
  try {
    await adminModel.cambiarEstadoPedidoAdministracion(
      Number(req.params.id),
      req.body
    );

    return res.json({
      mensaje: "Estado del pedido actualizado correctamente",
    });
  } catch (error) {
    return manejarError(res, error, "Error al cambiar estado del pedido");
  }
}


async function descargarReporteVentasExcel(req, res) {
  try {
    const reporte = await adminModel.generarReporteVentasExcel({
      perfil: req.query.perfil,
      idSucursal: req.query.idSucursal,
      idSucursalSeleccionada: req.query.idSucursalSeleccionada || "TODOS",
      fechaInicio: req.query.fechaInicio,
      fechaFin: req.query.fechaFin,
      tipoReporte: req.query.tipoReporte || "VENTAS_RANGO",
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${reporte.nombreArchivo}"`
    );

    return res.send(reporte.buffer);
  } catch (error) {
    return manejarError(res, error, "Error al generar reporte en Excel", 400);
  }
}

async function obtenerDashboardAdmin(req, res) {
  try {
    const resultado = await adminModel.obtenerDashboardAdministracion({
      perfil: req.query.perfil,
      idSucursal: req.query.idSucursal,
      idSucursalSeleccionada: req.query.idSucursalSeleccionada || "TODOS",
      fechaInicio: req.query.fechaInicio,
      fechaFin: req.query.fechaFin,
    });

    return res.json(resultado);
  } catch (error) {
    return manejarError(res, error, "Error al obtener dashboard");
  }
}


module.exports = {

  obtenerPedidosAdmin,
  obtenerDetallePedidoAdmin,
  cambiarEstadoPedidoAdmin,

  obtenerConfiguracion,

  crearUsuario,
  actualizarUsuario,
  cambiarEstadoUsuario,

  crearTrabajador,
  actualizarTrabajador,
  cambiarEstadoTrabajador,

  crearPerfil,
  actualizarPerfil,
  cambiarEstadoPerfil,
  guardarPermisosPerfil,

  crearModulo,
  actualizarModulo,
  cambiarEstadoModulo,

  crearSucursal,
  actualizarSucursal,
  cambiarEstadoSucursal,

  crearMetodoPago,
  actualizarMetodoPago,
  cambiarEstadoMetodoPago,

  eliminarUsuario,
  eliminarTrabajador,
  eliminarPerfil,
  eliminarModulo,
  eliminarSucursal,
  eliminarMetodoPago,


  crearCliente,
  actualizarCliente,
  cambiarEstadoCliente,
  eliminarCliente,

  crearCategoria,
  actualizarCategoria,
  cambiarEstadoCategoria,
  eliminarCategoria,

  crearProducto,
  actualizarProducto,
  cambiarEstadoProducto,
  eliminarProducto,

  obtenerDashboardAdmin,
  descargarReporteVentasExcel,

};