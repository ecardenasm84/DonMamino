const { pool } = require("../config/db");
const { crearXlsxBuffer } = require("../utils/excelHelper");
const bcrypt = require("bcryptjs");

async function listarConfiguracion() {
  const [
    [roles],
    [perfiles],
    [sucursales],
    [usuarios],
    [clientes],
    [trabajadores],
    [modulos],
    [permisos],
    [metodosPago],
    [categorias],
    [productos],
    [productoSucursales],
  ] = await Promise.all([
    pool.query(`
      SELECT 
        id_rol AS id,
        nombre,
        descripcion,
        estado
      FROM roles
      ORDER BY id_rol
    `),

    pool.query(`
      SELECT 
        id_perfil AS id,
        nombre,
        descripcion,
        estado
      FROM perfiles
      ORDER BY id_perfil
    `),

    pool.query(`
      SELECT 
        id_sucursal AS id,
        nombre,
        direccion,
        distrito,
        telefono,
        estado
      FROM sucursales
      ORDER BY id_sucursal
    `),

    pool.query(`
      SELECT 
        u.id_usuario AS id,
        u.id_rol AS idRol,
        u.nombre_completo AS nombreCompleto,
        u.usuario,
        u.correo,
        u.telefono,
        r.nombre AS rol,
        u.estado,
        u.fecha_registro AS fechaRegistro
      FROM usuarios u
      INNER JOIN roles r ON r.id_rol = u.id_rol
      ORDER BY u.id_usuario
    `),

    pool.query(`
      SELECT 
        c.id_cliente AS id,
        c.id_usuario AS idUsuario,
        u.nombre_completo AS nombreCompleto,
        u.usuario,
        u.correo,
        u.telefono,
        u.estado,
        c.fecha_nacimiento AS fechaNacimiento,
        c.direccion,
        c.referencia
      FROM clientes c
      INNER JOIN usuarios u ON u.id_usuario = c.id_usuario
      ORDER BY c.id_cliente
    `),

    pool.query(`
      SELECT 
        t.id_trabajador AS id,
        t.id_usuario AS idUsuario,
        t.id_perfil AS idPerfil,
        t.id_sucursal AS idSucursal,
        u.nombre_completo AS nombreCompleto,
        u.usuario,
        u.correo,
        u.telefono,
        p.nombre AS perfil,
        s.nombre AS sucursal,
        t.cargo,
        t.fecha_ingreso AS fechaIngreso,
        t.estado
      FROM trabajadores t
      INNER JOIN usuarios u ON u.id_usuario = t.id_usuario
      INNER JOIN perfiles p ON p.id_perfil = t.id_perfil
      INNER JOIN sucursales s ON s.id_sucursal = t.id_sucursal
      ORDER BY t.id_trabajador
    `),

    pool.query(`
      SELECT 
        id_modulo AS id,
        nombre,
        descripcion,
        ruta,
        icono,
        estado
      FROM modulos
      ORDER BY id_modulo
    `),

    pool.query(`
      SELECT 
        pp.id_permiso AS id,
        pp.id_perfil AS idPerfil,
        pp.id_modulo AS idModulo,
        p.nombre AS perfil,
        m.nombre AS modulo,
        pp.puede_ver AS puedeVer,
        pp.puede_crear AS puedeCrear,
        pp.puede_editar AS puedeEditar,
        pp.puede_eliminar AS puedeEliminar
      FROM perfil_permisos pp
      INNER JOIN perfiles p ON p.id_perfil = pp.id_perfil
      INNER JOIN modulos m ON m.id_modulo = pp.id_modulo
      ORDER BY p.id_perfil, m.id_modulo
    `),

    pool.query(`
      SELECT 
        id_metodo_pago AS id,
        nombre,
        descripcion,
        estado
      FROM metodos_pago
      ORDER BY id_metodo_pago
    `),

    pool.query(`
      SELECT
        id_categoria AS id,
        nombre,
        descripcion,
        estado
      FROM categorias
      ORDER BY id_categoria
    `),

    pool.query(`
      SELECT
        p.id_producto AS id,
        p.id_categoria AS idCategoria,
        c.nombre AS categoria,
        p.nombre,
        p.descripcion,
        p.precio,
        p.precio_oferta AS precioOferta,
        p.sku,
        p.imagen,
        p.destacado,
        p.estado,
        p.fecha_creacion AS fechaCreacion,
        COALESCE(SUM(ps.stock), 0) AS stockTotal
      FROM productos p
      INNER JOIN categorias c ON c.id_categoria = p.id_categoria
      LEFT JOIN producto_sucursal ps ON ps.id_producto = p.id_producto
      GROUP BY
        p.id_producto,
        p.id_categoria,
        c.nombre,
        p.nombre,
        p.descripcion,
        p.precio,
        p.precio_oferta,
        p.sku,
        p.imagen,
        p.destacado,
        p.estado,
        p.fecha_creacion
      ORDER BY p.id_producto DESC
    `),

    pool.query(`
      SELECT
        ps.id_producto_sucursal AS id,
        ps.id_producto AS idProducto,
        ps.id_sucursal AS idSucursal,
        s.nombre AS sucursal,
        ps.stock,
        ps.stock_minimo AS stockMinimo,
        ps.estado
      FROM producto_sucursal ps
      INNER JOIN sucursales s ON s.id_sucursal = ps.id_sucursal
      ORDER BY ps.id_producto, ps.id_sucursal
    `),
  ]);

  return {
    roles,
    perfiles,
    sucursales,
    usuarios,
    clientes,
    trabajadores,
    modulos,
    permisos,
    metodosPago,
    categorias,
    productos,
    productoSucursales,
  };
}

async function obtenerRolTrabajador() {
  const [rows] = await pool.query(
    `
    SELECT id_rol AS idRol
    FROM roles
    WHERE nombre = 'TRABAJADOR'
    LIMIT 1
    `
  );

  return rows[0];
}

async function obtenerNombreRolPorId(connection, idRol) {
  const [rows] = await connection.query(
    `
    SELECT nombre
    FROM roles
    WHERE id_rol = ?
    LIMIT 1
    `,
    [idRol]
  );

  return rows[0]?.nombre?.trim().toUpperCase() || "";
}

async function asegurarClientePorUsuario(connection, idUsuario) {
  const [rows] = await connection.query(
    `
    SELECT id_cliente
    FROM clientes
    WHERE id_usuario = ?
    LIMIT 1
    `,
    [idUsuario]
  );

  if (rows.length > 0) return rows[0].id_cliente;

  const [result] = await connection.query(
    `
    INSERT INTO clientes
    (
      id_usuario,
      fecha_nacimiento,
      direccion,
      referencia
    )
    VALUES (?, NULL, NULL, NULL)
    `,
    [idUsuario]
  );

  return result.insertId;
}

