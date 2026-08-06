const express = require("express");

const {
    obtenerPerfil,
    guardarCambiosPerfil,
    cambiarClaveCliente,
} = require("../controllers/clienteController");

const router = express.Router();

router.get("/:idUsuario/perfil", obtenerPerfil);
router.put("/:idUsuario/perfil", guardarCambiosPerfil);
router.put("/:idUsuario/cambiar-clave", cambiarClaveCliente);

module.exports = router;