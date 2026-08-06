import { useEffect, useState } from "react";
import {
  Box,
  CakeSlice,
  CalendarDays,
  CircleCheck,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import Header from "../components/layout/Header";
import api from "../services/api";
import { obtenerInicial, obtenerPrimerNombre, normalizarFecha } from "../utils/funciones";

function Perfil() {
  const clienteGuardado = localStorage.getItem("cliente");
  const cliente = clienteGuardado ? JSON.parse(clienteGuardado) : null;

  const idUsuario = cliente?.id || cliente?.idUsuario || cliente?.id_usuario;
  const primerNombre = obtenerPrimerNombre(cliente?.nombreCompleto);

  const [modalClaveAbierto, setModalClaveAbierto] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const [formPerfil, setFormPerfil] = useState({
    nombreCompleto: cliente?.nombreCompleto || "",
    correo: cliente?.correo || "",
    telefono: cliente?.telefono || "",
    fechaNacimiento: normalizarFecha(cliente?.fechaNacimiento),
    direccion: cliente?.direccion || "",
    referencia: cliente?.referencia || "",
  });

  const [formClave, setFormClave] = useState({
    claveActual: "",
    nuevaClave: "",
    confirmarClave: "",
  });

  const [mostrarClaveActual, setMostrarClaveActual] = useState(false);
  const [mostrarNuevaClave, setMostrarNuevaClave] = useState(false);
  const [mostrarConfirmarClave, setMostrarConfirmarClave] = useState(false);

  useEffect(() => {
    async function cargarPerfil() {
      try {
        if (!idUsuario) return;

        const response = await api.get(`/clientes/${idUsuario}/perfil`);
        const datos = response.data;

        setFormPerfil({
          nombreCompleto: datos.nombreCompleto || "",
          correo: datos.correo || "",
          telefono: datos.telefono || "",
          fechaNacimiento: normalizarFecha(datos.fechaNacimiento),
          direccion: datos.direccion || "",
          referencia: datos.referencia || "",
        });
      } catch (err) {
        console.error(err);
        setError("No se pudo cargar el perfil actualizado");
      }
    }

    cargarPerfil();
  }, [idUsuario]);

  if (!clienteGuardado || !cliente) {
    return <Navigate to="/login" replace />;
  }

  function cambiarDatoPerfil(event) {
    const { name, value } = event.target;

    setFormPerfil((actual) => ({
      ...actual,
      [name]: value,
    }));
  }

  function cambiarDatoClave(event) {
    const { name, value } = event.target;

    setFormClave((actual) => ({
      ...actual,
      [name]: value,
    }));
  }

  function cerrarModalClave() {
    setModalClaveAbierto(false);
    setError("");

    setFormClave({
      claveActual: "",
      nuevaClave: "",
      confirmarClave: "",
    });

    setMostrarClaveActual(false);
    setMostrarNuevaClave(false);
    setMostrarConfirmarClave(false);
  }

  async function guardarCambios(event) {
    event.preventDefault();

    setMensaje("");
    setError("");
    setCargando(true);

    try {
      const response = await api.put(`/clientes/${idUsuario}/perfil`, formPerfil);

      const perfilActualizado = response.data.perfil || response.data;

      const clienteActualizado = {
        ...cliente,
        nombreCompleto: perfilActualizado.nombreCompleto,
        correo: perfilActualizado.correo,
        telefono: perfilActualizado.telefono,
        fechaNacimiento: perfilActualizado.fechaNacimiento,
        direccion: perfilActualizado.direccion,
        referencia: perfilActualizado.referencia,
      };

      localStorage.setItem("cliente", JSON.stringify(clienteActualizado));

      setMensaje("Datos actualizados correctamente");
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.mensaje || "No se pudieron guardar los cambios"
      );
    } finally {
      setCargando(false);
    }
  }

  async function cambiarContrasena(event) {
    event.preventDefault();

    setMensaje("");
    setError("");
    setCargando(true);

    try {
      const response = await api.put(
        `/clientes/${idUsuario}/cambiar-clave`,
        formClave
      );

      setMensaje(response.data.mensaje || "Contraseña actualizada correctamente");

      setFormClave({
        claveActual: "",
        nuevaClave: "",
        confirmarClave: "",
      });

      setMostrarClaveActual(false);
      setMostrarNuevaClave(false);
      setMostrarConfirmarClave(false);
      setModalClaveAbierto(false);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.mensaje || "No se pudo cambiar la contraseña"
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen bg-cremaClaro text-verde">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-5 text-sm text-gray-500">Inicio &gt; Mi perfil</div>

        <h1 className="mb-6 font-titulo text-3xl font-bold sm:text-4xl">Mi perfil</h1>

        {mensaje && (
          <p className="mb-5 rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
            {mensaje}
          </p>
        )}

        <section className="grid gap-5 md:grid-cols-[230px_1fr] lg:grid-cols-[280px_1fr_240px] lg:gap-8">
          <aside className="overflow-hidden rounded-lg bg-white shadow-suave">
            <div className="bg-verde px-5 py-5 text-white sm:px-6 sm:py-6">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-crema text-2xl font-bold text-verde">
                  {obtenerInicial(formPerfil.nombreCompleto || primerNombre)}
                </div>

                <div>
                  <h2 className="font-bold">
                    {formPerfil.nombreCompleto || cliente.nombreCompleto}
                  </h2>
                  <p className="text-sm text-white/85">
                    {formPerfil.correo || cliente.correo}
                  </p>
                </div>
              </div>
            </div>

            <nav className="space-y-2 p-3 text-sm font-semibold text-[#243b39]">
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-md bg-[#f7ead7] px-4 py-3 text-left text-verde"
              >
                <User size={18} />
                Información personal
              </button>

              <button
                type="button"
                onClick={() => {
                  setModalClaveAbierto(true);
                  setMensaje("");
                  setError("");
                }}
                className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-left hover:bg-crema"
              >
                <Lock size={18} />
                Cambiar contraseña
              </button>

              <Link
                to="/mis-pedidos"
                className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-left hover:bg-crema"
              >
                <Box size={18} />
                Mis pedidos
              </Link>

              <Link
                to="/personalizar"
                className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-left hover:bg-crema"
              >
                <CakeSlice size={18} />
                Personalizar pedido
              </Link>

            </nav>
          </aside>

          <section className="rounded-lg bg-white p-5 shadow-suave sm:p-7">
            {error && !modalClaveAbierto && (
              <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}

            <h2 className="font-titulo text-2xl font-bold">
              Información personal
            </h2>

            <p className="mb-7 text-sm text-gray-600">
              Actualiza tus datos personales
            </p>

            <form onSubmit={guardarCambios} className="grid gap-5 sm:grid-cols-2 sm:gap-6">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#243b39]">
                  Nombre completo
                </span>

                <span className="flex items-center gap-3 rounded-md border border-[#eadcc9] px-4 py-3 text-gray-600">
                  <User size={18} />

                  <input
                    name="nombreCompleto"
                    className="w-full bg-transparent outline-none"
                    value={formPerfil.nombreCompleto}
                    onChange={cambiarDatoPerfil}
                  />
                </span>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#243b39]">
                  Correo electrónico
                </span>

                <span className="flex items-center gap-3 rounded-md border border-[#eadcc9] px-4 py-3 text-gray-600">
                  <Mail size={18} />

                  <input
                    name="correo"
                    type="email"
                    className="w-full bg-transparent outline-none"
                    value={formPerfil.correo}
                    onChange={cambiarDatoPerfil}
                  />
                </span>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#243b39]">
                  Número de teléfono
                </span>

                <span className="flex items-center gap-3 rounded-md border border-[#eadcc9] px-4 py-3 text-gray-600">
                  <Phone size={18} />

                  <input
                    name="telefono"
                    className="w-full bg-transparent outline-none"
                    value={formPerfil.telefono}
                    onChange={cambiarDatoPerfil}
                  />
                </span>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#243b39]">
                  Fecha de nacimiento
                </span>

                <span className="flex items-center gap-3 rounded-md border border-[#eadcc9] px-4 py-3 text-gray-600">
                  <CalendarDays size={18} />

                  <input
                    name="fechaNacimiento"
                    type="date"
                    className="w-full bg-transparent outline-none"
                    value={formPerfil.fechaNacimiento}
                    onChange={cambiarDatoPerfil}
                  />
                </span>
              </label>

              <label className="block md:col-span-2">
                <span className="mb-2 block text-sm font-semibold text-[#243b39]">
                  Dirección
                </span>

                <span className="flex items-center gap-3 rounded-md border border-[#eadcc9] px-4 py-3 text-gray-600">
                  <MapPin size={18} />

                  <input
                    name="direccion"
                    className="w-full bg-transparent outline-none"
                    value={formPerfil.direccion}
                    onChange={cambiarDatoPerfil}
                  />
                </span>
              </label>

              <label className="block md:col-span-2">
                <span className="mb-2 block text-sm font-semibold text-[#243b39]">
                  Referencia
                </span>

                <span className="flex items-center gap-3 rounded-md border border-[#eadcc9] px-4 py-3 text-gray-600">
                  <MapPin size={18} />

                  <input
                    name="referencia"
                    className="w-full bg-transparent outline-none"
                    value={formPerfil.referencia}
                    onChange={cambiarDatoPerfil}
                    placeholder="Ejemplo: frente al parque, casa con reja negra"
                  />
                </span>
              </label>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={cargando}
                  className="inline-flex items-center gap-2 rounded-md bg-verde px-5 py-3 font-semibold text-white hover:bg-verdeOscuro disabled:opacity-70"
                >
                  <Save size={18} />
                  {cargando ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </form>
          </section>

          <aside className="rounded-lg bg-white px-5 py-8 text-center shadow-suave sm:px-7 sm:py-12">
            <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-crema text-verde">
              <ShieldCheck size={64} strokeWidth={1.4} />
            </div>

            <div className="mb-4 flex justify-center text-verde">
              <CircleCheck size={26} />
            </div>

            <h3 className="mb-3 font-bold">Tu información está segura</h3>

            <p className="text-sm leading-relaxed text-gray-600">
              Nos aseguramos de proteger tus datos personales y tu privacidad.
            </p>
          </aside>
        </section>
      </main>

      {modalClaveAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 py-4">
          <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-5 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={cerrarModalClave}
              className="absolute right-5 top-5 text-xl text-gray-500 hover:text-verde"
            >
              ×
            </button>

            <div className="mb-6 text-center">
              <h2 className="font-titulo text-2xl font-bold text-verde">
                Cambiar contraseña
              </h2>

              <div className="mx-auto mt-3 flex w-32 items-center justify-center gap-2 text-[#c99a3b]">
                <span className="h-px flex-1 bg-[#c99a3b]"></span>
                <span>∞</span>
                <span className="h-px flex-1 bg-[#c99a3b]"></span>
              </div>

              <p className="mt-4 text-sm text-gray-600">
                Actualiza tu contraseña para mantener tu cuenta segura.
              </p>
            </div>

            {error && (
              <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}

            <form onSubmit={cambiarContrasena} className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#243b39]">
                  Contraseña actual
                </span>

                <span className="flex items-center gap-3 rounded-md border border-[#eadcc9] px-4 py-3 text-gray-600">
                  <Lock size={18} />

                  <input
                    name="claveActual"
                    type={mostrarClaveActual ? "text" : "password"}
                    className="w-full bg-transparent outline-none"
                    placeholder="Ingresa tu contraseña actual"
                    value={formClave.claveActual}
                    onChange={cambiarDatoClave}
                  />

                  <button
                    type="button"
                    onClick={() => setMostrarClaveActual((valor) => !valor)}
                    className="text-gray-500 hover:text-verde"
                  >
                    {mostrarClaveActual ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </span>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#243b39]">
                  Nueva contraseña
                </span>

                <span className="flex items-center gap-3 rounded-md border border-[#eadcc9] px-4 py-3 text-gray-600">
                  <Lock size={18} />

                  <input
                    name="nuevaClave"
                    type={mostrarNuevaClave ? "text" : "password"}
                    className="w-full bg-transparent outline-none"
                    placeholder="Ingresa tu nueva contraseña"
                    value={formClave.nuevaClave}
                    onChange={cambiarDatoClave}
                  />

                  <button
                    type="button"
                    onClick={() => setMostrarNuevaClave((valor) => !valor)}
                    className="text-gray-500 hover:text-verde"
                  >
                    {mostrarNuevaClave ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </span>

                <p className="mt-2 text-xs text-gray-500">
                  Debe tener al menos 6 caracteres.
                </p>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#243b39]">
                  Confirmar nueva contraseña
                </span>

                <span className="flex items-center gap-3 rounded-md border border-[#eadcc9] px-4 py-3 text-gray-600">
                  <Lock size={18} />

                  <input
                    name="confirmarClave"
                    type={mostrarConfirmarClave ? "text" : "password"}
                    className="w-full bg-transparent outline-none"
                    placeholder="Confirma tu nueva contraseña"
                    value={formClave.confirmarClave}
                    onChange={cambiarDatoClave}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setMostrarConfirmarClave((valor) => !valor)
                    }
                    className="text-gray-500 hover:text-verde"
                  >
                    {mostrarConfirmarClave ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </span>
              </label>

              <div className="grid grid-cols-2 gap-4 pt-3">
                <button
                  type="button"
                  onClick={cerrarModalClave}
                  className="rounded-md border border-[#eadcc9] px-5 py-3 font-semibold text-verde hover:bg-crema"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={cargando}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-verde px-5 py-3 font-semibold text-white hover:bg-verdeOscuro disabled:opacity-70"
                >
                  <Lock size={18} />
                  {cargando ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Perfil;