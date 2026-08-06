const { pool } = require("../config/db");

async function listarSucursales() {
  const [rows] = await pool.query(
    `
    SELECT 
      id_sucursal AS idSucursal,
      nombre,
      direccion,
      distrito,
      telefono
    FROM sucursales
    WHERE estado = 1
    ORDER BY nombre ASC
    `
  );

  return rows;
}

async function listarCategorias() {
  const [rows] = await pool.query(
    `
    SELECT
      id_categoria AS idCategoria,
      nombre,
      descripcion
    FROM categorias
    WHERE estado = 1
    ORDER BY nombre ASC
    `
  );

  return rows;
}

async function listarProductosPorSucursal(filtros) {
  const { idSucursal, idCategoria, orden } = filtros;

  const params = [];

  let where = `
    WHERE p.estado = 'ACTIVO'
      AND c.estado = 1
      AND ps.estado = 'DISPONIBLE'
  `;

  if (idSucursal) {
    where += ` AND ps.id_sucursal = ? `;
    params.push(idSucursal);
  }

  if (idCategoria) {
    where += ` AND p.id_categoria = ? `;
    params.push(idCategoria);
  }

  let orderBy = ` ORDER BY p.destacado DESC, p.nombre ASC `;

  if (orden === "precio_menor") {
    orderBy = ` ORDER BY precioFinal ASC `;
  }

  if (orden === "precio_mayor") {
    orderBy = ` ORDER BY precioFinal DESC `;
  }

  if (orden === "nombre") {
    orderBy = ` ORDER BY p.nombre ASC `;
  }

  const [rows] = await pool.query(
    `
    SELECT
      p.id_producto AS idProducto,
      p.id_categoria AS idCategoria,
      c.nombre AS categoria,
      p.nombre,
      p.descripcion,
      p.precio,
      p.precio_oferta AS precioOferta,
      COALESCE(p.precio_oferta, p.precio) AS precioFinal,
      p.sku,
      p.imagen,
      p.destacado,
      ps.id_sucursal AS idSucursal,
      s.nombre AS sucursal,
      ps.stock,
      ps.stock_minimo AS stockMinimo
    FROM productos p
    INNER JOIN categorias c ON c.id_categoria = p.id_categoria
    INNER JOIN producto_sucursal ps ON ps.id_producto = p.id_producto
    INNER JOIN sucursales s ON s.id_sucursal = ps.id_sucursal
    ${where}
    ${orderBy}
    `,
    params
  );

  return rows;
}


async function listarImagenesCarruselPortada(limit = 5) {
  const [rows] = await pool.query(
    `
    SELECT
      p.id_producto AS idProducto,
      p.nombre,
      p.descripcion,
      COALESCE(p.precio_oferta, p.precio) AS precioFinal,
      p.imagen
    FROM productos p
    WHERE p.estado = 'ACTIVO'
      AND p.imagen IS NOT NULL
      AND p.imagen <> ''
      AND (p.sku IS NULL OR p.sku <> 'PER-001')
    ORDER BY RAND()
    LIMIT ?
    `,
    [Number(limit)]
  );

  return rows;
}


async function listarProductosDestacadosInicio(limit = 5) {
  const [rows] = await pool.query(
    `
    SELECT
      p.id_producto AS idProducto,
      p.nombre,
      p.descripcion,
      COALESCE(p.precio_oferta, p.precio) AS precioFinal,
      p.imagen,
      p.destacado,
      c.nombre AS categoria
    FROM productos p
    INNER JOIN categorias c ON c.id_categoria = p.id_categoria
    WHERE p.estado = 'ACTIVO'
      AND p.imagen IS NOT NULL
      AND p.imagen <> ''
      AND (p.sku IS NULL OR p.sku <> 'PER-001')
    GROUP BY
      p.id_producto,
      p.nombre,
      p.descripcion,
      p.precio_oferta,
      p.precio,
      p.imagen,
      p.destacado,
      c.nombre
    ORDER BY RAND()
    LIMIT ?
    `,
    [Number(limit)]
  );

  return rows;
}

module.exports = {
  listarSucursales,
  listarCategorias,
  listarProductosPorSucursal,
  listarImagenesCarruselPortada,
  listarProductosDestacadosInicio,
};