async function asegurarTrabajadorPorUsuario(connection, idUsuario, datos) {
  if (!datos.idPerfil || !datos.idSucursal) {
    throw new Error("Para asignar rol TRABAJADOR debe seleccionar perfil y sucursal");
  }

  const [rows] = await connection.query(
    `
    SELECT id_trabajador
    FROM trabajadores
    WHERE id_usuario = ?
    LIMIT 1
    `,
    [idUsuario]
  );

  if (rows.length > 0) {
    await connection.query(
      `
      UPDATE trabajadores
      SET id_perfil = ?,
          id_sucursal = ?,
          cargo = ?,
          fecha_ingreso = ?,
          estado = ?
      WHERE id_usuario = ?
      `,
      [
        datos.idPerfil,
        datos.idSucursal,
        datos.cargo || null,
        datos.fechaIngreso || null,
        datos.estado ?? 1,
        idUsuario,
      ]
    );

    return rows[0].id_trabajador;
  }

  const [result] = await connection.query(
    `
    INSERT INTO trabajadores
    (
      id_usuario,
      id_perfil,
      id_sucursal,
      cargo,
      fecha_ingreso,
      estado
    )
    VALUES (?, ?, ?, ?, ?, ?)
    `,
    [
      idUsuario,
      datos.idPerfil,
      datos.idSucursal,
      datos.cargo || null,
      datos.fechaIngreso || null,
      datos.estado ?? 1,
    ]
  );

  return result.insertId;
}

async function desactivarTrabajadorPorUsuario(connection, idUsuario) {
  await connection.query(
    `
    UPDATE trabajadores
    SET estado = 0
    WHERE id_usuario = ?
    `,
    [idUsuario]
  );
}

async function crearUsuario(datos) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const claveEncriptada = await bcrypt.hash(datos.clave || "123456", 10);
    const nombreRol = await obtenerNombreRolPorId(connection, datos.idRol);

    const [result] = await connection.query(
      `
      INSERT INTO usuarios
      (
        id_rol,
        nombre_completo,
        usuario,
        correo,
        telefono,
        clave,
        estado
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        datos.idRol,
        datos.nombreCompleto,
        datos.usuario,
        datos.correo,
        datos.telefono || null,
        claveEncriptada,
        datos.estado ?? 1,
      ]
    );

    const idUsuario = result.insertId;

    if (nombreRol === "TRABAJADOR") {
      await asegurarTrabajadorPorUsuario(connection, idUsuario, datos);
    }

    if (nombreRol === "CLIENTE") {
      await asegurarClientePorUsuario(connection, idUsuario);
    }

    await connection.commit();

    return idUsuario;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function actualizarUsuario(idUsuario, datos) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const nombreRol = await obtenerNombreRolPorId(connection, datos.idRol);

    if (datos.clave) {
      const claveEncriptada = await bcrypt.hash(datos.clave, 10);

      await connection.query(
        `
        UPDATE usuarios
        SET id_rol = ?,
            nombre_completo = ?,
            usuario = ?,
            correo = ?,
            telefono = ?,
            clave = ?,
            estado = ?
        WHERE id_usuario = ?
        `,
        [
          datos.idRol,
          datos.nombreCompleto,
          datos.usuario,
          datos.correo,
          datos.telefono || null,
          claveEncriptada,
          datos.estado ?? 1,
          idUsuario,
        ]
      );
    } else {
      await connection.query(
        `
        UPDATE usuarios
        SET id_rol = ?,
            nombre_completo = ?,
            usuario = ?,
            correo = ?,
            telefono = ?,
            estado = ?
        WHERE id_usuario = ?
        `,
        [
          datos.idRol,
          datos.nombreCompleto,
          datos.usuario,
          datos.correo,
          datos.telefono || null,
          datos.estado ?? 1,
          idUsuario,
        ]
      );
    }

    if (nombreRol === "TRABAJADOR") {
      await asegurarTrabajadorPorUsuario(connection, idUsuario, datos);
    }

    if (nombreRol === "CLIENTE") {
      await asegurarClientePorUsuario(connection, idUsuario);
      await desactivarTrabajadorPorUsuario(connection, idUsuario);
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function cambiarEstadoUsuario(idUsuario, estado) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    await connection.query(
      `
      UPDATE usuarios
      SET estado = ?
      WHERE id_usuario = ?
      `,
      [estado, idUsuario]
    );

    await connection.query(
      `
      UPDATE trabajadores
      SET estado = ?
      WHERE id_usuario = ?
      `,
      [estado, idUsuario]
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function crearTrabajador(datos) {
  const rolTrabajador = await obtenerRolTrabajador();

  if (!rolTrabajador) {
    throw new Error("No existe el rol TRABAJADOR en la tabla roles");
  }

  return crearUsuario({
    ...datos,
    idRol: rolTrabajador.idRol,
  });
}

async function actualizarTrabajador(idTrabajador, datos) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      `
      SELECT id_usuario AS idUsuario
      FROM trabajadores
      WHERE id_trabajador = ?
      LIMIT 1
      `,
      [idTrabajador]
    );

    const trabajador = rows[0];

    if (!trabajador) {
      throw new Error("Trabajador no encontrado");
    }

    if (datos.clave) {
      const claveEncriptada = await bcrypt.hash(datos.clave, 10);

      await connection.query(
        `
        UPDATE usuarios
        SET nombre_completo = ?,
            usuario = ?,
            correo = ?,
            telefono = ?,
            clave = ?
        WHERE id_usuario = ?
        `,
        [
          datos.nombreCompleto,
          datos.usuario,
          datos.correo,
          datos.telefono || null,
          claveEncriptada,
          trabajador.idUsuario,
        ]
      );
    } else {
      await connection.query(
        `
        UPDATE usuarios
        SET nombre_completo = ?,
            usuario = ?,
            correo = ?,
            telefono = ?
        WHERE id_usuario = ?
        `,
        [
          datos.nombreCompleto,
          datos.usuario,
          datos.correo,
          datos.telefono || null,
          trabajador.idUsuario,
        ]
      );
    }

    await connection.query(
      `
      UPDATE trabajadores
      SET id_perfil = ?,
          id_sucursal = ?,
          cargo = ?,
          fecha_ingreso = ?,
          estado = ?
      WHERE id_trabajador = ?
      `,
      [
        datos.idPerfil,
        datos.idSucursal,
        datos.cargo || null,
        datos.fechaIngreso || null,
        datos.estado ?? 1,
        idTrabajador,
      ]
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function cambiarEstadoTrabajador(idTrabajador, estado) {
  const [rows] = await pool.query(
    `
    SELECT id_usuario AS idUsuario
    FROM trabajadores
    WHERE id_trabajador = ?
    LIMIT 1
    `,
    [idTrabajador]
  );

  const trabajador = rows[0];

  if (!trabajador) {
    throw new Error("Trabajador no encontrado");
  }

  await pool.query(
    `
    UPDATE trabajadores
    SET estado = ?
    WHERE id_trabajador = ?
    `,
    [estado, idTrabajador]
  );

  await pool.query(
    `
    UPDATE usuarios
    SET estado = ?
    WHERE id_usuario = ?
    `,
    [estado, trabajador.idUsuario]
  );
}

async function crearPerfil(datos) {
  const [result] = await pool.query(
    `
    INSERT INTO perfiles
    (
      nombre,
      descripcion,
      estado
    )
    VALUES (?, ?, ?)
    `,
    [datos.nombre, datos.descripcion || null, datos.estado ?? 1]
  );

  return result.insertId;
}

async function actualizarPerfil(idPerfil, datos) {
  await pool.query(
    `
    UPDATE perfiles
    SET nombre = ?,
        descripcion = ?,
        estado = ?
    WHERE id_perfil = ?
    `,
    [datos.nombre, datos.descripcion || null, datos.estado ?? 1, idPerfil]
  );
}

async function cambiarEstadoPerfil(idPerfil, estado) {
  await pool.query(
    `
    UPDATE perfiles
    SET estado = ?
    WHERE id_perfil = ?
    `,
    [estado, idPerfil]
  );
}

async function guardarPermisosPerfil(idPerfil, permisos) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    await connection.query(
      `
      DELETE FROM perfil_permisos
      WHERE id_perfil = ?
      `,
      [idPerfil]
    );

    for (const permiso of permisos) {
      await connection.query(
        `
        INSERT INTO perfil_permisos
        (
          id_perfil,
          id_modulo,
          puede_ver,
          puede_crear,
          puede_editar,
          puede_eliminar
        )
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
          idPerfil,
          permiso.idModulo,
          permiso.puedeVer ? 1 : 0,
          permiso.puedeCrear ? 1 : 0,
          permiso.puedeEditar ? 1 : 0,
          permiso.puedeEliminar ? 1 : 0,
        ]
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function crearModulo(datos) {
  const [result] = await pool.query(
    `
    INSERT INTO modulos
    (
      nombre,
      descripcion,
      ruta,
      icono,
      estado
    )
    VALUES (?, ?, ?, ?, ?)
    `,
    [
      datos.nombre,
      datos.descripcion || null,
      datos.ruta || null,
      datos.icono || null,
      datos.estado ?? 1,
    ]
  );

  return result.insertId;
}

