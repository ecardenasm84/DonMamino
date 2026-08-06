const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const {
    obtenerConfiguracion,

    crearUsuario,
    actualizarUsuario,
    cambiarEstadoUsuario,
    eliminarUsuario,

    obtenerPedidosAdmin,
    obtenerDetallePedidoAdmin,
    cambiarEstadoPedidoAdmin,

    crearTrabajador,
    actualizarTrabajador,
    cambiarEstadoTrabajador,
    eliminarTrabajador,

    crearPerfil,
    actualizarPerfil,
    cambiarEstadoPerfil,
    guardarPermisosPerfil,
    eliminarPerfil,

    crearModulo,
    actualizarModulo,
    cambiarEstadoModulo,
    eliminarModulo,

    crearSucursal,
    actualizarSucursal,
    cambiarEstadoSucursal,
    eliminarSucursal,

    crearMetodoPago,
    actualizarMetodoPago,
    cambiarEstadoMetodoPago,
    eliminarMetodoPago,

    crearCliente,
    actualizarCliente,
    cambiarEstadoCliente,
    eliminarCliente,

    crearCategoria,
    actualizarCategoria,
    cambiarEstadoCategoria,
    eliminarCategoria,

    crearProducto,
    actualizarProducto,
    cambiarEstadoProducto,
    eliminarProducto,

    obtenerDashboardAdmin,
    descargarReporteVentasExcel,
} = require("../controllers/adminController");

const {
    obtenerInventario,
    obtenerMovimientosInventario,
    registrarMovimientoInventario,
} = require("../controllers/inventarioController");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "..", "uploads", "productos");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const extension = path.extname(file.originalname);
        const nombreLimpio = path
            .basename(file.originalname, extension)
            .replace(/\s+/g, "-")
            .replace(/[^a-zA-Z0-9-_]/g, "");

        cb(null, `${nombreLimpio}-${Date.now()}${extension}`);
    },
});

const uploadProducto = multer({
    storage,
    limits: {
        fileSize: 3 * 1024 * 1024,
    },
    fileFilter: function (req, file, cb) {
        const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];

        if (!tiposPermitidos.includes(file.mimetype)) {
            return cb(new Error("Solo se permiten imágenes JPG, PNG o WEBP"));
        }

        cb(null, true);
    },
});

router.get("/dashboard", obtenerDashboardAdmin);
router.get("/reportes/excel", descargarReporteVentasExcel);

router.get("/inventario", obtenerInventario);
router.get("/inventario/movimientos", obtenerMovimientosInventario);
router.post("/inventario/movimientos", registrarMovimientoInventario);

router.get("/pedidos", obtenerPedidosAdmin);
router.get("/pedidos/:id", obtenerDetallePedidoAdmin);
router.patch("/pedidos/:id/estado", cambiarEstadoPedidoAdmin);

router.get("/configuracion", obtenerConfiguracion);

router.post("/usuarios", crearUsuario);
router.put("/usuarios/:id", actualizarUsuario);
router.patch("/usuarios/:id/estado", cambiarEstadoUsuario);
router.delete("/usuarios/:id", eliminarUsuario);

router.post("/trabajadores", crearTrabajador);
router.put("/trabajadores/:id", actualizarTrabajador);
router.patch("/trabajadores/:id/estado", cambiarEstadoTrabajador);
router.delete("/trabajadores/:id", eliminarTrabajador);

router.post("/perfiles", crearPerfil);
router.put("/perfiles/:id", actualizarPerfil);
router.patch("/perfiles/:id/estado", cambiarEstadoPerfil);
router.put("/perfiles/:id/permisos", guardarPermisosPerfil);
router.delete("/perfiles/:id", eliminarPerfil);

router.post("/modulos", crearModulo);
router.put("/modulos/:id", actualizarModulo);
router.patch("/modulos/:id/estado", cambiarEstadoModulo);
router.delete("/modulos/:id", eliminarModulo);

router.post("/sucursales", crearSucursal);
router.put("/sucursales/:id", actualizarSucursal);
router.patch("/sucursales/:id/estado", cambiarEstadoSucursal);
router.delete("/sucursales/:id", eliminarSucursal);

router.post("/metodos-pago", crearMetodoPago);
router.put("/metodos-pago/:id", actualizarMetodoPago);
router.patch("/metodos-pago/:id/estado", cambiarEstadoMetodoPago);
router.delete("/metodos-pago/:id", eliminarMetodoPago);

router.post("/clientes", crearCliente);
router.put("/clientes/:id", actualizarCliente);
router.patch("/clientes/:id/estado", cambiarEstadoCliente);
router.delete("/clientes/:id", eliminarCliente);

router.post("/categorias", crearCategoria);
router.put("/categorias/:id", actualizarCategoria);
router.patch("/categorias/:id/estado", cambiarEstadoCategoria);
router.delete("/categorias/:id", eliminarCategoria);

router.post("/productos", uploadProducto.single("imagenArchivo"), crearProducto);
router.put("/productos/:id", uploadProducto.single("imagenArchivo"), actualizarProducto);
router.patch("/productos/:id/estado", cambiarEstadoProducto);
router.delete("/productos/:id", eliminarProducto);

module.exports = router;