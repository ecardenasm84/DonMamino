const express = require("express");

const {
    listarMisPedidos,
    verDetallePedido,
} = require("../controllers/pedidoClienteController");

const router = express.Router();

router.get("/:idUsuario", listarMisPedidos);
router.get("/:idUsuario/:idPedido", verDetallePedido);

module.exports = router;