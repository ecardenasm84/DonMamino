const { pool } = require("../config/db");
const carritoModel = require("./carritoModel");

async function listarOpciones() {
    const [rows] = await pool.query(
        `
    SELECT
      id_opcion AS idOpcion,
      tipo,
      nombre,
      descripcion,
      imagen,
      precio_adicional AS precioAdicional,
      porciones,
      orden
    FROM personalizacion_opciones
    WHERE estado = 1
    ORDER BY tipo, orden ASC
    `
    );

    const opciones = {
        formas: [],
        tamanos: [],
        saboresMasa: [],
        rellenos: [],
        decoraciones: [],
        coloresDecoracion: [],
        coloresMensaje: [],
        ubicacionesMensaje: [],
    };

    rows.forEach((opcion) => {
        if (opcion.tipo === "FORMA") opciones.formas.push(opcion);
        if (opcion.tipo === "TAMANO") opciones.tamanos.push(opcion);
        if (opcion.tipo === "SABOR_MASA") opciones.saboresMasa.push(opcion);
        if (opcion.tipo === "RELLENO") opciones.rellenos.push(opcion);
        if (opcion.tipo === "DECORACION") opciones.decoraciones.push(opcion);
        if (opcion.tipo === "COLOR_DECORACION") opciones.coloresDecoracion.push(opcion);
        if (opcion.tipo === "COLOR_MENSAJE") opciones.coloresMensaje.push(opcion);
        if (opcion.tipo === "UBICACION_MENSAJE") opciones.ubicacionesMensaje.push(opcion);
    });

    return opciones;
}

async function obtenerProductoPersonalizado() {
    const [rows] = await pool.query(
        `
    SELECT id_producto AS idProducto
    FROM productos
    WHERE sku = 'PER-001'
      AND estado = 'ACTIVO'
    LIMIT 1
    `
    );

    return rows[0];
}

async function agregarPastelPersonalizadoAlCarrito(datos) {
    const producto = await obtenerProductoPersonalizado();

    if (!producto) {
        return {
            ok: false,
            codigo: 404,
            mensaje: "No existe el producto base Pastel personalizado",
        };
    }

    return await carritoModel.agregarProductoPersonalizado({
        idUsuario: datos.idUsuario,
        idSucursal: datos.idSucursal,
        idProducto: producto.idProducto,
        cantidad: 1,
        precioEstimado: datos.precioEstimado,
        personalizacion: datos.personalizacion,
    });
}

module.exports = {
    listarOpciones,
    agregarPastelPersonalizadoAlCarrito,
};