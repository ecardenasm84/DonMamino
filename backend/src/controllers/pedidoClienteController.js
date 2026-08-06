const pedidoClienteModel = require("../models/pedidoClienteModel");

async function listarMisPedidos(req, res) {
    try {
        const idUsuario = Number(req.params.idUsuario);
        const estado = req.query.estado || "TODOS";

        if (!idUsuario) {
            return res.status(400).json({
                mensaje: "El usuario es obligatorio",
            });
        }

        const pedidos = await pedidoClienteModel.listarPedidosPorUsuario(
            idUsuario,
            estado
        );

        return res.json(pedidos);
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al obtener los pedidos del cliente",
            error: error.message,
        });
    }
}

async function verDetallePedido(req, res) {
    try {
        const idUsuario = Number(req.params.idUsuario);
        const idPedido = Number(req.params.idPedido);

        if (!idUsuario || !idPedido) {
            return res.status(400).json({
                mensaje: "Datos incompletos",
            });
        }

        const pedido = await pedidoClienteModel.obtenerDetallePedido(
            idUsuario,
            idPedido
        );

        if (!pedido) {
            return res.status(404).json({
                mensaje: "Pedido no encontrado",
            });
        }

        return res.json(pedido);
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al obtener detalle del pedido",
            error: error.message,
        });
    }
}

module.exports = {
    listarMisPedidos,
    verDetallePedido,
};