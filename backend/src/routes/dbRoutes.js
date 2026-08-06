const express = require("express");
const { probarConexion } = require("../config/db");

const router = express.Router();

router.get("/test", async (req, res) => {
  const resultado = await probarConexion();

  if (!resultado.conectado) {
    return res.status(500).json({
      conectado: false,
      mensaje: "No se pudo conectar a MySQL",
      error: resultado.error,
    });
  }

  return res.json({
    conectado: true,
    mensaje: "Conexion correcta a MySQL",
    host: process.env.DB_HOST,
    puerto: Number(process.env.DB_PORT) || 3307,
    baseDatos: process.env.DB_NAME,
  });
});

module.exports = router;