async function actualizarModulo(idModulo, datos) {
  await pool.query(
    `
    UPDATE modulos
    SET nombre = ?,
        descripcion = ?,
        ruta = ?,
        icono = ?,
        estado = ?
    WHERE id_modulo = ?
    `,
    [
      datos.nombre,
      datos.descripcion || null,
      datos.ruta || null,
      datos.icono || null,
      datos.estado ?? 1,
      idModulo,
    ]
  );
}

async function cambiarEstadoModulo(idModulo, estado) {
  await pool.query(
    `
    UPDATE modulos
    SET estado = ?
    WHERE id_modulo = ?
    `,
    [estado, idModulo]
  );
}

async function crearSucursal(datos) {
  const [result] = await pool.query(
    `
    INSERT INTO sucursales
    (
      nombre,
      direccion,
      distrito,
      telefono,
      estado
    )
    VALUES (?, ?, ?, ?, ?)
    `,
    [
      datos.nombre,
      datos.direccion || null,
      datos.distrito || null,
      datos.telefono || null,
      datos.estado ?? 1,
    ]
  );

  return result.insertId;
}

async function actualizarSucursal(idSucursal, datos) {
  await pool.query(
    `
    UPDATE sucursales
    SET nombre = ?,
        direccion = ?,
        distrito = ?,
        telefono = ?,
        estado = ?
    WHERE id_sucursal = ?
    `,
    [
      datos.nombre,
      datos.direccion || null,
      datos.distrito || null,
      datos.telefono || null,
      datos.estado ?? 1,
      idSucursal,
    ]
  );
}

async function cambiarEstadoSucursal(idSucursal, estado) {
  await pool.query(
    `
    UPDATE sucursales
    SET estado = ?
    WHERE id_sucursal = ?
    `,
    [estado, idSucursal]
  );
}

async function crearMetodoPago(datos) {
  const [result] = await pool.query(
    `
    INSERT INTO metodos_pago
    (
      nombre,
      descripcion,
      estado
    )
    VALUES (?, ?, ?)
    `,
    [datos.nombre, datos.descripcion || null, datos.estado ?? 1]
  );

  return result.insertId;
}

async function actualizarMetodoPago(idMetodoPago, datos) {
  await pool.query(
    `
    UPDATE metodos_pago
    SET nombre = ?,
        descripcion = ?,
        estado = ?
    WHERE id_metodo_pago = ?
    `,
    [
      datos.nombre,
      datos.descripcion || null,
      datos.estado ?? 1,
      idMetodoPago,
    ]
  );
}

async function cambiarEstadoMetodoPago(idMetodoPago, estado) {
  await pool.query(
    `
    UPDATE metodos_pago
    SET estado = ?
    WHERE id_metodo_pago = ?
    `,
    [estado, idMetodoPago]
  );
}


async function eliminarUsuario(idUsuario) {
  await cambiarEstadoUsuario(idUsuario, 0);
}

async function eliminarTrabajador(idTrabajador) {
  await cambiarEstadoTrabajador(idTrabajador, 0);
}

async function eliminarPerfil(idPerfil) {
  await cambiarEstadoPerfil(idPerfil, 0);
}

async function eliminarModulo(idModulo) {
  await cambiarEstadoModulo(idModulo, 0);
}

async function eliminarSucursal(idSucursal) {
  await cambiarEstadoSucursal(idSucursal, 0);
}

async function eliminarMetodoPago(idMetodoPago) {
  await cambiarEstadoMetodoPago(idMetodoPago, 0);
}


async function obtenerRolCliente() {
  const [rows] = await pool.query(
    `
    SELECT id_rol AS idRol
    FROM roles
    WHERE nombre = 'CLIENTE'
    LIMIT 1
    `
  );

  return rows[0];
}

