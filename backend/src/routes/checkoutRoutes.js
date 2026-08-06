const express = require("express");

const {
    obtenerMetodosPago,
    crearPedido,
} = require("../controllers/checkoutController");

const router = express.Router();

router.get("/metodos-pago", obtenerMetodosPago);
router.post("/crear-pedido", crearPedido);

module.exports = router;