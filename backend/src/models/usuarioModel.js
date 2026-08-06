const { pool } = require("../config/db");

async function buscarUsuarioPorCredencial(credencial) {
  const credencialNormalizada = String(credencial || "").trim();

  const [rows] = await pool.query(
    `
      SELECT
        u.id_usuario AS id,
        u.nombre_completo AS nombreCompleto,
        u.usuario,
        u.correo,
        u.telefono,
        u.clave,
        r.nombre AS rol,
        c.id_cliente AS idCliente,
        c.fecha_nacimiento AS fechaNacimiento,
        c.direccion,
        c.referencia,
        t.id_trabajador AS idTrabajador,
        t.cargo,
        p.id_perfil AS idPerfil,
        p.nombre AS perfil,
        s.id_sucursal AS idSucursal,
        s.nombre AS sucursal
      FROM usuarios u
      INNER JOIN roles r ON r.id_rol = u.id_rol
      LEFT JOIN clientes c ON c.id_usuario = u.id_usuario
      LEFT JOIN trabajadores t ON t.id_usuario = u.id_usuario
      LEFT JOIN perfiles p ON p.id_perfil = t.id_perfil
      LEFT JOIN sucursales s ON s.id_sucursal = t.id_sucursal
      WHERE (u.usuario = ? OR u.correo = ?)
        AND u.estado = 1
      LIMIT 1
    `,
    [credencialNormalizada, credencialNormalizada]
  );

  return rows[0];
}

async function existeUsuarioOCorreo(usuario, correo) {
  const [rows] = await pool.query(
    `
    SELECT id_usuario
    FROM usuarios
    WHERE usuario = ?
       OR correo = ?
    LIMIT 1
    `,
    [usuario, correo]
  );

  return rows.length > 0;
}

async function crearClienteRegistro(datos) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [roles] = await connection.query(
      `
      SELECT id_rol AS idRol
      FROM roles
      WHERE nombre = 'CLIENTE'
      LIMIT 1
      `
    );

    const rolCliente = roles[0];

    if (!rolCliente) {
      throw new Error("No existe el rol CLIENTE en la tabla roles");
    }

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
      VALUES (?, ?, ?, ?, ?, ?, 1)
      `,
      [
        rolCliente.idRol,
        datos.nombreCompleto,
        datos.usuario,
        datos.correo,
        datos.telefono || null,
        datos.claveEncriptada,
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
      VALUES (?, NULL, NULL, NULL)
      `,
      [idUsuario]
    );

    await connection.commit();

    return {
      idUsuario,
      idCliente: clienteResult.insertId,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function listarPermisosPorPerfil(idPerfil) {
  if (!idPerfil) return [];

  const [rows] = await pool.query(
    `
      SELECT
        m.id_modulo AS idModulo,
        m.nombre,
        m.descripcion,
        m.ruta,
        m.icono,
        pp.puede_ver AS puedeVer,
        pp.puede_crear AS puedeCrear,
        pp.puede_editar AS puedeEditar,
        pp.puede_eliminar AS puedeEliminar
      FROM perfil_permisos pp
      INNER JOIN modulos m ON m.id_modulo = pp.id_modulo
      WHERE pp.id_perfil = ?
        AND pp.puede_ver = 1
        AND m.estado = 1
      ORDER BY m.id_modulo ASC
    `,
    [idPerfil]
  );

  return rows;
}

module.exports = {
  buscarUsuarioPorCredencial,
  existeUsuarioOCorreo,
  crearClienteRegistro,
  listarPermisosPorPerfil,
};