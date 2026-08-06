import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  CakeSlice,
  ChevronDown,
  Home,
  LogOut,
  Menu,
  ShoppingBag,
  ShoppingCart,
  UserRound,
  X,
} from "lucide-react";
import logo from "../../assets/images/logo-don-mamino.png";
import api from "../../services/api";

function Navbar() {
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [menuUsuarioAbierto, setMenuUsuarioAbierto] = useState(false);
  const [totalCarrito, setTotalCarrito] = useState(0);

  const location = useLocation();

  const cliente = JSON.parse(localStorage.getItem("cliente") || "null");
  const primerNombre = cliente?.nombreCompleto?.split(" ")[0];
  const idUsuario = cliente?.id || cliente?.idUsuario || cliente?.id_usuario;

  function estaActivo(ruta) {
    if (ruta === "/") return location.pathname === "/";
    return location.pathname.startsWith(ruta);
  }

  function cerrarMenus() {
    setMenuMovilAbierto(false);
    setMenuUsuarioAbierto(false);
  }

  async function cargarTotalCarrito() {
    try {
      if (!idUsuario) {
        setTotalCarrito(0);
        return;
      }

      const response = await api.get(`/carrito/${idUsuario}/total`);
      setTotalCarrito(response.data.total || 0);
    } catch (error) {
      setTotalCarrito(0);
    }
  }

  function cerrarSesion() {
    localStorage.removeItem("cliente");
    window.location.href = "/login";
  }

  useEffect(() => {
    cargarTotalCarrito();
    window.addEventListener("carrito-actualizado", cargarTotalCarrito);

    return () => {
      window.removeEventListener("carrito-actualizado", cargarTotalCarrito);
    };
  }, [idUsuario, location.pathname]);

  useEffect(() => {
    cerrarMenus();
  }, [location.pathname]);

  const items = [
    { label: "Inicio", icon: Home, path: "/" },
    { label: "Productos", icon: ShoppingBag, path: "/productos" },
    { label: "Personalizar tu pastel", icon: CakeSlice, path: "/personalizar" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#eadcc9] bg-cremaClaro/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex w-24 shrink-0 items-center sm:w-36 lg:w-56">
          <img
            src={logo}
            alt="Don Mamino"
            className="h-12 w-auto object-contain sm:h-14"
          />
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-semibold text-verde xl:gap-16 lg:flex">
          {items.map((item) => {
            const Icon = item.icon;
            const activo = estaActivo(item.path);

            return (
              <Link
                key={item.label}
                to={item.path}
                className="relative flex cursor-pointer items-center gap-2 pb-2"
              >
                <Icon size={22} strokeWidth={1.8} />
                <span>{item.label}</span>

                {activo && (
                  <span className="absolute left-0 -bottom-1 h-[3px] w-full rounded-full bg-verde" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 font-semibold text-verde sm:gap-5 lg:gap-8">
          {!cliente && (
            <Link
              to="/login"
              className="hidden cursor-pointer items-center gap-2 md:flex"
            >
              <UserRound size={23} />
              Usuario
            </Link>
          )}

          <Link
            to="/carrito"
            className={`relative flex cursor-pointer items-center gap-1 pb-2 text-sm sm:gap-2 sm:text-base ${
              estaActivo("/carrito") ? "text-verde" : ""
            }`}
          >
            <ShoppingCart size={28} />
            <span className="hidden sm:inline">Carrito</span>

            <span className="absolute -top-3 right-[-13px] flex h-5 w-5 items-center justify-center rounded-full bg-verde text-[11px] text-white sm:right-[-18px] sm:h-6 sm:w-6 sm:text-xs">
              {totalCarrito}
            </span>

            {estaActivo("/carrito") && (
              <span className="absolute left-0 -bottom-1 h-[3px] w-full rounded-full bg-verde" />
            )}
          </Link>

          {cliente && (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setMenuUsuarioAbierto((abierto) => !abierto)}
                className="flex items-center gap-3 font-semibold text-verde"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eadcc9] font-bold text-verde">
                  {primerNombre?.charAt(0)}
                </div>

                <span className="hidden lg:inline">Hola, {primerNombre}</span>

                <ChevronDown
                  size={18}
                  className={`transition ${menuUsuarioAbierto ? "rotate-180" : ""}`}
                />
              </button>

              {menuUsuarioAbierto && (
                <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-lg border border-[#eadcc9] bg-white py-2 shadow-suave">
                  <Link
                    to="/perfil"
                    onClick={cerrarMenus}
                    className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-crema"
                  >
                    <UserRound size={18} />
                    Mi perfil
                  </Link>

                  <Link
                    to="/mis-pedidos"
                    onClick={cerrarMenus}
                    className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-crema"
                  >
                    <ShoppingBag size={18} />
                    Mis pedidos
                  </Link>

                  <button
                    type="button"
                    onClick={cerrarSesion}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-crema"
                  >
                    <LogOut size={18} />
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuMovilAbierto((abierto) => !abierto)}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-[#eadcc9] text-verde lg:hidden"
            aria-label="Abrir menú"
          >
            {menuMovilAbierto ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {menuMovilAbierto && (
        <div className="border-t border-[#eadcc9] bg-cremaClaro px-4 py-4 shadow-suave lg:hidden">
          <nav className="mx-auto max-w-7xl space-y-2 text-sm font-semibold text-verde">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={cerrarMenus}
                  className={`flex items-center gap-3 rounded-md px-4 py-3 ${
                    estaActivo(item.path) ? "bg-[#f7ead7]" : "hover:bg-crema"
                  }`}
                >
                  <Icon size={20} />
                  {item.label}
                </Link>
              );
            })}

            <Link
              to="/carrito"
              onClick={cerrarMenus}
              className={`flex items-center gap-3 rounded-md px-4 py-3 ${
                estaActivo("/carrito") ? "bg-[#f7ead7]" : "hover:bg-crema"
              }`}
            >
              <ShoppingCart size={20} />
              Carrito ({totalCarrito})
            </Link>

            {cliente ? (
              <>
                <Link
                  to="/perfil"
                  onClick={cerrarMenus}
                  className={`flex items-center gap-3 rounded-md px-4 py-3 ${
                    estaActivo("/perfil") ? "bg-[#f7ead7]" : "hover:bg-crema"
                  }`}
                >
                  <UserRound size={20} />
                  Mi perfil
                </Link>

                <Link
                  to="/mis-pedidos"
                  onClick={cerrarMenus}
                  className={`flex items-center gap-3 rounded-md px-4 py-3 ${
                    estaActivo("/mis-pedidos") ? "bg-[#f7ead7]" : "hover:bg-crema"
                  }`}
                >
                  <ShoppingBag size={20} />
                  Mis pedidos
                </Link>

                <button
                  type="button"
                  onClick={cerrarSesion}
                  className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-left hover:bg-crema"
                >
                  <LogOut size={20} />
                  Cerrar sesión
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={cerrarMenus}
                className={`flex items-center gap-3 rounded-md px-4 py-3 ${
                  estaActivo("/login") ? "bg-[#f7ead7]" : "hover:bg-crema"
                }`}
              >
                <UserRound size={20} />
                Iniciar sesión
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
