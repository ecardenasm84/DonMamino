const checkoutModel = require("../models/checkoutModel");

async function obtenerMetodosPago(req, res) {
    try {
        const metodos = await checkoutModel.listarMetodosPago();
        return res.json(metodos);
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al obtener métodos de pago",
            error: error.message,
        });
    }
}

async function crearPedido(req, res) {
    try {
        const idUsuario = Number(req.body.idUsuario);

        if (!idUsuario) {
            return res.status(400).json({
                mensaje: "El usuario es obligatorio",
            });
        }

        if (!req.body.idMetodoPago) {
            return res.status(400).json({
                mensaje: "Seleccione un método de pago",
            });
        }

        const pedido = await checkoutModel.crearPedidoDesdeCarrito(
            idUsuario,
            req.body
        );

        return res.json({
            mensaje: "Pedido generado correctamente",
            pedido,
        });
    } catch (error) {
        return res.status(500).json({
            mensaje: error.message || "Error al generar pedido",
        });
    }
}

module.exports = {
    obtenerMetodosPago,
    crearPedido,
};