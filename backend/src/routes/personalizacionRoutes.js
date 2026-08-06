const express = require("express");

const {
    obtenerOpciones,
    agregarAlCarrito,
} = require("../controllers/personalizacionController");

const router = express.Router();

router.get("/opciones", obtenerOpciones);
router.post("/agregar-carrito", agregarAlCarrito);

module.exports = router;