async function crearCliente(datos) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const rolCliente = await obtenerRolCliente();

    if (!rolCliente) {
      throw new Error("No existe el rol CLIENTE");
    }

    const claveEncriptada = await bcrypt.hash(datos.clave || "123456", 10);

    const [usuarioResult] = await connection.query(
      `
      INSERT INTO usuarios
      (
        id_rol,
        nombre_completo,
        usuario,
        correo,
        telefono,
        clave,
        estado
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        rolCliente.idRol,
        datos.nombreCompleto,
        datos.usuario,
        datos.correo,
        datos.telefono || null,
        claveEncriptada,
        datos.estado ?? 1,
      ]
    );

    const idUsuario = usuarioResult.insertId;

    const [clienteResult] = await connection.query(
      `
      INSERT INTO clientes
      (
        id_usuario,
        fecha_nacimiento,
        direccion,
        referencia
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        idUsuario,
        datos.fechaNacimiento || null,
        datos.direccion || null,
        datos.referencia || null,
      ]
    );

    await connection.commit();

    return clienteResult.insertId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function actualizarCliente(idCliente, datos) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      `
      SELECT id_usuario AS idUsuario
      FROM clientes
      WHERE id_cliente = ?
      LIMIT 1
      `,
      [idCliente]
    );

    const cliente = rows[0];

    if (!cliente) {
      throw new Error("Cliente no encontrado");
    }

    if (datos.clave) {
      const claveEncriptada = await bcrypt.hash(datos.clave, 10);

      await connection.query(
        `
        UPDATE usuarios
        SET nombre_completo = ?,
            usuario = ?,
            correo = ?,
            telefono = ?,
            clave = ?,
            estado = ?
        WHERE id_usuario = ?
        `,
        [
          datos.nombreCompleto,
          datos.usuario,
          datos.correo,
          datos.telefono || null,
          claveEncriptada,
          datos.estado ?? 1,
          cliente.idUsuario,
        ]
      );
    } else {
      await connection.query(
        `
        UPDATE usuarios
        SET nombre_completo = ?,
            usuario = ?,
            correo = ?,
            telefono = ?,
            estado = ?
        WHERE id_usuario = ?
        `,
        [
          datos.nombreCompleto,
          datos.usuario,
          datos.correo,
          datos.telefono || null,
          datos.estado ?? 1,
          cliente.idUsuario,
        ]
      );
    }

    await connection.query(
      `
      UPDATE clientes
      SET fecha_nacimiento = ?,
          direccion = ?,
          referencia = ?
      WHERE id_cliente = ?
      `,
      [
        datos.fechaNacimiento || null,
        datos.direccion || null,
        datos.referencia || null,
        idCliente,
      ]
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function cambiarEstadoCliente(idCliente, estado) {
  const [rows] = await pool.query(
    `
    SELECT id_usuario AS idUsuario
    FROM clientes
    WHERE id_cliente = ?
    LIMIT 1
    `,
    [idCliente]
  );

  const cliente = rows[0];

  if (!cliente) {
    throw new Error("Cliente no encontrado");
  }

  await pool.query(
    `
    UPDATE usuarios
    SET estado = ?
    WHERE id_usuario = ?
    `,
    [estado, cliente.idUsuario]
  );
}

async function eliminarCliente(idCliente) {
  await cambiarEstadoCliente(idCliente, 0);
}

async function crearCategoria(datos) {
  const [result] = await pool.query(
    `
    INSERT INTO categorias
    (
      nombre,
      descripcion,
      estado
    )
    VALUES (?, ?, ?)
    `,
    [datos.nombre, datos.descripcion || null, datos.estado ?? 1]
  );

  return result.insertId;
}

async function actualizarCategoria(idCategoria, datos) {
  await pool.query(
    `
    UPDATE categorias
    SET nombre = ?,
        descripcion = ?,
        estado = ?
    WHERE id_categoria = ?
    `,
    [datos.nombre, datos.descripcion || null, datos.estado ?? 1, idCategoria]
  );
}

async function cambiarEstadoCategoria(idCategoria, estado) {
  await pool.query(
    `
    UPDATE categorias
    SET estado = ?
    WHERE id_categoria = ?
    `,
    [estado, idCategoria]
  );
}

async function eliminarCategoria(idCategoria) {
  await cambiarEstadoCategoria(idCategoria, 0);
}

async function crearProducto(datos) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [result] = await connection.query(
      `
      INSERT INTO productos
      (
        id_categoria,
        nombre,
        descripcion,
        precio,
        precio_oferta,
        sku,
        imagen,
        destacado,
        estado
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        datos.idCategoria,
        datos.nombre,
        datos.descripcion || null,
        datos.precio,
        datos.precioOferta || null,
        datos.sku || null,
        datos.imagen || null,
        datos.destacado ? 1 : 0,
        datos.estado || "ACTIVO",
      ]
    );

    const idProducto = result.insertId;

    const stocks = datos.stockPorSucursal || [];

    for (const item of stocks) {
      await connection.query(
        `
        INSERT INTO producto_sucursal
        (
          id_producto,
          id_sucursal,
          stock,
          stock_minimo,
          estado
        )
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          stock = VALUES(stock),
          stock_minimo = VALUES(stock_minimo),
          estado = VALUES(estado)
        `,
        [
          idProducto,
          item.idSucursal,
          item.stock || 0,
          item.stockMinimo || 5,
          item.estado || "DISPONIBLE",
        ]
      );
    }

    await connection.commit();

    return idProducto;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function actualizarProducto(idProducto, datos) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    await connection.query(
      `
      UPDATE productos
      SET id_categoria = ?,
          nombre = ?,
          descripcion = ?,
          precio = ?,
          precio_oferta = ?,
          sku = ?,
          imagen = ?,
          destacado = ?,
          estado = ?
      WHERE id_producto = ?
      `,
      [
        datos.idCategoria,
        datos.nombre,
        datos.descripcion || null,
        datos.precio,
        datos.precioOferta || null,
        datos.sku || null,
        datos.imagen || null,
        datos.destacado ? 1 : 0,
        datos.estado || "ACTIVO",
        idProducto,
      ]
    );

    const stocks = datos.stockPorSucursal || [];

    for (const item of stocks) {
      await connection.query(
        `
        INSERT INTO producto_sucursal
        (
          id_producto,
          id_sucursal,
          stock,
          stock_minimo,
          estado
        )
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          stock = VALUES(stock),
          stock_minimo = VALUES(stock_minimo),
          estado = VALUES(estado)
        `,
        [
          idProducto,
          item.idSucursal,
          item.stock || 0,
          item.stockMinimo || 5,
          item.estado || "DISPONIBLE",
        ]
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function cambiarEstadoProducto(idProducto, estado) {
  const estadoProducto = estado === "ACTIVO" || estado === 1 ? "ACTIVO" : "INACTIVO";

  await pool.query(
    `
    UPDATE productos
    SET estado = ?
    WHERE id_producto = ?
    `,
    [estadoProducto, idProducto]
  );

  if (estadoProducto === "INACTIVO") {
    await pool.query(
      `
      UPDATE producto_sucursal
      SET estado = 'INACTIVO'
      WHERE id_producto = ?
      `,
      [idProducto]
    );
  }
}

async function eliminarProducto(idProducto) {
  await cambiarEstadoProducto(idProducto, "INACTIVO");
}



function esPerfilAdministrador(perfil) {
  const perfilTexto = String(perfil || "").trim().toUpperCase();
  return perfilTexto === "ADMINISTRADOR" || perfilTexto.includes("ADMIN");
}

function crearFiltroPedidosPorPerfil(filtros) {
  const where = [];
  const params = [];

  const esAdmin = esPerfilAdministrador(filtros.perfil);

  if (!esAdmin) {
    where.push("p.id_sucursal = ?");
    params.push(Number(filtros.idSucursal || 0));
  }

  return {
    where,
    params,
    esAdmin,
  };
}

async function listarPedidosAdministracion(filtros = {}) {
  const filtroBase = crearFiltroPedidosPorPerfil(filtros);

  const whereResumen = [...filtroBase.where];
  const paramsResumen = [...filtroBase.params];

  const wherePedidos = [...filtroBase.where];
  const paramsPedidos = [...filtroBase.params];

  if (filtros.estado && filtros.estado !== "TODOS") {
    wherePedidos.push("p.estado = ?");
    paramsPedidos.push(filtros.estado);
  }

  if (filtros.buscar) {
    wherePedidos.push(`
      (
        p.codigo_pedido LIKE ?
        OR u.nombre_completo LIKE ?
        OR u.correo LIKE ?
        OR u.usuario LIKE ?
      )
    `);

    const textoBuscar = `%${filtros.buscar}%`;

    paramsPedidos.push(
      textoBuscar,
      textoBuscar,
      textoBuscar,
      textoBuscar
    );
  }

  const whereResumenSql =
    whereResumen.length > 0 ? `WHERE ${whereResumen.join(" AND ")}` : "";

  const wherePedidosSql =
    wherePedidos.length > 0 ? `WHERE ${wherePedidos.join(" AND ")}` : "";

  const [resumenRows] = await pool.query(
    `
    SELECT 
      p.estado,
      COUNT(*) AS total
    FROM pedidos p
    INNER JOIN clientes c ON c.id_cliente = p.id_cliente
    INNER JOIN usuarios u ON u.id_usuario = c.id_usuario
    INNER JOIN sucursales s ON s.id_sucursal = p.id_sucursal
    ${whereResumenSql}
    GROUP BY p.estado
    `,
    paramsResumen
  );

  const resumen = {
    todos: 0,
    confirmado: 0,
    enPreparacion: 0,
    enCamino: 0,
    entregado: 0,
    cancelado: 0,
  };

  resumenRows.forEach((item) => {
    const estado = String(item.estado || "").toUpperCase();
    const total = Number(item.total || 0);

    resumen.todos += total;

    if (estado === "CONFIRMADO") resumen.confirmado = total;
    if (estado === "EN_PREPARACION") resumen.enPreparacion = total;
    if (estado === "EN_CAMINO") resumen.enCamino = total;
    if (estado === "ENTREGADO") resumen.entregado = total;
    if (estado === "CANCELADO") resumen.cancelado = total;
  });

  const [pedidos] = await pool.query(
    `
    SELECT
      p.id_pedido AS idPedido,
      p.codigo_pedido AS codigoPedido,
      p.fecha_pedido AS fechaPedido,
      p.fecha_entrega AS fechaEntrega,
      p.tipo_entrega AS tipoEntrega,
      p.direccion_entrega AS direccionEntrega,
      p.referencia,
      p.subtotal,
      p.costo_envio AS costoEnvio,
      p.descuento,
      p.total,
      p.estado,

      s.id_sucursal AS idSucursal,
      s.nombre AS sucursal,
      s.distrito AS distritoSucursal,

      c.id_cliente AS idCliente,
      u.nombre_completo AS cliente,
      u.usuario,
      u.correo,
      u.telefono,

      mp.nombre AS metodoPago,
      pa.estado_pago AS estadoPago,
      pa.codigo_operacion AS codigoOperacion
    FROM pedidos p
    INNER JOIN clientes c ON c.id_cliente = p.id_cliente
    INNER JOIN usuarios u ON u.id_usuario = c.id_usuario
    INNER JOIN sucursales s ON s.id_sucursal = p.id_sucursal
    LEFT JOIN pagos pa 
      ON pa.id_pago = (
        SELECT pa2.id_pago
        FROM pagos pa2
        WHERE pa2.id_pedido = p.id_pedido
        ORDER BY pa2.id_pago DESC
        LIMIT 1
      )
    LEFT JOIN metodos_pago mp ON mp.id_metodo_pago = pa.id_metodo_pago
    ${wherePedidosSql}
    ORDER BY p.fecha_pedido DESC
    LIMIT 200
    `,
    paramsPedidos
  );

  if (pedidos.length === 0) {
    return {
      resumen,
      pedidos: [],
    };
  }

  const idsPedidos = pedidos.map((pedido) => pedido.idPedido);

  const [productos] = await pool.query(
    `
    SELECT
      pd.id_pedido AS idPedido,
      pd.id_pedido_detalle AS idPedidoDetalle,
      pd.id_producto AS idProducto,

      CASE
        WHEN pp.id_personalizacion IS NOT NULL THEN 'Pastel personalizado'
        ELSE pr.nombre
      END AS nombre,

      CASE
        WHEN pp.id_personalizacion IS NOT NULL THEN CONCAT_WS(' | ',
          CONCAT('Forma: ', COALESCE(pp.forma, '-')),
          CONCAT('Tamaño: ', COALESCE(pp.tamano, '-')),
          CONCAT('Porciones: ', COALESCE(pp.porciones, '-')),
          CONCAT('Masa: ', COALESCE(pp.sabor_masa, '-')),
          CONCAT('Relleno: ', COALESCE(pp.relleno, '-')),
          CONCAT('Decoración: ', COALESCE(pp.decoracion, '-')),
          CONCAT('Color: ', COALESCE(pp.color_predominante, '-')),
          CONCAT('Mensaje: ', COALESCE(pp.mensaje, 'Sin mensaje'))
        )
        ELSE pr.descripcion
      END AS descripcion,

      pr.imagen,
      pd.cantidad,
      pd.precio_unitario AS precioUnitario,
      pd.subtotal,

      pp.id_personalizacion AS idPersonalizacion,
      pp.forma,
      pp.tamano,
      pp.porciones,
      pp.sabor_masa AS saborMasa,
      pp.relleno,
      pp.decoracion,
      pp.color_predominante AS colorPredominante,
      pp.mensaje,
      pp.color_mensaje AS colorMensaje,
      pp.ubicacion_mensaje AS ubicacionMensaje
    FROM pedido_detalle pd
    INNER JOIN productos pr ON pr.id_producto = pd.id_producto
    LEFT JOIN personalizacion_pastel pp
      ON pp.id_pedido_detalle = pd.id_pedido_detalle
    WHERE pd.id_pedido IN (?)
    ORDER BY pd.id_pedido_detalle ASC
    `,
    [idsPedidos]
  );

  return {
    resumen,
    pedidos: pedidos.map((pedido) => ({
      ...pedido,
      productos: productos.filter(
        (producto) => Number(producto.idPedido) === Number(pedido.idPedido)
      ),
    })),
  };
}

async function obtenerDetallePedidoAdministracion(idPedido, filtros = {}) {
  const filtroBase = crearFiltroPedidosPorPerfil(filtros);

  const where = ["p.id_pedido = ?"];
  const params = [idPedido];

  filtroBase.where.forEach((condicion) => where.push(condicion));
  filtroBase.params.forEach((param) => params.push(param));

  const [pedidos] = await pool.query(
    `
    SELECT
      p.id_pedido AS idPedido,
      p.codigo_pedido AS codigoPedido,
      p.fecha_pedido AS fechaPedido,
      p.fecha_entrega AS fechaEntrega,
      p.tipo_entrega AS tipoEntrega,
      p.direccion_entrega AS direccionEntrega,
      p.referencia,
      p.subtotal,
      p.costo_envio AS costoEnvio,
      p.descuento,
      p.total,
      p.estado,

      s.nombre AS sucursal,
      s.direccion AS direccionSucursal,
      s.distrito AS distritoSucursal,

      u.nombre_completo AS cliente,
      u.usuario,
      u.correo,
      u.telefono,

      mp.nombre AS metodoPago,
      pa.estado_pago AS estadoPago,
      pa.codigo_operacion AS codigoOperacion,
      pa.fecha_pago AS fechaPago
    FROM pedidos p
    INNER JOIN clientes c ON c.id_cliente = p.id_cliente
    INNER JOIN usuarios u ON u.id_usuario = c.id_usuario
    INNER JOIN sucursales s ON s.id_sucursal = p.id_sucursal
    LEFT JOIN pagos pa 
      ON pa.id_pago = (
        SELECT pa2.id_pago
        FROM pagos pa2
        WHERE pa2.id_pedido = p.id_pedido
        ORDER BY pa2.id_pago DESC
        LIMIT 1
      )
    LEFT JOIN metodos_pago mp ON mp.id_metodo_pago = pa.id_metodo_pago
    WHERE ${where.join(" AND ")}
    LIMIT 1
    `,
    params
  );

  const pedido = pedidos[0];

  if (!pedido) {
    return null;
  }

  const [productos] = await pool.query(
    `
    SELECT
      pd.id_pedido_detalle AS idPedidoDetalle,
      pd.id_producto AS idProducto,

      CASE
        WHEN pp.id_personalizacion IS NOT NULL THEN 'Pastel personalizado'
        ELSE pr.nombre
      END AS nombre,

      CASE
        WHEN pp.id_personalizacion IS NOT NULL THEN CONCAT_WS(' | ',
          CONCAT('Forma: ', COALESCE(pp.forma, '-')),
          CONCAT('Tamaño: ', COALESCE(pp.tamano, '-')),
          CONCAT('Porciones: ', COALESCE(pp.porciones, '-')),
          CONCAT('Masa: ', COALESCE(pp.sabor_masa, '-')),
          CONCAT('Relleno: ', COALESCE(pp.relleno, '-')),
          CONCAT('Decoración: ', COALESCE(pp.decoracion, '-')),
          CONCAT('Color: ', COALESCE(pp.color_predominante, '-')),
          CONCAT('Mensaje: ', COALESCE(pp.mensaje, 'Sin mensaje'))
        )
        ELSE pr.descripcion
      END AS descripcion,

      pr.imagen,
      pd.cantidad,
      pd.precio_unitario AS precioUnitario,
      pd.subtotal,

      pp.id_personalizacion AS idPersonalizacion,
      pp.forma,
      pp.tamano,
      pp.porciones,
      pp.sabor_masa AS saborMasa,
      pp.relleno,
      pp.decoracion,
      pp.color_predominante AS colorPredominante,
      pp.mensaje,
      pp.color_mensaje AS colorMensaje,
      pp.ubicacion_mensaje AS ubicacionMensaje
    FROM pedido_detalle pd
    INNER JOIN productos pr ON pr.id_producto = pd.id_producto
    LEFT JOIN personalizacion_pastel pp
      ON pp.id_pedido_detalle = pd.id_pedido_detalle
    WHERE pd.id_pedido = ?
    ORDER BY pd.id_pedido_detalle ASC
    `,
    [idPedido]
  );

  const [seguimiento] = await pool.query(
    `
    SELECT
      estado,
      descripcion,
      fecha_estado AS fechaEstado
    FROM seguimiento_pedido
    WHERE id_pedido = ?
    ORDER BY fecha_estado ASC
    `,
    [idPedido]
  );

  return {
    ...pedido,
    productos,
    seguimiento,
  };
}

async function cambiarEstadoPedidoAdministracion(idPedido, datos = {}) {
  const estadosPermitidos = [
    "CONFIRMADO",
    "EN_PREPARACION",
    "EN_CAMINO",
    "ENTREGADO",
    "CANCELADO",
  ];

  const nuevoEstado = String(datos.estado || "").trim().toUpperCase();

  if (!estadosPermitidos.includes(nuevoEstado)) {
    throw new Error("Estado de pedido no permitido");
  }

  const filtroBase = crearFiltroPedidosPorPerfil(datos);

  const where = ["id_pedido = ?"];
  const params = [idPedido];

  if (!filtroBase.esAdmin) {
    where.push("id_sucursal = ?");
    params.push(Number(datos.idSucursal || 0));
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [pedidos] = await connection.query(
      `
      SELECT id_pedido, estado
      FROM pedidos
      WHERE ${where.join(" AND ")}
      LIMIT 1
      `,
      params
    );

    if (pedidos.length === 0) {
      throw new Error("No tienes permiso para modificar este pedido");
    }

    await connection.query(
      `
      UPDATE pedidos
      SET estado = ?
      WHERE id_pedido = ?
      `,
      [nuevoEstado, idPedido]
    );

    await connection.query(
      `
      INSERT INTO seguimiento_pedido
      (
        id_pedido,
        estado,
        descripcion
      )
      VALUES (?, ?, ?)
      `,
      [
        idPedido,
        nuevoEstado,
        datos.descripcion || `Estado actualizado a ${nuevoEstado}`,
      ]
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}


function esPerfilAdministrador(perfil) {
  const perfilTexto = String(perfil || "").trim().toUpperCase();
  return perfilTexto === "ADMINISTRADOR" || perfilTexto.includes("ADMIN");
}

function crearFiltroDashboardPorPerfil(filtros = {}, alias = "p") {
  const where = [];
  const params = [];

  if (filtros.fechaInicio && filtros.fechaFin) {
    where.push(`DATE(${alias}.fecha_pedido) BETWEEN ? AND ?`);
    params.push(filtros.fechaInicio, filtros.fechaFin);
  }

  const esAdmin = esPerfilAdministrador(filtros.perfil);

  if (esAdmin) {
    if (
      filtros.idSucursalSeleccionada &&
      filtros.idSucursalSeleccionada !== "TODOS"
    ) {
      where.push(`${alias}.id_sucursal = ?`);
      params.push(Number(filtros.idSucursalSeleccionada));
    }
  } else {
    where.push(`${alias}.id_sucursal = ?`);
    params.push(Number(filtros.idSucursal || 0));
  }

  return {
    where,
    params,
    esAdmin,
  };
}


function crearFiltroStockDashboard(filtros = {}, alias = "ps") {
  const where = [];
  const params = [];

  const esAdmin = esPerfilAdministrador(filtros.perfil);

  if (esAdmin) {
    if (
      filtros.idSucursalSeleccionada &&
      filtros.idSucursalSeleccionada !== "TODOS"
    ) {
      where.push(`${alias}.id_sucursal = ?`);
      params.push(Number(filtros.idSucursalSeleccionada));
    }
  } else {
    where.push(`${alias}.id_sucursal = ?`);
    params.push(Number(filtros.idSucursal || 0));
  }

  return {
    where,
    params,
    esAdmin,
  };
}


async function obtenerDashboardAdministracion(filtros = {}) {
  const filtro = crearFiltroDashboardPorPerfil(filtros, "p");

  const whereSql = filtro.where.length
    ? `WHERE ${filtro.where.join(" AND ")}`
    : "";

  const whereNoCancelado = filtro.where.length
    ? `WHERE ${filtro.where.join(" AND ")} AND p.estado <> 'CANCELADO'`
    : `WHERE p.estado <> 'CANCELADO'`;

  const params = filtro.params;


  const [sucursalesDashboard] = await pool.query(
    `
  SELECT 
    id_sucursal AS idSucursal,
    nombre
  FROM sucursales
  WHERE estado = 1
  ORDER BY nombre
  `
  );

  const [[ventasRow]] = await pool.query(
    `
    SELECT COALESCE(SUM(p.total), 0) AS ventasTotales
    FROM pedidos p
    ${whereNoCancelado}
    `,
    params
  );

  const [[pedidosRow]] = await pool.query(
    `
    SELECT COUNT(*) AS pedidos
    FROM pedidos p
    ${whereSql}
    `,
    params
  );

  const [[clientesRow]] = await pool.query(
    `
    SELECT COUNT(DISTINCT p.id_cliente) AS clientesNuevos
    FROM pedidos p
    ${whereNoCancelado}
    `,
    params
  );

  const [[productosRow]] = await pool.query(
    `
    SELECT COALESCE(SUM(pd.cantidad), 0) AS productosVendidos
    FROM pedidos p
    INNER JOIN pedido_detalle pd ON pd.id_pedido = p.id_pedido
    ${whereNoCancelado}
    `,
    params
  );

  const [ventasPorDia] = await pool.query(
    `
    SELECT
      DATE(p.fecha_pedido) AS fecha,
      COALESCE(SUM(p.total), 0) AS total
    FROM pedidos p
    ${whereNoCancelado}
    GROUP BY DATE(p.fecha_pedido)
    ORDER BY DATE(p.fecha_pedido) ASC
    `,
    params
  );

  const [ventasPorCategoria] = await pool.query(
    `
    SELECT
      c.nombre AS categoria,
      COALESCE(SUM(pd.subtotal), 0) AS total
    FROM pedidos p
    INNER JOIN pedido_detalle pd ON pd.id_pedido = p.id_pedido
    INNER JOIN productos pr ON pr.id_producto = pd.id_producto
    INNER JOIN categorias c ON c.id_categoria = pr.id_categoria
    ${whereNoCancelado}
    GROUP BY c.id_categoria, c.nombre
    ORDER BY total DESC
    LIMIT 6
    `,
    params
  );

  const [pedidosRecientes] = await pool.query(
    `
    SELECT
      p.id_pedido AS idPedido,
      p.codigo_pedido AS codigoPedido,
      p.fecha_pedido AS fechaPedido,
      p.estado,
      p.total,
      u.nombre_completo AS cliente,
      u.correo,
      s.nombre AS sucursal
    FROM pedidos p
    INNER JOIN clientes c ON c.id_cliente = p.id_cliente
    INNER JOIN usuarios u ON u.id_usuario = c.id_usuario
    INNER JOIN sucursales s ON s.id_sucursal = p.id_sucursal
    ${whereSql}
    ORDER BY p.fecha_pedido DESC
    LIMIT 8
    `,
    params
  );

  const [productosMasVendidos] = await pool.query(
    `
    SELECT
      pr.id_producto AS idProducto,
      pr.nombre,
      pr.imagen,
      COALESCE(SUM(pd.cantidad), 0) AS vendidos,
      COALESCE(SUM(pd.subtotal), 0) AS ingresos
    FROM pedidos p
    INNER JOIN pedido_detalle pd ON pd.id_pedido = p.id_pedido
    INNER JOIN productos pr ON pr.id_producto = pd.id_producto
    ${whereNoCancelado}
    GROUP BY pr.id_producto, pr.nombre, pr.imagen
    ORDER BY vendidos DESC
    LIMIT 8
    `,
    params
  );



  const filtroStock = crearFiltroStockDashboard(filtros, "ps");

  const whereStockBase = filtroStock.where.length
    ? `WHERE ${filtroStock.where.join(" AND ")}`
    : "WHERE 1 = 1";

  const [productosSinStock] = await pool.query(
    `
  SELECT
    ps.id_producto_sucursal AS idProductoSucursal,
    p.id_producto AS idProducto,
    p.nombre AS producto,
    p.sku,
    p.imagen,
    c.nombre AS categoria,
    s.nombre AS sucursal,
    ps.stock,
    ps.stock_minimo AS stockMinimo
  FROM producto_sucursal ps
  INNER JOIN productos p ON p.id_producto = ps.id_producto
  INNER JOIN categorias c ON c.id_categoria = p.id_categoria
  INNER JOIN sucursales s ON s.id_sucursal = ps.id_sucursal
  ${whereStockBase}
    AND ps.stock <= 0
    AND p.estado = 'ACTIVO'
    AND s.estado = 1
  ORDER BY s.nombre ASC, p.nombre ASC
  `,
    filtroStock.params
  );

  const [productosBajoStock] = await pool.query(
    `
  SELECT
    ps.id_producto_sucursal AS idProductoSucursal,
    p.id_producto AS idProducto,
    p.nombre AS producto,
    p.sku,
    p.imagen,
    c.nombre AS categoria,
    s.nombre AS sucursal,
    ps.stock,
    ps.stock_minimo AS stockMinimo
  FROM producto_sucursal ps
  INNER JOIN productos p ON p.id_producto = ps.id_producto
  INNER JOIN categorias c ON c.id_categoria = p.id_categoria
  INNER JOIN sucursales s ON s.id_sucursal = ps.id_sucursal
  ${whereStockBase}
    AND ps.stock > 0
    AND ps.stock <= ps.stock_minimo
    AND p.estado = 'ACTIVO'
    AND s.estado = 1
  ORDER BY ps.stock ASC, s.nombre ASC, p.nombre ASC
  `,
    filtroStock.params
  );


  return {
    alcance: filtro.esAdmin ? "TODAS_LAS_SUCURSALES" : "MI_SUCURSAL",
    sucursales: filtro.esAdmin ? sucursalesDashboard : [],
    indicadores: {
      ventasTotales: Number(ventasRow.ventasTotales || 0),
      pedidos: Number(pedidosRow.pedidos || 0),
      clientesNuevos: Number(clientesRow.clientesNuevos || 0),
      productosVendidos: Number(productosRow.productosVendidos || 0),
    },
    alertas: {
      sinStock: productosSinStock,
      bajoStock: productosBajoStock,
      totales: {
        sinStock: productosSinStock.length,
        bajoStock: productosBajoStock.length,
      },
    },
    ventasPorDia,
    ventasPorCategoria,
    pedidosRecientes,
    productosMasVendidos,
  };
}


function normalizarFechaReporte(fecha) {
  if (!fecha) return "-";

  const valor = String(fecha);
  return valor.length >= 10 ? valor.slice(0, 10) : valor;
}

function normalizarMonto(valor) {
  return Number(valor || 0);
}

const TIPOS_REPORTE_EXCEL = {
  VENTAS_RANGO: {
    nombre: "Ventas por rango",
    hoja: "Ventas por rango",
  },
  VENTAS_DIARIAS: {
    nombre: "Ventas diarias",
    hoja: "Ventas diarias",
  },
  PRODUCTOS_MAS_VENDIDOS: {
    nombre: "Productos más vendidos",
    hoja: "Productos vendidos",
  },
  VENTAS_POR_SUCURSAL: {
    nombre: "Ventas por sucursal",
    hoja: "Ventas por sucursal",
  },
  VENTAS_POR_METODO_PAGO: {
    nombre: "Ventas por método de pago",
    hoja: "Metodos de pago",
  },
};

function validarFiltrosReporteExcel(filtros = {}) {
  if (!filtros.fechaInicio || !filtros.fechaFin) {
    throw new Error("Seleccione fecha de inicio y fecha de fin para generar el reporte");
  }

  if (String(filtros.fechaInicio) > String(filtros.fechaFin)) {
    throw new Error("La fecha de inicio no puede ser mayor que la fecha de fin");
  }

  const tipoReporte = filtros.tipoReporte || "VENTAS_RANGO";

  if (!TIPOS_REPORTE_EXCEL[tipoReporte]) {
    throw new Error("Tipo de reporte no válido");
  }

  return tipoReporte;
}

function construirEncabezadoReporte(titulo, filtros) {
  return [
    [`DON MAMINO - ${titulo}`],
    [`Rango: ${normalizarFechaReporte(filtros.fechaInicio)} al ${normalizarFechaReporte(filtros.fechaFin)}`],
    [],
  ];
}

async function obtenerDatosReporteExcel(tipoReporte, filtros = {}) {
  const filtro = crearFiltroDashboardPorPerfil(filtros, "p");
  const whereSql = filtro.where.length
    ? `WHERE ${filtro.where.join(" AND ")} AND p.estado <> 'CANCELADO'`
    : `WHERE p.estado <> 'CANCELADO'`;

  const params = filtro.params;

  if (tipoReporte === "VENTAS_RANGO") {
    const [rows] = await pool.query(
      `
      SELECT
        p.codigo_pedido AS codigoPedido,
        DATE_FORMAT(p.fecha_pedido, '%Y-%m-%d %H:%i') AS fechaPedido,
        DATE_FORMAT(p.fecha_entrega, '%Y-%m-%d') AS fechaEntrega,
        u.nombre_completo AS cliente,
        s.nombre AS sucursal,
        p.estado,
        mp.nombre AS metodoPago,
        p.subtotal,
        p.costo_envio AS costoEnvio,
        p.descuento,
        p.total
      FROM pedidos p
      INNER JOIN clientes c ON c.id_cliente = p.id_cliente
      INNER JOIN usuarios u ON u.id_usuario = c.id_usuario
      INNER JOIN sucursales s ON s.id_sucursal = p.id_sucursal
      LEFT JOIN pagos pa ON pa.id_pedido = p.id_pedido
      LEFT JOIN metodos_pago mp ON mp.id_metodo_pago = pa.id_metodo_pago
      ${whereSql}
      ORDER BY p.fecha_pedido DESC
      `,
      params
    );

    return {
      columnas: [
        "Código pedido",
        "Fecha pedido",
        "Fecha entrega / recojo",
        "Cliente",
        "Sucursal",
        "Estado",
        "Método de pago",
        "Subtotal",
        "Costo envío",
        "Descuento",
        "Total",
      ],
      filas: rows.map((row) => [
        row.codigoPedido,
        row.fechaPedido,
        row.fechaEntrega || "-",
        row.cliente,
        row.sucursal,
        row.estado,
        row.metodoPago || "-",
        normalizarMonto(row.subtotal),
        normalizarMonto(row.costoEnvio),
        normalizarMonto(row.descuento),
        normalizarMonto(row.total),
      ]),
    };
  }

  if (tipoReporte === "VENTAS_DIARIAS") {
    const [rows] = await pool.query(
      `
      SELECT
        DATE(p.fecha_pedido) AS fecha,
        COUNT(DISTINCT p.id_pedido) AS cantidadPedidos,
        COALESCE(SUM(p.total), 0) AS totalVendido
      FROM pedidos p
      ${whereSql}
      GROUP BY DATE(p.fecha_pedido)
      ORDER BY DATE(p.fecha_pedido) ASC
      `,
      params
    );

    return {
      columnas: ["Fecha", "Cantidad de pedidos", "Total vendido"],
      filas: rows.map((row) => [
        normalizarFechaReporte(row.fecha),
        Number(row.cantidadPedidos || 0),
        normalizarMonto(row.totalVendido),
      ]),
    };
  }

  if (tipoReporte === "PRODUCTOS_MAS_VENDIDOS") {
    const [rows] = await pool.query(
      `
      SELECT
        pr.nombre AS producto,
        cat.nombre AS categoria,
        s.nombre AS sucursal,
        COALESCE(SUM(pd.cantidad), 0) AS cantidadVendida,
        COALESCE(SUM(pd.subtotal), 0) AS totalVendido
      FROM pedidos p
      INNER JOIN pedido_detalle pd ON pd.id_pedido = p.id_pedido
      INNER JOIN productos pr ON pr.id_producto = pd.id_producto
      INNER JOIN categorias cat ON cat.id_categoria = pr.id_categoria
      INNER JOIN sucursales s ON s.id_sucursal = p.id_sucursal
      ${whereSql}
      GROUP BY pr.id_producto, pr.nombre, cat.nombre, s.nombre
      ORDER BY cantidadVendida DESC, totalVendido DESC
      `,
      params
    );

    return {
      columnas: ["Producto", "Categoría", "Sucursal", "Cantidad vendida", "Total vendido"],
      filas: rows.map((row) => [
        row.producto,
        row.categoria,
        row.sucursal,
        Number(row.cantidadVendida || 0),
        normalizarMonto(row.totalVendido),
      ]),
    };
  }

  if (tipoReporte === "VENTAS_POR_SUCURSAL") {
    const [rows] = await pool.query(
      `
      SELECT
        s.nombre AS sucursal,
        COUNT(DISTINCT p.id_pedido) AS cantidadPedidos,
        COALESCE(SUM(p.total), 0) AS totalVendido
      FROM pedidos p
      INNER JOIN sucursales s ON s.id_sucursal = p.id_sucursal
      ${whereSql}
      GROUP BY s.id_sucursal, s.nombre
      ORDER BY totalVendido DESC
      `,
      params
    );

    return {
      columnas: ["Sucursal", "Cantidad de pedidos", "Total vendido"],
      filas: rows.map((row) => [
        row.sucursal,
        Number(row.cantidadPedidos || 0),
        normalizarMonto(row.totalVendido),
      ]),
    };
  }

  const [rows] = await pool.query(
    `
    SELECT
      COALESCE(mp.nombre, 'Sin método registrado') AS metodoPago,
      COUNT(DISTINCT p.id_pedido) AS cantidadPedidos,
      COALESCE(SUM(pa.monto), 0) AS totalPagado,
      COALESCE(SUM(p.total), 0) AS totalVenta
    FROM pedidos p
    LEFT JOIN pagos pa ON pa.id_pedido = p.id_pedido
    LEFT JOIN metodos_pago mp ON mp.id_metodo_pago = pa.id_metodo_pago
    ${whereSql}
    GROUP BY mp.id_metodo_pago, mp.nombre
    ORDER BY totalPagado DESC
    `,
    params
  );

  return {
    columnas: ["Método de pago", "Cantidad de pedidos", "Total pagado", "Total de venta"],
    filas: rows.map((row) => [
      row.metodoPago,
      Number(row.cantidadPedidos || 0),
      normalizarMonto(row.totalPagado),
      normalizarMonto(row.totalVenta),
    ]),
  };
}

async function generarReporteVentasExcel(filtros = {}) {
  const tipoReporte = validarFiltrosReporteExcel(filtros);
  const configuracionReporte = TIPOS_REPORTE_EXCEL[tipoReporte];
  const datos = await obtenerDatosReporteExcel(tipoReporte, filtros);

  const filas = [
    ...construirEncabezadoReporte(configuracionReporte.nombre, filtros),
    datos.columnas,
    ...datos.filas,
  ];

  if (datos.filas.length === 0) {
    filas.push(["Sin datos para el rango seleccionado"]);
  }

  const buffer = crearXlsxBuffer({
    nombreHoja: configuracionReporte.hoja,
    filas,
  });

  const nombreArchivo = `reporte_don_mamino_${tipoReporte.toLowerCase()}_${filtros.fechaInicio}_al_${filtros.fechaFin}.xlsx`;

  return {
    buffer,
    nombreArchivo,
  };
}

module.exports = {
  listarConfiguracion,

  crearUsuario,
  actualizarUsuario,
  cambiarEstadoUsuario,

  crearTrabajador,
  actualizarTrabajador,
  cambiarEstadoTrabajador,

  crearPerfil,
  actualizarPerfil,
  cambiarEstadoPerfil,
  guardarPermisosPerfil,

  crearModulo,
  actualizarModulo,
  cambiarEstadoModulo,

  crearSucursal,
  actualizarSucursal,
  cambiarEstadoSucursal,

  crearMetodoPago,
  actualizarMetodoPago,
  cambiarEstadoMetodoPago,

  eliminarUsuario,
  eliminarTrabajador,
  eliminarPerfil,
  eliminarModulo,
  eliminarSucursal,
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

  listarPedidosAdministracion,
  obtenerDetallePedidoAdministracion,
  cambiarEstadoPedidoAdministracion,

  obtenerDashboardAdministracion,
  generarReporteVentasExcel,
};