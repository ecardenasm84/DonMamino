const inventarioModel = require("../models/inventarioModel");

function manejarError(res, error, mensaje) {
    console.error(mensaje, error.message);

    return res.status(500).json({
        mensaje,
        error: error.message,
    });
}

async function obtenerInventario(req, res) {
    try {
        const resultado = await inventarioModel.listarInventario({
            perfil: req.query.perfil,
            idSucursal: req.query.idSucursal,
            idSucursalSeleccionada: req.query.idSucursalSeleccionada || "TODOS",
            buscar: req.query.buscar || "",
        });

        return res.json(resultado);
    } catch (error) {
        return manejarError(res, error, "Error al obtener inventario");
    }
}

async function obtenerMovimientosInventario(req, res) {
    try {
        const movimientos = await inventarioModel.listarMovimientosInventario({
            perfil: req.query.perfil,
            idSucursal: req.query.idSucursal,
            idSucursalSeleccionada: req.query.idSucursalSeleccionada || "TODOS",
            tipoMovimiento: req.query.tipoMovimiento || "TODOS",
            buscar: req.query.buscar || "",
        });

        return res.json(movimientos);
    } catch (error) {
        return manejarError(res, error, "Error al obtener movimientos de inventario");
    }
}

async function registrarMovimientoInventario(req, res) {
    try {
        const resultado = await inventarioModel.registrarMovimientoInventario(req.body);

        return res.json({
            mensaje: "Movimiento registrado correctamente",
            resultado,
        });
    } catch (error) {
        return manejarError(res, error, "Error al registrar movimiento de inventario");
    }
}

module.exports = {
    obtenerInventario,
    obtenerMovimientosInventario,
    registrarMovimientoInventario,
};