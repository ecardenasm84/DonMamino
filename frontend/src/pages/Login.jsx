import { useState } from "react";
import { Eye, Heart, Leaf, Lock, Mail, UserPlus, UsersRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/layout/Header";
import loginImg from "../assets/images/01_pastel_floral_don_mamino.png";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();
  const [credencial, setCredencial] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [mostrarClave, setMostrarClave] = useState(false);

  const iniciarSesion = async (event) => {
    event.preventDefault();
    setError("");
    setCargando(true);

    try {
      const response = await api.post("/auth/login", {
        credencial: credencial.trim(),
        clave: clave.trim(),
      });

      const usuario = response.data.usuario;
      const destino = response.data.destino;

      localStorage.removeItem("cliente");
      localStorage.removeItem("trabajador");

      if (usuario.rol === "TRABAJADOR") {
        localStorage.setItem("trabajador", JSON.stringify(usuario));
        navigate(destino || "/admin");
        return;
      }

      localStorage.setItem("cliente", JSON.stringify(usuario));
      navigate(destino || "/perfil");
    } catch (err) {
      if (!err.response) {
        setError("No hay conexion con el backend. Verifica que npm run dev este ejecutandose en backend.");
        return;
      }

      setError(err.response.data?.error || err.response.data?.mensaje || "No se pudo iniciar sesion");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-cremaClaro text-verde">
      <Header />

      <main className="px-4 py-8 sm:px-5 sm:py-12 lg:py-14">
        <section className="auth-login-card mx-auto grid max-w-6xl overflow-hidden rounded-2xl bg-white shadow-[0_18px_45px_rgba(0,0,0,0.12)] sm:rounded-[28px]">
          <aside className="auth-side bg-verde">
            <img src={loginImg} alt="Pastel floral Don Mamino" className="h-[430px] w-full object-cover" />

            <div className="space-y-10 px-16 py-14 text-white">
              <div className="flex items-center gap-6">
                <Leaf className="text-dorado" size={38} strokeWidth={1.7} />
                <p className="text-lg leading-snug">Ingredientes frescos<br />y de la mejor calidad</p>
              </div>
              <div className="flex items-center gap-6">
                <Heart className="text-dorado" size={38} strokeWidth={1.7} />
                <p className="text-lg leading-snug">Hecho con amor,<br />para momentos inolvidables</p>
              </div>
              <div className="flex items-center gap-6">
                <UsersRound className="text-dorado" size={38} strokeWidth={1.7} />
                <p className="text-lg leading-snug">Miles de clientes<br />felices nos recomiendan</p>
              </div>
            </div>
          </aside>

          <section className="px-5 py-8 sm:px-10 sm:py-12 lg:px-20">
            <div className="mx-auto max-w-md">
              <div className="mb-8 text-center sm:mb-10">
                <h1 className="font-titulo text-4xl font-bold text-verde sm:text-5xl">Iniciar sesion</h1>
                <div className="mt-4 flex items-center justify-center gap-2 text-dorado">
                  <span className="h-px w-14 bg-dorado sm:w-20" />
                  <span className="text-xl">∞</span>
                  <span className="h-px w-14 bg-dorado sm:w-20" />
                </div>
                <p className="mt-4 text-gray-600">Ingresa tus credenciales para continuar</p>
              </div>

              <form className="space-y-5 sm:space-y-7" onSubmit={iniciarSesion}>
                <label className="block">
                  <span className="mb-3 block font-semibold text-[#243b39]">Usuario o correo electronico</span>
                  <span className="flex items-center gap-3 rounded-lg border border-[#dbc8aa] bg-white px-4 py-4 text-gray-500">
                    <Mail size={20} strokeWidth={1.8} />
                    <input
                      className="w-full bg-transparent outline-none"
                      type="text"
                      placeholder="Ingresa tu usuario o correo"
                      value={credencial}
                      onChange={(event) => setCredencial(event.target.value)}
                    />
                  </span>
                </label>

                <label className="block">
                  <span className="mb-3 block font-semibold text-[#243b39]">Contrasena</span>
                  <span className="flex items-center gap-3 rounded-lg border border-[#dbc8aa] bg-white px-4 py-4 text-gray-500">
                    <Lock size={20} strokeWidth={1.8} />
                    <input
                      className="w-full bg-transparent outline-none"
                      type={mostrarClave ? "text" : "password"}
                      placeholder="Ingresa tu contrasena"
                      value={clave}
                      onChange={(event) => setClave(event.target.value)}
                    />
                    <button
                      type="button"
                      aria-label={mostrarClave ? "Ocultar contrasena" : "Mostrar contrasena"}
                      onClick={() => setMostrarClave((mostrar) => !mostrar)}
                      className="text-gray-500 hover:text-verde"
                    >
                      <Eye size={19} strokeWidth={1.7} />
                    </button>
                  </span>
                </label>

                <div className="flex flex-col gap-3 text-sm min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
                  <label className="flex items-center gap-3 text-gray-700">
                    <input type="checkbox" defaultChecked className="h-4 w-4 accent-verde" />
                    Recordarme
                  </label>
                  <a className="font-semibold text-verde" href="#">Olvidaste tu contrasena?</a>
                </div>

                {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}

                <button type="submit" disabled={cargando} className="flex w-full items-center justify-center gap-3 rounded-lg bg-verde px-5 py-4 font-bold text-white shadow-suave transition hover:bg-verdeOscuro disabled:cursor-not-allowed disabled:opacity-70">
                  <UserPlus size={20} />
                  {cargando ? "Validando..." : "Iniciar sesion"}
                </button>
              </form>

              <div className="my-8 flex items-center gap-4 text-center text-sm text-gray-600 sm:my-10 sm:gap-5">
                <span className="h-px flex-1 bg-[#eadcc9]" />
                No tienes una cuenta?
                <span className="h-px flex-1 bg-[#eadcc9]" />
              </div>

              <Link to="/registro" className="flex w-full items-center justify-center gap-3 rounded-lg border border-verde px-5 py-4 font-bold text-verde transition hover:bg-crema">
                <UserPlus size={20} />
                Crear cuenta
              </Link>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}

export default Login;
