import { useState } from "react";
import {
  CalendarDays,
  Eye,
  Lock,
  LogIn,
  Mail,
  Phone,
  Truck,
  User,
  UserPlus,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/layout/Header";
import registerImg from "../assets/images/02_pastel_cumpleanos_frutos_don_mamino.png";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombreCompleto: "",
    correo: "",
    telefono: "",
    usuario: "",
    clave: "",
    confirmarClave: "",
    aceptaTerminos: false,
  });

  const [mostrarClave, setMostrarClave] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  function cambiarCampo(campo, valor) {
    setForm((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  }

  async function crearCuenta(event) {
    event.preventDefault();

    setError("");
    setMensaje("");

    if (!form.nombreCompleto.trim()) {
      setError("Ingresa tu nombre completo");
      return;
    }

    if (!form.correo.trim()) {
      setError("Ingresa tu correo electrónico");
      return;
    }

    if (!form.usuario.trim()) {
      setError("Ingresa un nombre de usuario");
      return;
    }

    if (!form.clave.trim()) {
      setError("Ingresa una contraseña");
      return;
    }

    if (form.clave.length < 6) {
      setError("La contraseña debe tener mínimo 6 caracteres");
      return;
    }

    if (form.clave !== form.confirmarClave) {
      setError("Las contraseñas no coinciden");
      return;
    }

    if (!form.aceptaTerminos) {
      setError("Debes aceptar los términos y condiciones");
      return;
    }

    try {
      setCargando(true);

      const response = await api.post("/auth/registro", {
        nombreCompleto: form.nombreCompleto.trim(),
        correo: form.correo.trim(),
        telefono: form.telefono.trim(),
        usuario: form.usuario.trim(),
        clave: form.clave.trim(),
      });

      const usuario = response.data.usuario;

      localStorage.removeItem("trabajador");
      localStorage.setItem("cliente", JSON.stringify(usuario));

      setMensaje("Cuenta creada correctamente. Redirigiendo...");

      setTimeout(() => {
        navigate(response.data.destino || "/perfil");
      }, 600);
    } catch (err) {
      if (!err.response) {
        setError(
          "No hay conexión con el backend. Verifica que npm run dev esté ejecutándose en backend."
        );
        return;
      }

      setError(
        err.response.data?.mensaje ||
        err.response.data?.error ||
        "No se pudo crear la cuenta"
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen bg-cremaClaro text-verde">
      <Header />

      <main className="px-4 py-8 sm:px-5 sm:py-10">
        <section className="auth-register-card mx-auto grid max-w-6xl overflow-hidden rounded-2xl bg-white shadow-[0_18px_45px_rgba(0,0,0,0.12)] sm:rounded-[28px]">
          <aside className="auth-side bg-verde">
            <img
              src={registerImg}
              alt="Pastel para crear cuenta Don Mamino"
              className="h-[390px] w-full object-cover"
            />

            <div className="space-y-9 px-14 py-12 text-white">
              <div className="flex items-center gap-6">
                <UserPlus className="text-dorado" size={38} strokeWidth={1.7} />
                <p className="text-lg leading-snug">
                  Crea tu cuenta
                  <br />y vive la experiencia Don Mamino
                </p>
              </div>

              <div className="flex items-center gap-6">
                <CalendarDays
                  className="text-dorado"
                  size={38}
                  strokeWidth={1.7}
                />
                <p className="text-lg leading-snug">
                  Personaliza tu pastel
                  <br />a tu gusto
                </p>
              </div>

              <div className="flex items-center gap-6">
                <Truck className="text-dorado" size={38} strokeWidth={1.7} />
                <p className="text-lg leading-snug">
                  Seguimiento de pedidos
                  <br />
                  en tiempo real
                </p>
              </div>
            </div>
          </aside>

          <section className="px-5 py-8 sm:px-10 sm:py-10 lg:px-14">
            <div className="mx-auto max-w-2xl">
              <div className="mb-7 text-center">
                <h1 className="font-titulo text-3xl font-bold text-verde sm:text-4xl">
                  Crear cuenta
                </h1>

                <div className="mt-4 flex items-center justify-center gap-2 text-dorado">
                  <span className="h-px w-14 bg-dorado sm:w-24" />
                  <span className="text-xl">∞</span>
                  <span className="h-px w-14 bg-dorado sm:w-24" />
                </div>

                <p className="mt-4 text-gray-600">
                  Completa tus datos para crear tu cuenta
                </p>
              </div>

              <form className="space-y-4" onSubmit={crearCuenta}>
                <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block font-semibold text-[#243b39]">
                      Nombre completo
                    </span>

                    <span className="flex items-center gap-3 rounded-lg border border-[#dbc8aa] bg-white px-4 py-4 text-gray-500">
                      <User size={20} strokeWidth={1.8} />
                      <input
                        className="w-full bg-transparent outline-none"
                        type="text"
                        placeholder="Ingresa tu nombre"
                        value={form.nombreCompleto}
                        onChange={(event) =>
                          cambiarCampo("nombreCompleto", event.target.value)
                        }
                      />
                    </span>
                  </label>

                  <label className="block">
                    <span className="mb-2 block font-semibold text-[#243b39]">
                      Correo electrónico
                    </span>

                    <span className="flex items-center gap-3 rounded-lg border border-[#dbc8aa] bg-white px-4 py-4 text-gray-500">
                      <Mail size={20} strokeWidth={1.8} />
                      <input
                        className="w-full bg-transparent outline-none"
                        type="email"
                        placeholder="Ingresa tu correo"
                        value={form.correo}
                        onChange={(event) =>
                          cambiarCampo("correo", event.target.value)
                        }
                      />
                    </span>
                  </label>

                  <label className="block">
                    <span className="mb-2 block font-semibold text-[#243b39]">
                      Número de teléfono
                    </span>

                    <span className="flex items-center gap-3 rounded-lg border border-[#dbc8aa] bg-white px-4 py-4 text-gray-500">
                      <Phone size={20} strokeWidth={1.8} />
                      <input
                        className="w-full bg-transparent outline-none"
                        type="tel"
                        placeholder="Ingresa tu teléfono"
                        value={form.telefono}
                        onChange={(event) =>
                          cambiarCampo("telefono", event.target.value)
                        }
                      />
                    </span>
                  </label>

                  <label className="block">
                    <span className="mb-2 block font-semibold text-[#243b39]">
                      Usuario
                    </span>

                    <span className="flex items-center gap-3 rounded-lg border border-[#dbc8aa] bg-white px-4 py-4 text-gray-500">
                      <User size={20} strokeWidth={1.8} />
                      <input
                        className="w-full bg-transparent outline-none"
                        type="text"
                        placeholder="Elige un usuario"
                        value={form.usuario}
                        onChange={(event) =>
                          cambiarCampo("usuario", event.target.value)
                        }
                      />
                    </span>
                  </label>
                </div>

                <label className="block">
                  <span className="mb-2 block font-semibold text-[#243b39]">
                    Contraseña
                  </span>

                  <span className="flex items-center gap-3 rounded-lg border border-[#dbc8aa] bg-white px-4 py-4 text-gray-500">
                    <Lock size={20} strokeWidth={1.8} />
                    <input
                      className="w-full bg-transparent outline-none"
                      type={mostrarClave ? "text" : "password"}
                      placeholder="Crea tu contraseña"
                      value={form.clave}
                      onChange={(event) =>
                        cambiarCampo("clave", event.target.value)
                      }
                    />

                    <button
                      type="button"
                      aria-label={
                        mostrarClave ? "Ocultar contraseña" : "Mostrar contraseña"
                      }
                      onClick={() => setMostrarClave((mostrar) => !mostrar)}
                      className="text-gray-500 hover:text-verde"
                    >
                      <Eye size={19} strokeWidth={1.7} />
                    </button>
                  </span>
                </label>

                <label className="block">
                  <span className="mb-2 block font-semibold text-[#243b39]">
                    Confirmar contraseña
                  </span>

                  <span className="flex items-center gap-3 rounded-lg border border-[#dbc8aa] bg-white px-4 py-4 text-gray-500">
                    <Lock size={20} strokeWidth={1.8} />
                    <input
                      className="w-full bg-transparent outline-none"
                      type={mostrarConfirmacion ? "text" : "password"}
                      placeholder="Confirma tu contraseña"
                      value={form.confirmarClave}
                      onChange={(event) =>
                        cambiarCampo("confirmarClave", event.target.value)
                      }
                    />

                    <button
                      type="button"
                      aria-label={
                        mostrarConfirmacion
                          ? "Ocultar confirmación"
                          : "Mostrar confirmación"
                      }
                      onClick={() =>
                        setMostrarConfirmacion((mostrar) => !mostrar)
                      }
                      className="text-gray-500 hover:text-verde"
                    >
                      <Eye size={19} strokeWidth={1.7} />
                    </button>
                  </span>
                </label>

                <label className="flex items-start gap-3 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-verde"
                    checked={form.aceptaTerminos}
                    onChange={(event) =>
                      cambiarCampo("aceptaTerminos", event.target.checked)
                    }
                  />

                  <span>
                    Acepto los{" "}
                    <a href="#" className="font-semibold text-verde">
                      Términos y Condiciones
                    </a>{" "}
                    y la{" "}
                    <a href="#" className="font-semibold text-verde">
                      Política de Privacidad
                    </a>
                  </span>
                </label>

                {error && (
                  <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                    {error}
                  </p>
                )}

                {mensaje && (
                  <p className="rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                    {mensaje}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={cargando}
                  className="flex w-full items-center justify-center gap-3 rounded-lg bg-verde px-5 py-4 font-bold text-white shadow-suave transition hover:bg-verdeOscuro disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <UserPlus size={20} />
                  {cargando ? "Creando cuenta..." : "Crear cuenta"}
                </button>
              </form>

              <div className="my-6 flex items-center gap-4 text-center text-sm text-gray-600 sm:gap-5">
                <span className="h-px flex-1 bg-[#eadcc9]" />
                Ya tienes una cuenta?
                <span className="h-px flex-1 bg-[#eadcc9]" />
              </div>

              <Link
                to="/login"
                className="flex w-full items-center justify-center gap-3 rounded-lg border border-verde px-5 py-4 font-bold text-verde transition hover:bg-crema"
              >
                <LogIn size={20} />
                Iniciar sesión
              </Link>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}

export default Register;