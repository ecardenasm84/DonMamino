const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const { probarConexion } = require("./config/db");
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");
const productoRoutes = require("./routes/productoRoutes");
const dbRoutes = require("./routes/dbRoutes");
const clienteRoutes = require("./routes/clienteRoutes");
const carritoRoutes = require("./routes/carritoRoutes");
const checkoutRoutes = require("./routes/checkoutRoutes");
const pedidoClienteRoutes = require("./routes/pedidoClienteRoutes");
const personalizacionRoutes = require("./routes/personalizacionRoutes");
const app = express();


app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));
app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/db", dbRoutes);
app.use("/api/productos", productoRoutes);
app.use("/api/clientes", clienteRoutes);
app.use("/api/carrito", carritoRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/mis-pedidos", pedidoClienteRoutes);
app.use("/api/personalizacion", personalizacionRoutes);



app.get("/api", (req, res) => {
  res.json({
    mensaje: "API del Sistema Don Mamino funcionando correctamente",
    arquitectura: "Vista + Negocio + Datos",
    backend: "Node.js + Express",
    baseDatos: "MySQL",
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
  await probarConexion();
});

module.exports = app;