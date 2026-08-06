const express = require("express");

const {
    loginUsuario,
    registrarCliente,
} = require("../controllers/authController");

const router = express.Router();

router.post("/login", loginUsuario);
router.post("/registro", registrarCliente);

module.exports = router;