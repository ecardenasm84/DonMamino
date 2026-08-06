const usuarioModel = require("../models/usuarioModel");
const bcrypt = require("bcryptjs");

async function claveValida(claveIngresada, claveGuardada) {
  const claveLimpia = String(claveIngresada || "").trim();
  const claveBaseDatos = String(claveGuardada || "").trim();

  if (!claveLimpia || !claveBaseDatos) return false;

  if (
    claveBaseDatos.startsWith("$2a$") ||
    claveBaseDatos.startsWith("$2b$") ||
    claveBaseDatos.startsWith("$2y$")
  ) {
    return bcrypt.compare(claveLimpia, claveBaseDatos);
  }

  return claveBaseDatos === claveLimpia;
}

function armarRespuestaUsuario(usuario, permisos = []) {
  const rol = String(usuario.rol || "").trim().toUpperCase();
  const perfil = usuario.perfil?.trim().toUpperCase() || null;
  const destino = rol === "TRABAJADOR" ? "/admin" : "/perfil";

  return {
    destino,
    rol,
    usuario: {
      id: usuario.id,
      idCliente: usuario.idCliente,
      idTrabajador: usuario.idTrabajador,
      nombreCompleto: usuario.nombreCompleto,
      usuario: usuario.usuario,
      correo: usuario.correo,
      telefono: usuario.telefono,
      rol,
      perfil,
      idPerfil: usuario.idPerfil,
      permisos,
      cargo: usuario.cargo,
      idSucursal: usuario.idSucursal,
      sucursal: usuario.sucursal,
      fechaNacimiento: usuario.fechaNacimiento,
      direccion: usuario.direccion,
      referencia: usuario.referencia,
    },
  };
}

async function loginUsuario(req, res) {
  try {
    const credencial = String(req.body.credencial || "").trim();
    const clave = String(req.body.clave || "").trim();

    if (!credencial || !clave) {
      return res.status(400).json({
        mensaje: "Ingresa usuario/correo y contraseña",
      });
    }

    const usuario = await usuarioModel.buscarUsuarioPorCredencial(credencial);

    if (!usuario || !(await claveValida(clave, usuario.clave))) {
      return res.status(401).json({
        mensaje: "Credenciales incorrectas",
      });
    }

    const rol = String(usuario.rol || "").trim().toUpperCase();
    const perfil = usuario.perfil?.trim().toUpperCase() || null;

    if (rol === "TRABAJADOR" && (!perfil || !usuario.idSucursal)) {
      return res.status(403).json({
        mensaje: "El trabajador no tiene perfil o sucursal asignada",
      });
    }

    const permisos = usuario.idPerfil
      ? await usuarioModel.listarPermisosPorPerfil(usuario.idPerfil)
      : [];

    const respuesta = armarRespuestaUsuario(usuario, permisos);

    return res.json({
      mensaje: "Login correcto",
      tipoAcceso: respuesta.rol,
      destino: respuesta.destino,
      usuario: respuesta.usuario,
    });
  } catch (error) {
    console.error("Error al iniciar sesión:", error.message);
    return res.status(500).json({
      mensaje: "Error al iniciar sesión",
      error: error.message,
    });
  }
}

async function registrarCliente(req, res) {
  try {
    const nombreCompleto = String(req.body.nombreCompleto || "").trim();
    const correo = String(req.body.correo || "").trim().toLowerCase();
    const telefono = String(req.body.telefono || "").trim();
    const usuario = String(req.body.usuario || "").trim();
    const clave = String(req.body.clave || "").trim();

    if (!nombreCompleto || !correo || !usuario || !clave) {
      return res.status(400).json({
        mensaje: "Completa nombre, correo, usuario y contraseña",
      });
    }

    if (clave.length < 6) {
      return res.status(400).json({
        mensaje: "La contraseña debe tener mínimo 6 caracteres",
      });
    }

    const yaExiste = await usuarioModel.existeUsuarioOCorreo(usuario, correo);

    if (yaExiste) {
      return res.status(409).json({
        mensaje: "El usuario o correo ya está registrado",
      });
    }

    const claveEncriptada = await bcrypt.hash(clave, 10);

    await usuarioModel.crearClienteRegistro({
      nombreCompleto,
      correo,
      telefono,
      usuario,
      claveEncriptada,
    });

    const usuarioCreado = await usuarioModel.buscarUsuarioPorCredencial(usuario);
    const respuesta = armarRespuestaUsuario(usuarioCreado, []);

    return res.status(201).json({
      mensaje: "Cuenta creada correctamente",
      tipoAcceso: respuesta.rol,
      destino: respuesta.destino,
      usuario: respuesta.usuario,
    });
  } catch (error) {
    console.error("Error al registrar cliente:", error.message);
    return res.status(500).json({
      mensaje: "Error al crear cuenta",
      error: error.message,
    });
  }
}

module.exports = {
  loginUsuario,
  registrarCliente,
};