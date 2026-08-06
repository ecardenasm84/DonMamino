const carritoModel = require("../models/carritoModel");

async function agregarProducto(req, res) {
    try {
        const { idUsuario, idSucursal, idProducto, cantidad } = req.body;

        if (!idUsuario || !idSucursal || !idProducto) {
            return res.status(400).json({
                mensaje: "Faltan datos para agregar al carrito",
            });
        }

        const resultado = await carritoModel.agregarProducto(
            Number(idUsuario),
            Number(idSucursal),
            Number(idProducto),
            Number(cantidad || 1)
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
            mensaje: "Error al agregar producto al carrito",
            error: error.message,
        });
    }
}

async function obtenerCarrito(req, res) {
    try {
        const idUsuario = Number(req.params.idUsuario);
        const carrito = await carritoModel.obtenerCarrito(idUsuario);

        return res.json(carrito);
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al obtener carrito",
            error: error.message,
        });
    }
}

async function actualizarCantidad(req, res) {
    try {
        const idDetalle = Number(req.params.idDetalle);
        const cantidad = Number(req.body.cantidad);

        const resultado = await carritoModel.actualizarCantidad(idDetalle, cantidad);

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
            mensaje: "Error al actualizar el carrito",
            error: error.message,
        });
    }
}

async function eliminarItem(req, res) {
    try {
        const idDetalle = Number(req.params.idDetalle);
        const resultado = await carritoModel.eliminarItem(idDetalle);

        return res.json({
            mensaje: resultado.mensaje,
        });
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al eliminar producto del carrito",
            error: error.message,
        });
    }
}

async function contarItems(req, res) {
    try {
        const idUsuario = Number(req.params.idUsuario);
        const total = await carritoModel.contarItems(idUsuario);

        return res.json({ total });
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al contar productos del carrito",
            error: error.message,
        });
    }
}

module.exports = {
    agregarProducto,
    obtenerCarrito,
    actualizarCantidad,
    eliminarItem,
    contarItems,
};