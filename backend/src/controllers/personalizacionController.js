const personalizacionModel = require("../models/personalizacionModel");

async function obtenerOpciones(req, res) {
    try {
        const opciones = await personalizacionModel.listarOpciones();
        return res.json(opciones);
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al obtener opciones de personalización",
            error: error.message,
        });
    }
}

async function agregarAlCarrito(req, res) {
    try {
        const { idUsuario, idSucursal, precioEstimado, personalizacion } = req.body;

        if (!idUsuario || !idSucursal || !precioEstimado || !personalizacion) {
            return res.status(400).json({
                mensaje: "Faltan datos para agregar el pastel personalizado",
            });
        }

        const resultado =
            await personalizacionModel.agregarPastelPersonalizadoAlCarrito({
                idUsuario: Number(idUsuario),
                idSucursal: Number(idSucursal),
                precioEstimado: Number(precioEstimado),
                personalizacion,
            });

        if (!resultado.ok) {
            return res.status(resultado.codigo).json({
                mensaje: resultado.mensaje,
            });
        }

        return res.json({
            mensaje: "Pastel personalizado agregado al carrito",
        });
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al agregar pastel personalizado al carrito",
            error: error.message,
        });
    }
}

module.exports = {
    obtenerOpciones,
    agregarAlCarrito,
};