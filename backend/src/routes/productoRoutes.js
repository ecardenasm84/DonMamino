const express = require("express");

const {
  obtenerSucursales,
  obtenerCategorias,
  obtenerProductos,
  obtenerCarruselPortada,
  obtenerProductosDestacadosInicio,
} = require("../controllers/productoController");

const router = express.Router();

router.get("/sucursales", obtenerSucursales);
router.get("/categorias", obtenerCategorias);
router.get("/carrusel-portada", obtenerCarruselPortada);
router.get("/destacados-inicio", obtenerProductosDestacadosInicio);
router.get("/", obtenerProductos);

module.exports = router;