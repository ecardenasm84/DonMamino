const express = require("express");

const {
    agregarProducto,
    obtenerCarrito,
    actualizarCantidad,
    eliminarItem,
    contarItems,
} = require("../controllers/carritoController");

const router = express.Router();

router.post("/agregar", agregarProducto);
router.get("/:idUsuario", obtenerCarrito);
router.get("/:idUsuario/total", contarItems);
router.put("/detalle/:idDetalle", actualizarCantidad);
router.delete("/detalle/:idDetalle", eliminarItem);

module.exports = router;