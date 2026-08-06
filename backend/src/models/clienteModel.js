const { pool } = require("../config/db");
const bcrypt = require("bcryptjs");

async function obtenerPerfilPorUsuario(idUsuario) {
    const [rows] = await pool.query(
        `
    SELECT
      u.id_usuario AS idUsuario,
      c.id_cliente AS idCliente,
      u.nombre_completo AS nombreCompleto,
      u.usuario,
      u.correo,
      u.telefono,
      c.fecha_nacimiento AS fechaNacimiento,
      c.direccion,
      c.referencia
    FROM usuarios u
    INNER JOIN clientes c ON c.id_usuario = u.id_usuario
    INNER JOIN roles r ON r.id_rol = u.id_rol
    WHERE u.id_usuario = ?
      AND r.nombre = 'CLIENTE'
      AND u.estado = 1
    LIMIT 1
    `,
        [idUsuario]
    );

    return rows[0];
}

async function actualizarPerfil(idUsuario, datos) {
    const {
        nombreCompleto,
        correo,
        telefono,
        fechaNacimiento,
        direccion,
        referencia,
    } = datos;

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        await connection.query(
            `
      UPDATE usuarios
      SET nombre_completo = ?,
          correo = ?,
          telefono = ?
      WHERE id_usuario = ?
      `,
            [nombreCompleto, correo, telefono, idUsuario]
        );

        await connection.query(
            `
      UPDATE clientes
      SET fecha_nacimiento = ?,
          direccion = ?,
          referencia = ?
      WHERE id_usuario = ?
      `,
            [fechaNacimiento || null, direccion || null, referencia || null, idUsuario]
        );

        await connection.commit();

        return await obtenerPerfilPorUsuario(idUsuario);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

async function cambiarClave(idUsuario, claveActual, nuevaClave) {
    const [rows] = await pool.query(
        `
    SELECT id_usuario, clave
    FROM usuarios
    WHERE id_usuario = ?
      AND estado = 1
    LIMIT 1
    `,
        [idUsuario]
    );

    const usuario = rows[0];

    if (!usuario) {
        return {
            ok: false,
            codigo: 404,
            mensaje: "Usuario no encontrado",
        };
    }

    const claveGuardada = String(usuario.clave || "");
    let claveCorrecta = false;

    if (
        claveGuardada.startsWith("$2a$") ||
        claveGuardada.startsWith("$2b$") ||
        claveGuardada.startsWith("$2y$")
    ) {
        claveCorrecta = await bcrypt.compare(claveActual, claveGuardada);
    } else {
        claveCorrecta = claveActual === claveGuardada;
    }

    if (!claveCorrecta) {
        return {
            ok: false,
            codigo: 400,
            mensaje: "La contraseña actual no es correcta",
        };
    }

    const claveEncriptada = await bcrypt.hash(nuevaClave, 10);

    await pool.query(
        `
    UPDATE usuarios
    SET clave = ?
    WHERE id_usuario = ?
    `,
        [claveEncriptada, idUsuario]
    );

    return {
        ok: true,
        mensaje: "Contraseña actualizada correctamente",
    };
}

module.exports = {
    obtenerPerfilPorUsuario,
    actualizarPerfil,
    cambiarClave,
};