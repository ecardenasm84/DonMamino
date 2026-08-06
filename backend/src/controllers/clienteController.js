const clienteModel = require("../models/clienteModel");

async function obtenerPerfil(req, res) {
    try {
        const idUsuario = Number(req.params.idUsuario);

        if (!idUsuario) {
            return res.status(400).json({
                mensaje: "El id del usuario es obligatorio",
            });
        }

        const perfil = await clienteModel.obtenerPerfilPorUsuario(idUsuario);

        if (!perfil) {
            return res.status(404).json({
                mensaje: "Perfil del cliente no encontrado",
            });
        }

        return res.json(perfil);
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al obtener perfil del cliente",
            error: error.message,
        });
    }
}

async function guardarCambiosPerfil(req, res) {
    try {
        const idUsuario = Number(req.params.idUsuario);

        const {
            nombreCompleto,
            correo,
            telefono,
            fechaNacimiento,
            direccion,
            referencia,
        } = req.body;

        if (!nombreCompleto || !correo) {
            return res.status(400).json({
                mensaje: "Nombre completo y correo son obligatorios",
            });
        }

        const perfilActualizado = await clienteModel.actualizarPerfil(idUsuario, {
            nombreCompleto,
            correo,
            telefono,
            fechaNacimiento,
            direccion,
            referencia,
        });

        return res.json({
            mensaje: "Perfil actualizado correctamente",
            perfil: perfilActualizado,
        });
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al guardar cambios del perfil",
            error: error.message,
        });
    }
}

async function cambiarClaveCliente(req, res) {
    try {
        const idUsuario = Number(req.params.idUsuario);
        const { claveActual, nuevaClave, confirmarClave } = req.body;

        if (!claveActual || !nuevaClave || !confirmarClave) {
            return res.status(400).json({
                mensaje: "Completa todos los campos",
            });
        }

        if (nuevaClave !== confirmarClave) {
            return res.status(400).json({
                mensaje: "La nueva contraseña y la confirmación no coinciden",
            });
        }

        if (nuevaClave.length < 6) {
            return res.status(400).json({
                mensaje: "La nueva contraseña debe tener mínimo 6 caracteres",
            });
        }

        const resultado = await clienteModel.cambiarClave(
            idUsuario,
            claveActual,
            nuevaClave
        );

        if (!resultado.ok) {
            return res.status(resultado.codigo).json({
                mensaje: resultado.mensaje,
            });
        }

        return res.json({
            mensaje: resultado.mensaje,
        });
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al cambiar contraseña",
            error: error.message,
        });
    }
}

module.exports = {
    obtenerPerfil,
    guardarCambiosPerfil,
    cambiarClaveCliente,
};