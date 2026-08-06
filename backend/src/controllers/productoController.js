const productoModel = require("../models/productoModel");

async function obtenerSucursales(req, res) {
  try {
    const sucursales = await productoModel.listarSucursales();

    return res.json(sucursales);
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al obtener sucursales",
      error: error.message,
    });
  }
}

async function obtenerCategorias(req, res) {
  try {
    const categorias = await productoModel.listarCategorias();

    return res.json(categorias);
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al obtener categorias",
      error: error.message,
    });
  }
}

async function obtenerProductos(req, res) {
  try {
    const idSucursal = req.query.sucursal ? Number(req.query.sucursal) : null;
    const idCategoria = req.query.categoria ? Number(req.query.categoria) : null;
    const orden = req.query.orden || "popular";

    const productos = await productoModel.listarProductosPorSucursal({
      idSucursal,
      idCategoria,
      orden,
    });

    return res.json(productos);
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al obtener productos",
      error: error.message,
    });
  }
}

async function obtenerCarruselPortada(req, res) {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 6;

    const imagenes = await productoModel.listarImagenesCarruselPortada(limit);

    return res.json(imagenes);
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al obtener imágenes del carrusel",
      error: error.message,
    });
  }
}


async function obtenerProductosDestacadosInicio(req, res) {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 5;

    const productos = await productoModel.listarProductosDestacadosInicio(limit);

    return res.json(productos);
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al obtener productos destacados",
      error: error.message,
    });
  }
}

module.exports = {
  obtenerSucursales,
  obtenerCategorias,
  obtenerProductos,
  obtenerCarruselPortada,
  obtenerProductosDestacadosInicio,
};