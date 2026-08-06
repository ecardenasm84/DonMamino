import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  Building2,
  CalendarDays,
  ChartColumn,
  ChevronDown,
  ChefHat,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  DollarSign,
  Download,
  FileSpreadsheet,
  Eye,
  House,
  KeyRound,
  LogOut,
  Menu,
  Package,
  Pencil,
  Plus,
  Power,
  Save,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Trash2,
  Truck,
  UserRound,
  UsersRound,
  X,
  XCircle,
} from "lucide-react";
import { Navigate } from "react-router-dom";
import api from "../services/api";
import logo from "../assets/images/logo-don-mamino.png";

const iconosMenu = {
  Dashboard: House,
  Pedidos: ClipboardList,
  Productos: Package,
  Categorias: Tag,
  Clientes: UsersRound,
  Usuarios: UserRound,
  "Usuarios y roles": UserRound,
  Reportes: ChartColumn,
  Configuracion: Settings,
  Modulos: KeyRound,
  Sucursales: Building2,
  "Metodos de pago": CreditCard,
  "Perfiles y permisos": ShieldCheck,
  Inventario: Package,
};

const modulosConfiguracion = [
  "Usuarios y roles",
  "Perfiles y permisos",
  "Modulos",
  "Sucursales",
  "Metodos de pago",
];

const modulosGestionPrincipal = [
  "Pedidos",
  "Productos",
  "Categorias",
  "Clientes",
  "Inventario",
  "Reportes",
];

const modulosOcultosMenuPrincipal = ["Usuarios"];

const rutasApi = {
  usuario: "usuarios",
  trabajador: "trabajadores",
  perfil: "perfiles",
  modulo: "modulos",
  sucursal: "sucursales",
  metodoPago: "metodos-pago",
  cliente: "clientes",
  categoria: "categorias",
  producto: "productos",
};

const API_PUBLIC_URL = "http://localhost:3000";

const reportesExcelDisponibles = [
  {
    valor: "VENTAS_RANGO",
    titulo: "Ventas por rango de fechas",
    descripcion: "Muestra pedidos, clientes, sucursal, método de pago y total vendido.",
  },
  {
    valor: "VENTAS_DIARIAS",
    titulo: "Ventas diarias",
    descripcion: "Agrupa las ventas por día dentro del rango seleccionado.",
  },
  {
    valor: "PRODUCTOS_MAS_VENDIDOS",
    titulo: "Productos más vendidos",
    descripcion: "Lista los productos con mayor cantidad vendida e ingresos generados.",
  },
  {
    valor: "VENTAS_POR_SUCURSAL",
    titulo: "Ventas por sucursal",
    descripcion: "Compara pedidos y ventas entre las sucursales registradas.",
  },
  {
    valor: "VENTAS_POR_METODO_PAGO",
    titulo: "Ventas por método de pago",
    descripcion: "Resume pagos por efectivo, tarjeta, Yape, Plin u otros métodos registrados.",
  },
];

function obtenerUrlImagen(imagen) {
  if (!imagen) return "";

  const imagenLimpia = String(imagen).replaceAll("\\", "/").trim();

  if (imagenLimpia.startsWith("http://") || imagenLimpia.startsWith("https://")) {
    return imagenLimpia;
  }

  if (imagenLimpia.startsWith("/uploads")) {
    return `${API_PUBLIC_URL}${imagenLimpia}`;
  }

  if (imagenLimpia.startsWith("uploads")) {
    return `${API_PUBLIC_URL}/${imagenLimpia}`;
  }

  return imagenLimpia;
}

function cerrarSesion() {
  localStorage.removeItem("trabajador");
  window.location.href = "/login";
}

function normalizarModulo(modulo) {
  return typeof modulo === "string" ? { nombre: modulo } : modulo;
}

function normalizarFecha(fecha) {
  if (!fecha) return "";
  return String(fecha).slice(0, 10);
}

function textoEstado(estado) {
  return Number(estado) === 1 ? "Activo" : "Inactivo";
}

function EstadoBadge({ estado }) {
  const activo = Number(estado) === 1;

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold ${activo ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-700"
        }`}
    >
      {activo ? "Activo" : "Inactivo"}
    </span>
  );
}

function ModalBase({ titulo, subtitulo, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-7 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-titulo text-3xl font-bold text-verde">
              {titulo}
            </h2>
            {subtitulo && <p className="mt-1 text-sm text-gray-600">{subtitulo}</p>}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 hover:bg-crema hover:text-verde"
          >
            <X size={22} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function Campo({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-[#243b39]">
        {label}
      </span>
      {children}
    </label>
  );
}

function Input({ value, onChange, type = "text", placeholder = "" }) {
  return (
    <input
      type={type}
      value={value || ""}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full rounded-md border border-[#eadcc9] px-4 py-3 outline-none focus:border-verde"
    />
  );
}

function Select({ value, onChange, children }) {
  return (
    <select
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-md border border-[#eadcc9] bg-white px-4 py-3 outline-none focus:border-verde"
    >
      {children}
    </select>
  );
}

function TablaGestion({
  titulo,
  descripcion,
  botonTexto,
  onNuevo,
  columnas,
  filas,
  renderFila,
}) {
  return (
    <article className="rounded-xl bg-white p-5 shadow-suave">
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-titulo text-2xl font-bold text-verde">{titulo}</h2>
          <p className="text-sm text-gray-600">{descripcion}</p>
        </div>

        {onNuevo && (
          <button
            type="button"
            onClick={onNuevo}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-verde px-4 py-3 text-sm font-bold text-white hover:bg-verdeOscuro"
          >
            <Plus size={18} />
            {botonTexto}
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#eadcc9] bg-cremaClaro text-gray-600">
              {columnas.map((columna) => (
                <th key={columna} className="px-3 py-3 font-bold">
                  {columna}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {filas.length > 0 ? (
              filas.map(renderFila)
            ) : (
              <tr>
                <td
                  colSpan={columnas.length}
                  className="px-3 py-8 text-center text-gray-500"
                >
                  Sin registros para mostrar
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </article>
  );
}

function AdminDashboard() {
  const trabajadorGuardado = localStorage.getItem("trabajador");

  const [moduloActivo, setModuloActivo] = useState("Dashboard");
  const [configuracionAbierta, setConfiguracionAbierta] = useState(true);
  const [configuracion, setConfiguracion] = useState(null);
  const [cargandoConfig, setCargandoConfig] = useState(false);
  const [errorConfig, setErrorConfig] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [busqueda, setBusqueda] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [guardando, setGuardando] = useState(false);

  const [modalPermisos, setModalPermisos] = useState(null);
  const [permisosForm, setPermisosForm] = useState([]);

  const [pedidosAdmin, setPedidosAdmin] = useState([]);
  const [resumenPedidos, setResumenPedidos] = useState({
    todos: 0,
    confirmado: 0,
    enPreparacion: 0,
    enCamino: 0,
    entregado: 0,
    cancelado: 0,
  });
  const [cargandoPedidos, setCargandoPedidos] = useState(false);
  const [errorPedidos, setErrorPedidos] = useState("");
  const [filtroEstadoPedidos, setFiltroEstadoPedidos] = useState("TODOS");
  const [busquedaPedidos, setBusquedaPedidos] = useState("");
  const [pedidoDetalleAdmin, setPedidoDetalleAdmin] = useState(null);

  const [inventarioData, setInventarioData] = useState(null);
  const [movimientosInventario, setMovimientosInventario] = useState([]);
  const [cargandoInventario, setCargandoInventario] = useState(false);
  const [errorInventario, setErrorInventario] = useState("");
  const [busquedaInventario, setBusquedaInventario] = useState("");
  const [sucursalInventario, setSucursalInventario] = useState("TODOS");
  const [tipoMovimientoFiltro, setTipoMovimientoFiltro] = useState("TODOS");
  const [tabInventario, setTabInventario] = useState("stock");

  const [modalMovimiento, setModalMovimiento] = useState(null);
  const [formMovimiento, setFormMovimiento] = useState({
    tipoMovimiento: "ENTRADA",
    cantidad: "",
    stockNuevo: "",
    motivo: "",
    referencia: "",
    observacion: "",
  });
  const [guardandoMovimiento, setGuardandoMovimiento] = useState(false);

  const trabajador = useMemo(() => {
    if (!trabajadorGuardado) return null;

    try {
      return JSON.parse(trabajadorGuardado);
    } catch {
      return null;
    }
  }, [trabajadorGuardado]);



  const [dashboardData, setDashboardData] = useState(null);
  const [cargandoDashboard, setCargandoDashboard] = useState(false);
  const [errorDashboard, setErrorDashboard] = useState("");
  const [sucursalDashboard, setSucursalDashboard] = useState("TODOS");

  const [rangoDashboard, setRangoDashboard] = useState(() => {
    const hoy = new Date();
    const inicio = new Date();
    inicio.setDate(hoy.getDate() - 7);

    function formatoFecha(fecha) {
      const year = fecha.getFullYear();
      const month = String(fecha.getMonth() + 1).padStart(2, "0");
      const day = String(fecha.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }

    return {
      fechaInicio: formatoFecha(inicio),
      fechaFin: formatoFecha(hoy),
    };
  });

  const [filtrosReporteExcel, setFiltrosReporteExcel] = useState(() => ({
    tipoReporte: "VENTAS_RANGO",
    fechaInicio: rangoDashboard.fechaInicio,
    fechaFin: rangoDashboard.fechaFin,
    idSucursal: "TODOS",
  }));
  const [cargandoReporteExcel, setCargandoReporteExcel] = useState(false);
  const [errorReporteExcel, setErrorReporteExcel] = useState("");



  const perfil = trabajador?.perfil || "TRABAJADOR";
  const perfilTexto = perfil.charAt(0) + perfil.slice(1).toLowerCase();
  const nombreTrabajador =
    trabajador?.nombreCompleto || trabajador?.usuario || "Trabajador";
  const correoTrabajador = trabajador?.correo || "";
  const inicialTrabajador = nombreTrabajador.charAt(0).toUpperCase();

  const opcionesMenu = useMemo(() => {
    const permisos = trabajador?.permisos?.length
      ? trabajador.permisos.map(normalizarModulo)
      : [
          { nombre: "Dashboard" },
          { nombre: "Reportes" },
          { nombre: "Configuracion" },
        ];

    const tieneDashboard = permisos.some((modulo) => modulo.nombre === "Dashboard");

    return tieneDashboard ? permisos : [{ nombre: "Dashboard" }, ...permisos];
  }, [trabajador]);

  const submodulosConfiguracion = useMemo(() => {
    const tieneConfiguracion = opcionesMenu.some(
      (modulo) => modulo.nombre === "Configuracion"
    );

    return modulosConfiguracion
      .filter(
        (nombre) =>
          tieneConfiguracion ||
          opcionesMenu.some((modulo) => modulo.nombre === nombre)
      )
      .map(
        (nombre) =>
          opcionesMenu.find((modulo) => modulo.nombre === nombre) || { nombre }
      );
  }, [opcionesMenu]);

  const opcionesMenuPrincipal = useMemo(() => {
    const opcionesSinConfig = opcionesMenu.filter(
      (modulo) =>
        !modulosConfiguracion.includes(modulo.nombre) &&
        !modulosOcultosMenuPrincipal.includes(modulo.nombre)
    );

    const tieneConfiguracion = opcionesSinConfig.some(
      (modulo) => modulo.nombre === "Configuracion"
    );

    if (tieneConfiguracion || submodulosConfiguracion.length === 0) {
      return opcionesSinConfig;
    }

    return [
      ...opcionesSinConfig,
      {
        nombre: "Configuracion",
        descripcion: "Mantenimientos del sistema",
        ruta: "/admin/configuracion",
        icono: "settings",
      },
    ];
  }, [opcionesMenu, submodulosConfiguracion]);

  const moduloConfigActivo =
    moduloActivo === "Configuracion" || modulosConfiguracion.includes(moduloActivo);

  const moduloGestionActivo =
    moduloConfigActivo || modulosGestionPrincipal.includes(moduloActivo);

  useEffect(() => {
    if (!moduloGestionActivo) return;
    cargarConfiguracion();
  }, [moduloGestionActivo, moduloActivo]);

  useEffect(() => {
    if (moduloActivo !== "Pedidos") return;
    cargarPedidosAdmin();
  }, [moduloActivo, filtroEstadoPedidos]);

  useEffect(() => {
    if (moduloActivo !== "Dashboard") return;
    cargarDashboard();
  }, [
    moduloActivo,
    rangoDashboard.fechaInicio,
    rangoDashboard.fechaFin,
    sucursalDashboard,
  ]);

  useEffect(() => {
    if (moduloActivo !== "Inventario") return;

    cargarInventarioAdmin();
    cargarMovimientosInventario();
  }, [moduloActivo, sucursalInventario, tipoMovimientoFiltro]);

  if (!trabajador) {
    return <Navigate to="/login" replace />;
  }

  async function cargarConfiguracion() {
    try {
      setCargandoConfig(true);
      setErrorConfig("");

      const response = await api.get("/admin/configuracion");
      setConfiguracion(response.data);
    } catch (error) {
      setErrorConfig(
        error.response?.data?.mensaje ||
        "No se pudo cargar la configuración desde la base de datos."
      );
    } finally {
      setCargandoConfig(false);
    }
  }



  async function cargarDashboard() {
    try {
      setCargandoDashboard(true);
      setErrorDashboard("");

      const perfilActual = String(trabajador?.perfil || "").trim().toUpperCase();
      const esAdminDashboard =
        perfilActual === "ADMINISTRADOR" || perfilActual.includes("ADMIN");

      const response = await api.get("/admin/dashboard", {
        params: {
          perfil: trabajador?.perfil,
          idSucursal: trabajador?.idSucursal,
          idSucursalSeleccionada: esAdminDashboard ? sucursalDashboard : trabajador?.idSucursal,
          fechaInicio: rangoDashboard.fechaInicio,
          fechaFin: rangoDashboard.fechaFin,
        },
      });

      setDashboardData(response.data);
    } catch (error) {
      setErrorDashboard(
        error.response?.data?.mensaje ||
        error.response?.data?.error ||
        "No se pudo cargar el dashboard"
      );
    } finally {
      setCargandoDashboard(false);
    }
  }


  function actualizarFiltroReporteExcel(campo, valor) {
    setFiltrosReporteExcel((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  }

  async function descargarReporteExcel() {
    try {
      setErrorReporteExcel("");

      if (!filtrosReporteExcel.fechaInicio || !filtrosReporteExcel.fechaFin) {
        setErrorReporteExcel("Seleccione fecha de inicio y fecha de fin");
        return;
      }

      if (filtrosReporteExcel.fechaInicio > filtrosReporteExcel.fechaFin) {
        setErrorReporteExcel("La fecha de inicio no puede ser mayor que la fecha de fin");
        return;
      }

      setCargandoReporteExcel(true);

      const perfilActual = String(trabajador?.perfil || "").trim().toUpperCase();
      const esAdminReporte =
        perfilActual === "ADMINISTRADOR" || perfilActual.includes("ADMIN");

      const response = await api.get("/admin/reportes/excel", {
        params: {
          perfil: trabajador?.perfil,
          idSucursal: trabajador?.idSucursal,
          idSucursalSeleccionada: esAdminReporte
            ? filtrosReporteExcel.idSucursal
            : trabajador?.idSucursal,
          fechaInicio: filtrosReporteExcel.fechaInicio,
          fechaFin: filtrosReporteExcel.fechaFin,
          tipoReporte: filtrosReporteExcel.tipoReporte,
        },
        responseType: "blob",
      });

      const blob = new Blob([response.data], {
        type:
          response.headers?.["content-type"] ||
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `reporte_don_mamino_${filtrosReporteExcel.tipoReporte.toLowerCase()}_${filtrosReporteExcel.fechaInicio}_al_${filtrosReporteExcel.fechaFin}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setErrorReporteExcel(
        error.response?.data?.mensaje ||
          error.response?.data?.error ||
          "No se pudo descargar el reporte en Excel"
      );
    } finally {
      setCargandoReporteExcel(false);
    }
  }

  function esAdministradorActual() {
    const perfilActual = String(trabajador?.perfil || "").trim().toUpperCase();
    return perfilActual === "ADMINISTRADOR" || perfilActual.includes("ADMIN");
  }

  function obtenerPermisoModulo(nombreModulo) {
    const permisos = trabajador?.permisos || [];

    return permisos.find(
      (permiso) =>
        String(permiso.nombre || "").trim().toUpperCase() ===
        String(nombreModulo || "").trim().toUpperCase()
    );
  }

  function puedeEditarPedidos() {
    if (esAdministradorActual()) return true;

    const permiso = obtenerPermisoModulo("Pedidos");
    return Boolean(permiso?.puedeEditar);
  }

  function formatearPrecio(valor) {
    return `S/ ${Number(valor || 0).toFixed(2)}`;
  }

  function formatearFecha(valor) {
    if (!valor) return "-";

    return new Date(valor).toLocaleString("es-PE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function textoEstadoPedido(estado) {
    const mapa = {
      CONFIRMADO: "Confirmado",
      EN_PREPARACION: "En preparación",
      EN_CAMINO: "En camino",
      ENTREGADO: "Entregado",
      CANCELADO: "Cancelado",
    };

    return mapa[estado] || estado || "-";
  }

  function claseEstadoPedido(estado) {
    const mapa = {
      CONFIRMADO: "bg-green-100 text-green-700",
      EN_PREPARACION: "bg-orange-100 text-orange-700",
      EN_CAMINO: "bg-blue-100 text-blue-700",
      ENTREGADO: "bg-emerald-100 text-emerald-700",
      CANCELADO: "bg-red-100 text-red-700",
    };

    return mapa[estado] || "bg-gray-100 text-gray-700";
  }

  async function cargarPedidosAdmin() {
    try {
      setCargandoPedidos(true);
      setErrorPedidos("");

      const response = await api.get("/admin/pedidos", {
        params: {
          perfil: trabajador?.perfil,
          idSucursal: trabajador?.idSucursal,
          estado: filtroEstadoPedidos,
          buscar: busquedaPedidos,
        },
      });

      setPedidosAdmin(response.data.pedidos || []);
      setResumenPedidos(response.data.resumen || {});
    } catch (error) {
      setErrorPedidos(
        error.response?.data?.mensaje ||
        error.response?.data?.error ||
        "No se pudieron cargar los pedidos"
      );
    } finally {
      setCargandoPedidos(false);
    }
  }

  async function verDetallePedidoAdmin(idPedido) {
    try {
      setErrorPedidos("");

      const response = await api.get(`/admin/pedidos/${idPedido}`, {
        params: {
          perfil: trabajador?.perfil,
          idSucursal: trabajador?.idSucursal,
        },
      });

      setPedidoDetalleAdmin(response.data);
    } catch (error) {
      setErrorPedidos(
        error.response?.data?.mensaje ||
        error.response?.data?.error ||
        "No se pudo cargar el detalle del pedido"
      );
    }
  }

  async function cambiarEstadoPedidoAdmin(idPedido, nuevoEstado) {
    try {
      setErrorPedidos("");

      await api.patch(`/admin/pedidos/${idPedido}/estado`, {
        estado: nuevoEstado,
        perfil: trabajador?.perfil,
        idSucursal: trabajador?.idSucursal,
        descripcion: `Estado actualizado por ${trabajador?.nombreCompleto || "trabajador"}`,
      });

      await cargarPedidosAdmin();

      if (pedidoDetalleAdmin?.idPedido === idPedido) {
        await verDetallePedidoAdmin(idPedido);
      }
    } catch (error) {
      setErrorPedidos(
        error.response?.data?.mensaje ||
        error.response?.data?.error ||
        "No se pudo cambiar el estado del pedido"
      );
    }
  }

  function puedeMoverInventario() {
    if (esAdministradorActual()) return true;

    const permiso = obtenerPermisoModulo("Inventario");

    return Boolean(permiso?.puedeCrear || permiso?.puedeEditar);
  }

  async function cargarInventarioAdmin() {
    try {
      setCargandoInventario(true);
      setErrorInventario("");

      const response = await api.get("/admin/inventario", {
        params: {
          perfil: trabajador?.perfil,
          idSucursal: trabajador?.idSucursal,
          idSucursalSeleccionada: esAdministradorActual()
            ? sucursalInventario
            : trabajador?.idSucursal,
          buscar: busquedaInventario,
        },
      });

      setInventarioData(response.data);
    } catch (error) {
      setErrorInventario(
        error.response?.data?.mensaje ||
        error.response?.data?.error ||
        "No se pudo cargar el inventario"
      );
    } finally {
      setCargandoInventario(false);
    }
  }

  async function cargarMovimientosInventario() {
    try {
      setErrorInventario("");

      const response = await api.get("/admin/inventario/movimientos", {
        params: {
          perfil: trabajador?.perfil,
          idSucursal: trabajador?.idSucursal,
          idSucursalSeleccionada: esAdministradorActual()
            ? sucursalInventario
            : trabajador?.idSucursal,
          tipoMovimiento: tipoMovimientoFiltro,
          buscar: busquedaInventario,
        },
      });

      setMovimientosInventario(response.data || []);
    } catch (error) {
      setErrorInventario(
        error.response?.data?.mensaje ||
        error.response?.data?.error ||
        "No se pudieron cargar los movimientos"
      );
    }
  }

  function abrirModalMovimiento(item, tipoMovimiento) {
    setModalMovimiento(item);

    setFormMovimiento({
      tipoMovimiento,
      cantidad: "",
      stockNuevo: tipoMovimiento === "AJUSTE" ? item.stock : "",
      motivo:
        tipoMovimiento === "ENTRADA"
          ? "Ingreso manual"
          : tipoMovimiento === "SALIDA"
            ? "Salida manual"
            : "Ajuste de stock",
      referencia: "",
      observacion: "",
    });
  }

  function cerrarModalMovimiento() {
    setModalMovimiento(null);
  }

  function actualizarMovimiento(campo, valor) {
    setFormMovimiento((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  }

  async function guardarMovimientoInventario(event) {
    event.preventDefault();

    if (!modalMovimiento) return;

    try {
      setGuardandoMovimiento(true);
      setErrorInventario("");

      await api.post("/admin/inventario/movimientos", {
        idProductoSucursal: modalMovimiento.idProductoSucursal,
        idTrabajador: trabajador?.idTrabajador,
        perfil: trabajador?.perfil,
        idSucursal: trabajador?.idSucursal,
        tipoMovimiento: formMovimiento.tipoMovimiento,
        cantidad: formMovimiento.cantidad,
        stockNuevo: formMovimiento.stockNuevo,
        motivo: formMovimiento.motivo,
        referencia: formMovimiento.referencia,
        observacion: formMovimiento.observacion,
      });

      setMensaje("Movimiento de inventario registrado correctamente.");
      cerrarModalMovimiento();

      await cargarInventarioAdmin();
      await cargarMovimientosInventario();
    } catch (error) {
      setErrorInventario(
        error.response?.data?.mensaje ||
        error.response?.data?.error ||
        "No se pudo registrar el movimiento"
      );
    } finally {
      setGuardandoMovimiento(false);
    }
  }

  function actualizarForm(campo, valor) {
    setForm((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  }

  function cambiarRolUsuario(idRol) {
    const rolSeleccionado = (configuracion?.roles || []).find(
      (rol) => Number(rol.id) === Number(idRol)
    );

    const nombreRol = rolSeleccionado?.nombre?.trim().toUpperCase() || "";
    const esTrabajador = nombreRol === "TRABAJADOR";

    setForm((actual) => ({
      ...actual,
      idRol,
      idPerfil: esTrabajador
        ? actual.idPerfil || configuracion?.perfiles?.[0]?.id || ""
        : "",
      idSucursal: esTrabajador
        ? actual.idSucursal || configuracion?.sucursales?.[0]?.id || ""
        : "",
      cargo: esTrabajador ? actual.cargo || "" : "",
      fechaIngreso: esTrabajador
        ? actual.fechaIngreso || new Date().toISOString().slice(0, 10)
        : "",
    }));
  }

  function formularioInicial(tipo, item = null) {
    if (tipo === "usuario") {
      return {
        idRol: item?.idRol || configuracion?.roles?.[0]?.id || "",
        nombreCompleto: item?.nombreCompleto || "",
        usuario: item?.usuario || "",
        correo: item?.correo || "",
        telefono: item?.telefono || "",
        clave: "",
        estado: item?.estado ?? 1,

        idPerfil: item?.idPerfil || configuracion?.perfiles?.[0]?.id || "",
        idSucursal: item?.idSucursal || configuracion?.sucursales?.[0]?.id || "",
        cargo: item?.cargo || "",
        fechaIngreso: normalizarFecha(item?.fechaIngreso),
      };
    }

    if (tipo === "trabajador") {
      return {
        nombreCompleto: item?.nombreCompleto || "",
        usuario: item?.usuario || "",
        correo: item?.correo || "",
        telefono: item?.telefono || "",
        clave: "",
        idPerfil: item?.idPerfil || configuracion?.perfiles?.[0]?.id || "",
        idSucursal: item?.idSucursal || configuracion?.sucursales?.[0]?.id || "",
        cargo: item?.cargo || "",
        fechaIngreso: normalizarFecha(item?.fechaIngreso),
        estado: item?.estado ?? 1,
      };
    }

    if (tipo === "perfil") {
      return {
        nombre: item?.nombre || "",
        descripcion: item?.descripcion || "",
        estado: item?.estado ?? 1,
      };
    }

    if (tipo === "modulo") {
      return {
        nombre: item?.nombre || "",
        descripcion: item?.descripcion || "",
        ruta: item?.ruta || "",
        icono: item?.icono || "",
        estado: item?.estado ?? 1,
      };
    }

    if (tipo === "sucursal") {
      return {
        nombre: item?.nombre || "",
        direccion: item?.direccion || "",
        distrito: item?.distrito || "",
        telefono: item?.telefono || "",
        estado: item?.estado ?? 1,
      };
    }

    if (tipo === "metodoPago") {
      return {
        nombre: item?.nombre || "",
        descripcion: item?.descripcion || "",
        estado: item?.estado ?? 1,
      };
    }

    if (tipo === "cliente") {
      return {
        nombreCompleto: item?.nombreCompleto || "",
        usuario: item?.usuario || "",
        correo: item?.correo || "",
        telefono: item?.telefono || "",
        clave: "",
        fechaNacimiento: normalizarFecha(item?.fechaNacimiento),
        direccion: item?.direccion || "",
        referencia: item?.referencia || "",
        estado: item?.estado ?? 1,
      };
    }

    if (tipo === "categoria") {
      return {
        nombre: item?.nombre || "",
        descripcion: item?.descripcion || "",
        estado: item?.estado ?? 1,
      };
    }

    if (tipo === "producto") {
      const stockActual = configuracion?.productoSucursales || [];

      return {
        idCategoria: item?.idCategoria || configuracion?.categorias?.[0]?.id || "",
        nombre: item?.nombre || "",
        descripcion: item?.descripcion || "",
        precio: item?.precio || "",
        precioOferta: item?.precioOferta || "",
        sku: item?.sku || "",
        imagen: item?.imagen || "",
        imagenArchivo: null,
        destacado: item?.destacado || 0,
        estado: item?.estado || "ACTIVO",
        stockPorSucursal: (configuracion?.sucursales || []).map((sucursal) => {
          const stock = stockActual.find(
            (registro) =>
              Number(registro.idProducto) === Number(item?.id) &&
              Number(registro.idSucursal) === Number(sucursal.id)
          );

          return {
            idSucursal: sucursal.id,
            sucursal: sucursal.nombre,
            stock: stock?.stock || 0,
            stockMinimo: stock?.stockMinimo || 5,
            estado: stock?.estado || "DISPONIBLE",
          };
        }),
      };
    }


    return {};
  }

  function abrirModal(tipo, modo, item = null) {
    setMensaje("");
    setErrorConfig("");
    setForm(formularioInicial(tipo, item));
    setModal({ tipo, modo, item });
  }

  function cerrarModal() {
    setModal(null);
    setForm({});
  }

  async function guardarModal(event) {
    event.preventDefault();

    try {
      setGuardando(true);
      setErrorConfig("");
      setMensaje("");

      const ruta = rutasApi[modal.tipo];

      if (modal.tipo === "producto") {
        const formData = new FormData();

        formData.append("idCategoria", form.idCategoria);
        formData.append("nombre", form.nombre);
        formData.append("descripcion", form.descripcion || "");
        formData.append("precio", form.precio || 0);
        formData.append("precioOferta", form.precioOferta || "");
        formData.append("sku", form.sku || "");
        formData.append("imagen", form.imagen || "");
        formData.append("destacado", form.destacado || 0);
        formData.append("estado", form.estado || "ACTIVO");
        formData.append(
          "stockPorSucursal",
          JSON.stringify(form.stockPorSucursal || [])
        );

        if (form.imagenArchivo) {
          formData.append("imagenArchivo", form.imagenArchivo);
        }

        if (modal.modo === "crear") {
          await api.post(`/admin/${ruta}`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });

          setMensaje("Producto creado correctamente.");
        } else {
          await api.put(`/admin/${ruta}/${modal.item.id}`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });

          setMensaje("Producto actualizado correctamente.");
        }
      } else {
        if (modal.modo === "crear") {
          await api.post(`/admin/${ruta}`, form);
          setMensaje("Registro creado correctamente.");
        } else {
          await api.put(`/admin/${ruta}/${modal.item.id}`, form);
          setMensaje("Registro actualizado correctamente.");
        }
      }

      cerrarModal();
      await cargarConfiguracion();
    } catch (error) {
      setErrorConfig(
        error.response?.data?.mensaje ||
        error.response?.data?.error ||
        "No se pudo guardar el registro."
      );
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(tipo, item) {
    try {
      setMensaje("");
      setErrorConfig("");

      const ruta = rutasApi[tipo];

      let nuevoEstado;

      if (tipo === "producto") {
        nuevoEstado = item.estado === "ACTIVO" ? "INACTIVO" : "ACTIVO";
      } else {
        nuevoEstado = Number(item.estado) === 1 ? 0 : 1;
      }

      await api.patch(`/admin/${ruta}/${item.id}/estado`, {
        estado: nuevoEstado,
      });

      setMensaje(
        nuevoEstado === 1 || nuevoEstado === "ACTIVO"
          ? "Registro activado correctamente."
          : "Registro desactivado correctamente."
      );

      await cargarConfiguracion();
    } catch (error) {
      setErrorConfig(
        error.response?.data?.mensaje ||
        error.response?.data?.error ||
        "No se pudo cambiar el estado."
      );
    }
  }

  async function eliminarRegistro(tipo, item) {
    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar/desactivar "${item.nombre || item.nombreCompleto}"?`
    );

    if (!confirmar) return;

    try {
      setMensaje("");
      setErrorConfig("");

      const ruta = rutasApi[tipo];

      await api.delete(`/admin/${ruta}/${item.id}`);

      setMensaje("Registro eliminado correctamente.");
      await cargarConfiguracion();
    } catch (error) {
      setErrorConfig(
        error.response?.data?.mensaje ||
        error.response?.data?.error ||
        "No se pudo eliminar el registro."
      );
    }
  }

  function abrirPermisos(perfilItem) {
    const permisosActuales = configuracion?.permisos || [];
    const modulos = configuracion?.modulos || [];

    const permisos = modulos.map((modulo) => {
      const permiso = permisosActuales.find(
        (item) =>
          Number(item.idPerfil) === Number(perfilItem.id) &&
          Number(item.idModulo) === Number(modulo.id)
      );

      return {
        idModulo: modulo.id,
        modulo: modulo.nombre,
        puedeVer: Boolean(permiso?.puedeVer),
        puedeCrear: Boolean(permiso?.puedeCrear),
        puedeEditar: Boolean(permiso?.puedeEditar),
        puedeEliminar: Boolean(permiso?.puedeEliminar),
      };
    });

    setModalPermisos(perfilItem);
    setPermisosForm(permisos);
  }

  function cambiarPermiso(index, campo) {
    setPermisosForm((actual) =>
      actual.map((permiso, i) =>
        i === index
          ? {
            ...permiso,
            [campo]: !permiso[campo],
          }
          : permiso
      )
    );
  }

  async function guardarPermisos(event) {
    event.preventDefault();

    try {
      setGuardando(true);
      setErrorConfig("");
      setMensaje("");

      await api.put(`/admin/perfiles/${modalPermisos.id}/permisos`, {
        permisos: permisosForm,
      });

      setMensaje("Permisos actualizados correctamente.");
      setModalPermisos(null);
      setPermisosForm([]);

      await cargarConfiguracion();
    } catch (error) {
      setErrorConfig(
        error.response?.data?.mensaje ||
        error.response?.data?.error ||
        "No se pudieron guardar los permisos."
      );
    } finally {
      setGuardando(false);
    }
  }

  function filtrarRegistros(registros) {
    const texto = busqueda.trim().toLowerCase();

    if (!texto) return registros || [];

    return (registros || []).filter((item) =>
      Object.values(item).some((valor) =>
        String(valor || "").toLowerCase().includes(texto)
      )
    );
  }

  function BotonesAccion({ tipo, item, permisos = false }) {
    const activo =
      tipo === "producto"
        ? item.estado === "ACTIVO"
        : Number(item.estado) === 1;

    return (
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => abrirModal(tipo, "editar", item)}
          className="inline-flex items-center gap-1 rounded-md border border-[#eadcc9] px-3 py-2 text-xs font-bold text-verde hover:bg-crema"
        >
          <Pencil size={14} />
          Editar
        </button>

        {permisos && (
          <button
            type="button"
            onClick={() => abrirPermisos(item)}
            className="inline-flex items-center gap-1 rounded-md border border-verde px-3 py-2 text-xs font-bold text-verde hover:bg-crema"
          >
            <ShieldCheck size={14} />
            Permisos
          </button>
        )}

        <button
          type="button"
          onClick={() => cambiarEstado(tipo, item)}
          className={`inline-flex items-center gap-1 rounded-md px-3 py-2 text-xs font-bold ${activo
            ? "bg-orange-100 text-orange-700"
            : "bg-green-100 text-green-700"
            }`}
        >
          <Power size={14} />
          {activo ? "Desactivar" : "Activar"}
        </button>

        <button
          type="button"
          onClick={() => eliminarRegistro(tipo, item)}
          className="inline-flex items-center gap-1 rounded-md bg-red-100 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-200"
        >
          <Trash2 size={14} />
          Eliminar
        </button>
      </div>
    );
  }


  function renderDashboard() {
    const indicadores = dashboardData?.indicadores || {
      ventasTotales: 0,
      pedidos: 0,
      clientesNuevos: 0,
      productosVendidos: 0,
    };

    const ventasPorDia = dashboardData?.ventasPorDia || [];
    const ventasPorCategoria = dashboardData?.ventasPorCategoria || [];
    const pedidosRecientes = dashboardData?.pedidosRecientes || [];
    
    const productosMasVendidos = dashboardData?.productosMasVendidos || [];
    const alertasDashboard = dashboardData?.alertas || {
      sinStock: [],
      bajoStock: [],
      totales: {
        sinStock: 0,
        bajoStock: 0,
      },
    };


    const totalCategorias = ventasPorCategoria.reduce(
      (sum, item) => sum + Number(item.total || 0),
      0
    );

    const esAdmin = String(trabajador?.perfil || "")
      .trim()
      .toUpperCase()
      .includes("ADMIN");


    const sucursalesDashboard = (
      dashboardData?.sucursales?.length
        ? dashboardData.sucursales
        : configuracion?.sucursales || []
    ).map((sucursal) => ({
      idSucursal: sucursal.idSucursal || sucursal.id,
      nombre: sucursal.nombre,
    }));

    const sucursalSeleccionada = sucursalesDashboard.find(
      (sucursal) => Number(sucursal.idSucursal) === Number(sucursalDashboard)
    );

    const tarjetas = [
      {
        titulo: "Ventas totales",
        valor: formatearPrecio(indicadores.ventasTotales),
        detalle: "Pedidos no cancelados",
        icono: DollarSign,
      },
      {
        titulo: "Pedidos",
        valor: indicadores.pedidos,
        detalle: "Pedidos registrados",
        icono: ShoppingCart,
      },
      {
        titulo: "Clientes atendidos",
        valor: indicadores.clientesNuevos,
        detalle: "Clientes con pedidos",
        icono: UsersRound,
      },
      {
        titulo: "Productos vendidos",
        valor: indicadores.productosVendidos,
        detalle: "Unidades vendidas",
        icono: Package,
      },
    ];

    return (
      <>


        <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="font-titulo text-4xl font-bold text-verde">
              Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              {esAdmin
                ? sucursalDashboard === "TODOS"
                  ? "Administrador: visualiza información de todas las sucursales."
                  : `Administrador: visualiza información de la sucursal ${sucursalSeleccionada?.nombre || ""
                  }.`
                : `Perfil ${trabajador?.perfil}: visualiza información de la sucursal ${trabajador?.sucursal || ""
                }.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {esAdmin && (
              <select
                value={sucursalDashboard}
                onChange={(event) => setSucursalDashboard(event.target.value)}
                className="rounded-md border border-[#eadcc9] bg-white px-4 py-3 text-sm font-semibold text-verde outline-none"
              >
                <option value="TODOS">Todas las sucursales</option>

                {sucursalesDashboard.map((sucursal) => (
                  <option key={sucursal.idSucursal} value={sucursal.idSucursal}>
                    {sucursal.nombre}
                  </option>
                ))}
              </select>
            )}

            <input
              type="date"
              value={rangoDashboard.fechaInicio}
              onChange={(event) =>
                setRangoDashboard((actual) => ({
                  ...actual,
                  fechaInicio: event.target.value,
                }))
              }
              className="rounded-md border border-[#eadcc9] bg-white px-4 py-3 text-sm outline-none"
            />

            <input
              type="date"
              value={rangoDashboard.fechaFin}
              onChange={(event) =>
                setRangoDashboard((actual) => ({
                  ...actual,
                  fechaFin: event.target.value,
                }))
              }
              className="rounded-md border border-[#eadcc9] bg-white px-4 py-3 text-sm outline-none"
            />

            <button
              type="button"
              onClick={cargarDashboard}
              className="rounded-md border border-[#eadcc9] bg-white px-5 py-3 text-sm font-bold text-verde hover:bg-crema"
            >
              Actualizar
            </button>
          </div>
        </section>


        <section className="grid gap-4 md:grid-cols-2">
          <article className="group relative rounded-xl border border-red-200 bg-red-50 p-5 shadow-suave">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-700">
                <AlertTriangle size={28} />
              </div>

              <div>
                <p className="text-sm font-bold text-red-700">
                  Productos sin stock
                </p>

                <p className="font-titulo text-3xl font-bold text-red-800">
                  {alertasDashboard.totales.sinStock}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs font-semibold text-red-700">
              Pasa el mouse para ver todos los productos faltantes.
            </p>

            <div className="invisible absolute left-0 top-full z-50 mt-3 max-h-96 w-full overflow-y-auto rounded-xl border border-red-200 bg-white p-4 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">
              <h4 className="mb-3 font-titulo text-xl font-bold text-red-800">
                Productos sin stock
              </h4>

              {alertasDashboard.sinStock.length > 0 ? (
                <div className="space-y-3">
                  {alertasDashboard.sinStock.map((item) => (
                    <div
                      key={item.idProductoSucursal}
                      className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm"
                    >
                      <p className="font-bold text-red-800">{item.producto}</p>
                      <p className="text-xs text-red-700">
                        {item.sucursal} | Stock: {item.stock}
                      </p>
                      <p className="text-xs text-red-700">
                        Categoría: {item.categoria}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-red-700">
                  No hay productos agotados.
                </p>
              )}
            </div>
          </article>

          <article className="group relative rounded-xl border border-orange-200 bg-orange-50 p-5 shadow-suave">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-700">
                <Package size={28} />
              </div>

              <div>
                <p className="text-sm font-bold text-orange-700">
                  Productos en stock mínimo
                </p>

                <p className="font-titulo text-3xl font-bold text-orange-800">
                  {alertasDashboard.totales.bajoStock}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs font-semibold text-orange-700">
              Pasa el mouse para ver todos los productos en alerta.
            </p>

            <div className="invisible absolute left-0 top-full z-50 mt-3 max-h-96 w-full overflow-y-auto rounded-xl border border-orange-200 bg-white p-4 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">
              <h4 className="mb-3 font-titulo text-xl font-bold text-orange-800">
                Productos en stock mínimo
              </h4>

              {alertasDashboard.bajoStock.length > 0 ? (
                <div className="space-y-3">
                  {alertasDashboard.bajoStock.map((item) => (
                    <div
                      key={item.idProductoSucursal}
                      className="rounded-lg border border-orange-100 bg-orange-50 p-3 text-sm"
                    >
                      <p className="font-bold text-orange-800">{item.producto}</p>
                      <p className="text-xs text-orange-700">
                        {item.sucursal} | Stock: {item.stock} / Mínimo: {item.stockMinimo}
                      </p>
                      <p className="text-xs text-orange-700">
                        Categoría: {item.categoria}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-orange-700">
                  No hay productos en stock mínimo.
                </p>
              )}
            </div>
          </article>
        </section>

        {errorDashboard && (
          <div className="rounded-lg bg-red-50 p-4 text-sm font-bold text-red-700">
            {errorDashboard}
          </div>
        )}

        {cargandoDashboard ? (
          <section className="rounded-xl bg-white p-8 text-center shadow-suave">
            Cargando dashboard...
          </section>
        ) : (
          <>
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {tarjetas.map((tarjeta) => {
                const Icono = tarjeta.icono;

                return (
                  <article
                    key={tarjeta.titulo}
                    className="rounded-xl bg-white p-5 shadow-suave"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-verde">
                        <Icono size={30} />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-gray-600">
                          {tarjeta.titulo}
                        </p>

                        <h2 className="font-titulo text-3xl font-bold text-[#142826]">
                          {tarjeta.valor}
                        </h2>

                        <p className="mt-1 text-xs font-semibold text-green-700">
                          {tarjeta.detalle}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>










            <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
              <article className="rounded-xl bg-white p-5 shadow-suave">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="font-titulo text-2xl font-bold text-verde">
                    Ventas por día
                  </h2>
                  <span className="text-sm font-bold text-verde">Ventas S/</span>
                </div>

                {ventasPorDia.length === 0 ? (
                  <div className="rounded-lg bg-crema p-8 text-center text-sm text-gray-500">
                    No hay ventas en el rango seleccionado.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {ventasPorDia.map((item) => {
                      const maximo = Math.max(
                        ...ventasPorDia.map((v) => Number(v.total || 0)),
                        1
                      );

                      const porcentaje =
                        (Number(item.total || 0) / maximo) * 100;

                      return (
                        <div key={item.fecha}>
                          <div className="mb-1 flex justify-between text-sm">
                            <span>
                              {new Date(item.fecha).toLocaleDateString("es-PE", {
                                day: "2-digit",
                                month: "short",
                              })}
                            </span>
                            <strong>{formatearPrecio(item.total)}</strong>
                          </div>

                          <div className="h-3 overflow-hidden rounded-full bg-crema">
                            <div
                              className="h-full rounded-full bg-verde"
                              style={{ width: `${porcentaje}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>

              <article className="rounded-xl bg-white p-5 shadow-suave">
                <h2 className="mb-5 font-titulo text-2xl font-bold text-verde">
                  Ventas por categoría
                </h2>

                {ventasPorCategoria.length === 0 ? (
                  <div className="rounded-lg bg-crema p-8 text-center text-sm text-gray-500">
                    No hay categorías vendidas.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {ventasPorCategoria.map((item) => {
                      const porcentaje =
                        totalCategorias > 0
                          ? (Number(item.total || 0) / totalCategorias) * 100
                          : 0;

                      return (
                        <div key={item.categoria}>
                          <div className="mb-1 flex justify-between text-sm">
                            <span className="font-bold">{item.categoria}</span>
                            <span>
                              {formatearPrecio(item.total)} (
                              {porcentaje.toFixed(0)}%)
                            </span>
                          </div>

                          <div className="h-3 overflow-hidden rounded-full bg-crema">
                            <div
                              className="h-full rounded-full bg-dorado"
                              style={{ width: `${porcentaje}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            </section>

            <section className="grid gap-5 xl:grid-cols-2">
              <article className="rounded-xl bg-white p-5 shadow-suave">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-titulo text-2xl font-bold text-verde">
                    Pedidos recientes
                  </h2>

                  <button
                    type="button"
                    onClick={() => setModuloActivo("Pedidos")}
                    className="rounded-md border border-verde px-4 py-2 text-sm font-bold text-verde hover:bg-crema"
                  >
                    Ver todos
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#eadcc9] text-gray-600">
                        <th className="px-3 py-3">Pedido</th>
                        <th className="px-3 py-3">Cliente</th>
                        <th className="px-3 py-3">Fecha</th>
                        <th className="px-3 py-3">Estado</th>
                        <th className="px-3 py-3">Total</th>
                      </tr>
                    </thead>

                    <tbody>
                      {pedidosRecientes.length > 0 ? (
                        pedidosRecientes.map((pedido) => (
                          <tr
                            key={pedido.idPedido}
                            className="border-b border-[#f1e7d8]"
                          >
                            <td className="px-3 py-3 font-bold text-verde">
                              {pedido.codigoPedido}
                            </td>
                            <td className="px-3 py-3">
                              <p className="font-bold">{pedido.cliente}</p>
                              <p className="text-xs text-gray-500">
                                {pedido.correo}
                              </p>
                            </td>
                            <td className="px-3 py-3">
                              {formatearFecha(pedido.fechaPedido)}
                            </td>
                            <td className="px-3 py-3">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-bold ${claseEstadoPedido(
                                  pedido.estado
                                )}`}
                              >
                                {textoEstadoPedido(pedido.estado)}
                              </span>
                            </td>
                            <td className="px-3 py-3 font-bold">
                              {formatearPrecio(pedido.total)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-3 py-6 text-center text-gray-500"
                          >
                            No hay pedidos recientes.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </article>

              <article className="rounded-xl bg-white p-5 shadow-suave">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-titulo text-2xl font-bold text-verde">
                    Productos más vendidos
                  </h2>

                  <button
                    type="button"
                    onClick={() => setModuloActivo("Productos")}
                    className="rounded-md border border-verde px-4 py-2 text-sm font-bold text-verde hover:bg-crema"
                  >
                    Ver productos
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#eadcc9] text-gray-600">
                        <th className="px-3 py-3">Producto</th>
                        <th className="px-3 py-3">Vendidos</th>
                        <th className="px-3 py-3">Ingresos</th>
                      </tr>
                    </thead>

                    <tbody>
                      {productosMasVendidos.length > 0 ? (
                        productosMasVendidos.map((producto) => (
                          <tr
                            key={producto.idProducto}
                            className="border-b border-[#f1e7d8]"
                          >
                            <td className="px-3 py-3">
                              <div className="flex items-center gap-3">
                                <div className="h-12 w-12 overflow-hidden rounded-md bg-crema">
                                  {producto.imagen ? (
                                    <img
                                      src={obtenerUrlImagen(producto.imagen)}
                                      alt={producto.nombre}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-500">
                                      Sin imagen
                                    </div>
                                  )}
                                </div>

                                <span className="font-bold">
                                  {producto.nombre}
                                </span>
                              </div>
                            </td>

                            <td className="px-3 py-3">
                              {producto.vendidos}
                            </td>

                            <td className="px-3 py-3 font-bold">
                              {formatearPrecio(producto.ingresos)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={3}
                            className="px-3 py-6 text-center text-gray-500"
                          >
                            No hay productos vendidos.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </article>
            </section>
          </>
        )}
      </>
    );
  }

  function renderCabeceraConfiguracion() {
    return (
      <section className="rounded-xl bg-white p-6 shadow-suave">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h1 className="font-titulo text-4xl font-bold text-verde">
              {moduloActivo}
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Gestión administrativa conectada a MySQL con métodos HTTP: crear, editar, activar, desactivar y eliminar.
            </p>
          </div>

          <div className="relative w-full xl:w-96">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              placeholder="Buscar en esta pantalla..."
              className="w-full rounded-md border border-[#eadcc9] bg-cremaClaro py-3 pl-11 pr-4 text-sm outline-none focus:border-verde"
            />
          </div>
        </div>
      </section>
    );
  }

  function renderUsuarios(datos) {
    return (
      <>
        <TablaGestion
          titulo="Usuarios"
          descripcion="Cuentas principales de acceso al sistema."
          botonTexto="Nuevo usuario"
          onNuevo={() => abrirModal("usuario", "crear")}
          columnas={["Nombre", "Usuario", "Correo", "Rol", "Estado", "Acciones"]}
          filas={filtrarRegistros(datos.usuarios)}
          renderFila={(usuario) => (
            <tr key={usuario.id} className="border-b border-[#f1e7d8] hover:bg-cremaClaro">
              <td className="px-3 py-3 font-bold">{usuario.nombreCompleto}</td>
              <td className="px-3 py-3">{usuario.usuario}</td>
              <td className="px-3 py-3">{usuario.correo}</td>
              <td className="px-3 py-3">{usuario.rol}</td>
              <td className="px-3 py-3">
                <EstadoBadge estado={usuario.estado} />
              </td>
              <td className="px-3 py-3">
                <BotonesAccion tipo="usuario" item={usuario} />
              </td>
            </tr>
          )}
        />

        <TablaGestion
          titulo="Trabajadores"
          descripcion="Usuarios internos con perfil, cargo y sucursal asignada."
          botonTexto="Nuevo trabajador"
          onNuevo={() => abrirModal("trabajador", "crear")}
          columnas={["Nombre", "Usuario", "Perfil", "Sucursal", "Cargo", "Estado", "Acciones"]}
          filas={filtrarRegistros(datos.trabajadores)}
          renderFila={(trabajadorItem) => (
            <tr key={trabajadorItem.id} className="border-b border-[#f1e7d8] hover:bg-cremaClaro">
              <td className="px-3 py-3 font-bold">{trabajadorItem.nombreCompleto}</td>
              <td className="px-3 py-3">{trabajadorItem.usuario}</td>
              <td className="px-3 py-3">{trabajadorItem.perfil}</td>
              <td className="px-3 py-3">{trabajadorItem.sucursal}</td>
              <td className="px-3 py-3">{trabajadorItem.cargo || "-"}</td>
              <td className="px-3 py-3">
                <EstadoBadge estado={trabajadorItem.estado} />
              </td>
              <td className="px-3 py-3">
                <BotonesAccion tipo="trabajador" item={trabajadorItem} />
              </td>
            </tr>
          )}
        />
      </>
    );
  }

  function renderPerfiles(datos) {
    return (
      <>
        <TablaGestion
          titulo="Perfiles"
          descripcion="Perfiles administrativos asignados a trabajadores."
          botonTexto="Nuevo perfil"
          onNuevo={() => abrirModal("perfil", "crear")}
          columnas={["Perfil", "Descripción", "Estado", "Acciones"]}
          filas={filtrarRegistros(datos.perfiles)}
          renderFila={(perfilItem) => (
            <tr key={perfilItem.id} className="border-b border-[#f1e7d8] hover:bg-cremaClaro">
              <td className="px-3 py-3 font-bold">{perfilItem.nombre}</td>
              <td className="px-3 py-3">{perfilItem.descripcion || "-"}</td>
              <td className="px-3 py-3">
                <EstadoBadge estado={perfilItem.estado} />
              </td>
              <td className="px-3 py-3">
                <BotonesAccion tipo="perfil" item={perfilItem} permisos />
              </td>
            </tr>
          )}
        />

        <TablaGestion
          titulo="Permisos registrados"
          descripcion="Resumen de permisos guardados por perfil y módulo."
          columnas={["Perfil", "Módulo", "Ver", "Crear", "Editar", "Eliminar"]}
          filas={filtrarRegistros(datos.permisos)}
          renderFila={(permiso) => (
            <tr key={permiso.id} className="border-b border-[#f1e7d8] hover:bg-cremaClaro">
              <td className="px-3 py-3 font-bold">{permiso.perfil}</td>
              <td className="px-3 py-3">{permiso.modulo}</td>
              <td className="px-3 py-3">{permiso.puedeVer ? "Sí" : "No"}</td>
              <td className="px-3 py-3">{permiso.puedeCrear ? "Sí" : "No"}</td>
              <td className="px-3 py-3">{permiso.puedeEditar ? "Sí" : "No"}</td>
              <td className="px-3 py-3">{permiso.puedeEliminar ? "Sí" : "No"}</td>
            </tr>
          )}
        />
      </>
    );
  }

  function renderModulos(datos) {
    return (
      <TablaGestion
        titulo="Módulos"
        descripcion="Opciones que aparecen en el menú administrativo."
        botonTexto="Nuevo módulo"
        onNuevo={() => abrirModal("modulo", "crear")}
        columnas={["Módulo", "Descripción", "Ruta", "Icono", "Estado", "Acciones"]}
        filas={filtrarRegistros(datos.modulos)}
        renderFila={(modulo) => (
          <tr key={modulo.id} className="border-b border-[#f1e7d8] hover:bg-cremaClaro">
            <td className="px-3 py-3 font-bold">{modulo.nombre}</td>
            <td className="px-3 py-3">{modulo.descripcion || "-"}</td>
            <td className="px-3 py-3">{modulo.ruta || "-"}</td>
            <td className="px-3 py-3">{modulo.icono || "-"}</td>
            <td className="px-3 py-3">
              <EstadoBadge estado={modulo.estado} />
            </td>
            <td className="px-3 py-3">
              <BotonesAccion tipo="modulo" item={modulo} />
            </td>
          </tr>
        )}
      />
    );
  }

  function renderSucursales(datos) {
    return (
      <TablaGestion
        titulo="Sucursales"
        descripcion="Sedes disponibles para trabajadores, productos, stock y pedidos."
        botonTexto="Nueva sucursal"
        onNuevo={() => abrirModal("sucursal", "crear")}
        columnas={["Sucursal", "Dirección", "Distrito", "Teléfono", "Estado", "Acciones"]}
        filas={filtrarRegistros(datos.sucursales)}
        renderFila={(sucursal) => (
          <tr key={sucursal.id} className="border-b border-[#f1e7d8] hover:bg-cremaClaro">
            <td className="px-3 py-3 font-bold">{sucursal.nombre}</td>
            <td className="px-3 py-3">{sucursal.direccion || "-"}</td>
            <td className="px-3 py-3">{sucursal.distrito || "-"}</td>
            <td className="px-3 py-3">{sucursal.telefono || "-"}</td>
            <td className="px-3 py-3">
              <EstadoBadge estado={sucursal.estado} />
            </td>
            <td className="px-3 py-3">
              <BotonesAccion tipo="sucursal" item={sucursal} />
            </td>
          </tr>
        )}
      />
    );
  }

  function renderMetodosPago(datos) {
    return (
      <TablaGestion
        titulo="Métodos de pago"
        descripcion="Catálogo de métodos habilitados para el pago de pedidos."
        botonTexto="Nuevo método"
        onNuevo={() => abrirModal("metodoPago", "crear")}
        columnas={["Método", "Descripción", "Estado", "Acciones"]}
        filas={filtrarRegistros(datos.metodosPago)}
        renderFila={(metodo) => (
          <tr key={metodo.id} className="border-b border-[#f1e7d8] hover:bg-cremaClaro">
            <td className="px-3 py-3 font-bold">{metodo.nombre}</td>
            <td className="px-3 py-3">{metodo.descripcion || "-"}</td>
            <td className="px-3 py-3">
              <EstadoBadge estado={metodo.estado} />
            </td>
            <td className="px-3 py-3">
              <BotonesAccion tipo="metodoPago" item={metodo} />
            </td>
          </tr>
        )}
      />
    );
  }

  function renderResumenConfiguracion(datos) {
    const tarjetas = [
      ["Usuarios", datos.usuarios?.length || 0, UserRound],
      ["Trabajadores", datos.trabajadores?.length || 0, UsersRound],
      ["Perfiles", datos.perfiles?.length || 0, ShieldCheck],
      ["Módulos", datos.modulos?.length || 0, KeyRound],
      ["Sucursales", datos.sucursales?.length || 0, Building2],
      ["Métodos de pago", datos.metodosPago?.length || 0, CreditCard],
    ];

    return (
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tarjetas.map(([titulo, valor, Icon]) => (
          <article key={titulo} className="rounded-xl bg-white p-5 shadow-suave">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-verde">
                <Icon size={28} />
              </div>
              <div>
                <p className="text-sm text-gray-600">{titulo}</p>
                <p className="font-titulo text-3xl font-bold">{valor}</p>
              </div>
            </div>
          </article>
        ))}
      </section>
    );
  }


  function renderUsuariosRoles(datos) {
    const usuarios = filtrarRegistros(datos.usuarios || []);
    const trabajadores = datos.trabajadores || [];
    const permisos = datos.permisos || [];

    const usuarioSeleccionado =
      modal?.tipo === "detalleUsuario"
        ? modal.item
        : usuarios[0];

    const trabajadorSeleccionado = trabajadores.find(
      (trabajador) =>
        Number(trabajador.idUsuario) === Number(usuarioSeleccionado?.id) &&
        Number(trabajador.estado) === 1
    );

    const permisosDelPerfil = permisos.filter(
      (permiso) =>
        Number(permiso.idPerfil) === Number(trabajadorSeleccionado?.idPerfil)
    );

    const usuariosActivos = usuarios.filter(
      (usuario) => Number(usuario.estado) === 1
    ).length;

    const rolesRegistrados = datos.roles?.length || 0;
    const trabajadoresActivos = trabajadores.filter(
      (trabajador) => Number(trabajador.estado) === 1
    ).length;

    const permisosAsignados = permisos.length;

    return (
      <>
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-xl bg-white p-5 shadow-suave">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                <UserRound size={30} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600">
                  Usuarios activos
                </p>
                <h2 className="font-titulo text-3xl font-bold">
                  {usuariosActivos}
                </h2>
                <p className="text-xs text-gray-500">
                  Usuarios con acceso al sistema
                </p>
              </div>
            </div>
          </article>

          <article className="rounded-xl bg-white p-5 shadow-suave">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
                <ShieldCheck size={30} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600">
                  Roles registrados
                </p>
                <h2 className="font-titulo text-3xl font-bold">
                  {rolesRegistrados}
                </h2>
                <p className="text-xs text-gray-500">
                  Roles definidos en el sistema
                </p>
              </div>
            </div>
          </article>

          <article className="rounded-xl bg-white p-5 shadow-suave">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 text-purple-700">
                <UsersRound size={30} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600">
                  Trabajadores activos
                </p>
                <h2 className="font-titulo text-3xl font-bold">
                  {trabajadoresActivos}
                </h2>
                <p className="text-xs text-gray-500">
                  Usuarios internos activos
                </p>
              </div>
            </div>
          </article>

          <article className="rounded-xl bg-white p-5 shadow-suave">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-700">
                <KeyRound size={30} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600">
                  Permisos asignados
                </p>
                <h2 className="font-titulo text-3xl font-bold">
                  {permisosAsignados}
                </h2>
                <p className="text-xs text-gray-500">
                  Permisos configurados
                </p>
              </div>
            </div>
          </article>
        </section>

        <section className="grid gap-5 xl:grid-cols-[1fr_330px]">
          <article className="rounded-xl bg-white p-5 shadow-suave">
            <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-titulo text-2xl font-bold text-verde">
                  Lista de usuarios
                </h2>
                <p className="text-sm text-gray-600">
                  Usuarios registrados en el sistema Don Mamino.
                </p>
              </div>

              <button
                type="button"
                onClick={() => abrirModal("usuario", "crear")}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-verde px-4 py-3 text-sm font-bold text-white hover:bg-verdeOscuro"
              >
                <Plus size={18} />
                Nuevo usuario
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#eadcc9] bg-cremaClaro text-gray-600">
                    <th className="px-3 py-3">Usuario</th>
                    <th className="px-3 py-3">Nombre completo</th>
                    <th className="px-3 py-3">Rol</th>
                    <th className="px-3 py-3">Perfil / Área</th>
                    <th className="px-3 py-3">Estado</th>
                    <th className="px-3 py-3">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {usuarios.map((usuario) => {
                    const trabajadorRelacionado = trabajadores.find(
                      (trabajador) =>
                        Number(trabajador.idUsuario) === Number(usuario.id) &&
                        Number(trabajador.estado) === 1
                    );

                    return (
                      <tr
                        key={usuario.id}
                        className="border-b border-[#f1e7d8] hover:bg-cremaClaro"
                      >
                        <td className="px-3 py-3 font-bold">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-verde text-xs font-bold text-white">
                              {usuario.nombreCompleto?.charAt(0)}
                            </div>
                            {usuario.usuario}
                          </div>
                        </td>

                        <td className="px-3 py-3">
                          {usuario.nombreCompleto}
                        </td>

                        <td className="px-3 py-3">
                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                            {usuario.rol}
                          </span>
                        </td>

                        <td className="px-3 py-3">
                          {trabajadorRelacionado?.perfil ||
                            trabajadorRelacionado?.cargo ||
                            "Cliente"}
                        </td>

                        <td className="px-3 py-3">
                          <EstadoBadge estado={usuario.estado} />
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setModal({
                                  tipo: "detalleUsuario",
                                  modo: "ver",
                                  item: usuario,
                                })
                              }
                              className="rounded-md border border-[#eadcc9] p-2 text-verde hover:bg-crema"
                            >
                              <Eye size={16} />
                            </button>

                            {trabajadorRelacionado ? (

                              <button
                                type="button"
                                onClick={() =>
                                  abrirModal("usuario", "editar", {
                                    ...usuario,
                                    idTrabajador: trabajadorRelacionado?.id || null,
                                    idPerfil: trabajadorRelacionado?.idPerfil || "",
                                    idSucursal: trabajadorRelacionado?.idSucursal || "",
                                    cargo: trabajadorRelacionado?.cargo || "",
                                    fechaIngreso: trabajadorRelacionado?.fechaIngreso || "",
                                  })
                                }
                                className="rounded-md border border-[#eadcc9] p-2 text-verde hover:bg-crema"
                              >
                                <Pencil size={16} />
                              </button>

                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  abrirModal("usuario", "editar", usuario)
                                }
                                className="rounded-md border border-[#eadcc9] p-2 text-verde hover:bg-crema"
                              >
                                <Pencil size={16} />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => cambiarEstado("usuario", usuario)}
                              className="rounded-md border border-[#eadcc9] p-2 text-orange-600 hover:bg-orange-50"
                            >
                              <Power size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() => eliminarRegistro("usuario", usuario)}
                              className="rounded-md border border-[#eadcc9] p-2 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </article>

          <article className="rounded-xl bg-white p-5 shadow-suave">
            <div className="mb-4 flex items-start justify-between">
              <h2 className="font-titulo text-2xl font-bold text-verde">
                Detalles del usuario
              </h2>

              {usuarioSeleccionado && (
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="text-gray-500 hover:text-verde"
                >
                  <X size={20} />
                </button>
              )}
            </div>

            {usuarioSeleccionado ? (
              <>
                <div className="mb-5 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-verde text-xl font-bold text-white">
                    {usuarioSeleccionado.nombreCompleto?.charAt(0)}
                  </div>

                  <div>
                    <h3 className="font-bold">
                      {usuarioSeleccionado.usuario}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {usuarioSeleccionado.nombreCompleto}
                    </p>
                    <EstadoBadge estado={usuarioSeleccionado.estado} />
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <p>
                    <strong>Correo:</strong> {usuarioSeleccionado.correo}
                  </p>
                  <p>
                    <strong>Teléfono:</strong>{" "}
                    {usuarioSeleccionado.telefono || "-"}
                  </p>
                  <p>
                    <strong>Rol:</strong> {usuarioSeleccionado.rol}
                  </p>
                  <p>
                    <strong>Perfil:</strong>{" "}
                    {trabajadorSeleccionado?.perfil || "Cliente"}
                  </p>
                  <p>
                    <strong>Sucursal:</strong>{" "}
                    {trabajadorSeleccionado?.sucursal || "-"}
                  </p>
                  <p>
                    <strong>Cargo:</strong>{" "}
                    {trabajadorSeleccionado?.cargo || "-"}
                  </p>
                </div>

                <div className="mt-6">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-bold">Permisos asignados</h3>
                    <span className="text-xs text-gray-500">
                      {permisosDelPerfil.length} permisos
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {permisosDelPerfil.slice(0, 8).map((permiso) => (
                      <span
                        key={permiso.id}
                        className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700"
                      >
                        {permiso.modulo}
                      </span>
                    ))}

                    {permisosDelPerfil.length === 0 && (
                      <p className="text-sm text-gray-500">
                        Sin permisos asignados.
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    abrirModal("usuario", "editar", {
                      ...usuarioSeleccionado,
                      idTrabajador: trabajadorSeleccionado?.id || null,
                      idPerfil: trabajadorSeleccionado?.idPerfil || "",
                      idSucursal: trabajadorSeleccionado?.idSucursal || "",
                      cargo: trabajadorSeleccionado?.cargo || "",
                      fechaIngreso: trabajadorSeleccionado?.fechaIngreso || "",
                    })
                  }
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-md border border-verde px-4 py-3 font-bold text-verde hover:bg-crema"
                >
                  <Pencil size={18} />
                  Editar usuario
                </button>
              </>
            ) : (
              <p className="text-sm text-gray-500">
                Selecciona un usuario para ver sus detalles.
              </p>
            )}
          </article>
        </section>
      </>
    );
  }


  function renderClientes(datos) {
    return (
      <TablaGestion
        titulo="Clientes"
        descripcion="Clientes registrados en la tienda Don Mamino."
        botonTexto="Nuevo cliente"
        onNuevo={() => abrirModal("cliente", "crear")}
        columnas={["Nombre", "Usuario", "Correo", "Teléfono", "Dirección", "Estado", "Acciones"]}
        filas={filtrarRegistros(datos.clientes)}
        renderFila={(cliente) => (
          <tr key={cliente.id} className="border-b border-[#f1e7d8] hover:bg-cremaClaro">
            <td className="px-3 py-3 font-bold">{cliente.nombreCompleto}</td>
            <td className="px-3 py-3">{cliente.usuario}</td>
            <td className="px-3 py-3">{cliente.correo}</td>
            <td className="px-3 py-3">{cliente.telefono || "-"}</td>
            <td className="px-3 py-3">{cliente.direccion || "-"}</td>
            <td className="px-3 py-3">
              <EstadoBadge estado={cliente.estado} />
            </td>
            <td className="px-3 py-3">
              <BotonesAccion tipo="cliente" item={cliente} />
            </td>
          </tr>
        )}
      />
    );
  }

  function renderCategorias(datos) {
    return (
      <TablaGestion
        titulo="Categorías"
        descripcion="Categorías que alimentan el menú de productos del cliente."
        botonTexto="Nueva categoría"
        onNuevo={() => abrirModal("categoria", "crear")}
        columnas={["Categoría", "Descripción", "Estado", "Acciones"]}
        filas={filtrarRegistros(datos.categorias)}
        renderFila={(categoria) => (
          <tr key={categoria.id} className="border-b border-[#f1e7d8] hover:bg-cremaClaro">
            <td className="px-3 py-3 font-bold">{categoria.nombre}</td>
            <td className="px-3 py-3">{categoria.descripcion || "-"}</td>
            <td className="px-3 py-3">
              <EstadoBadge estado={categoria.estado} />
            </td>
            <td className="px-3 py-3">
              <BotonesAccion tipo="categoria" item={categoria} />
            </td>
          </tr>
        )}
      />
    );
  }

  function renderProductos(datos) {
    return (
      <TablaGestion
        titulo="Productos"
        descripcion="Productos disponibles para venta, categorías y stock por sucursal."
        botonTexto="Nuevo producto"
        onNuevo={() => abrirModal("producto", "crear")}
        columnas={[
          "Producto",
          "Categoría",
          "Precio",
          "Oferta",
          "Stock total",
          "Estado",
          "Acciones",
        ]}
        filas={filtrarRegistros(datos.productos)}
        renderFila={(producto) => (
          <tr key={producto.id} className="border-b border-[#f1e7d8] hover:bg-cremaClaro">

            <td className="px-3 py-3">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 overflow-hidden rounded-lg bg-crema">
                  {producto.imagen ? (
                    <img
                      src={obtenerUrlImagen(producto.imagen)}
                      alt={producto.nombre}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-500">
                      Sin imagen
                    </div>
                  )}
                </div>

                <div>
                  <div className="font-bold">{producto.nombre}</div>
                  <div className="text-xs text-gray-500">{producto.sku || "Sin SKU"}</div>
                </div>
              </div>
            </td>

            <td className="px-3 py-3">{producto.categoria}</td>
            <td className="px-3 py-3">S/ {Number(producto.precio || 0).toFixed(2)}</td>
            <td className="px-3 py-3">
              {producto.precioOferta ? `S/ ${Number(producto.precioOferta).toFixed(2)}` : "-"}
            </td>
            <td className="px-3 py-3">{producto.stockTotal}</td>





            <td className="px-3 py-3">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${producto.estado === "ACTIVO"
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-200 text-gray-700"
                  }`}
              >
                {producto.estado}
              </span>
            </td>
            <td className="px-3 py-3">
              <BotonesAccion tipo="producto" item={producto} />
            </td>
          </tr>
        )}
      />
    );
  }



  function renderPedidosAdmin() {
    const esAdmin = esAdministradorActual();
    const puedeEditar = puedeEditarPedidos();

    const tarjetas = [
      {
        titulo: "Todos los pedidos",
        valor: resumenPedidos.todos || 0,
        estado: "TODOS",
        icono: Package,
        fondo: "bg-green-100",
        texto: "text-verde",
      },
      {
        titulo: "Confirmados",
        valor: resumenPedidos.confirmado || 0,
        estado: "CONFIRMADO",
        icono: CheckCircle2,
        fondo: "bg-emerald-100",
        texto: "text-emerald-700",
      },
      {
        titulo: "En preparación",
        valor: resumenPedidos.enPreparacion || 0,
        estado: "EN_PREPARACION",
        icono: ChefHat,
        fondo: "bg-orange-100",
        texto: "text-orange-700",
      },
      {
        titulo: "En camino",
        valor: resumenPedidos.enCamino || 0,
        estado: "EN_CAMINO",
        icono: Truck,
        fondo: "bg-blue-100",
        texto: "text-blue-700",
      },
      {
        titulo: "Entregados",
        valor: resumenPedidos.entregado || 0,
        estado: "ENTREGADO",
        icono: CheckCircle2,
        fondo: "bg-green-100",
        texto: "text-green-700",
      },
      {
        titulo: "Cancelados",
        valor: resumenPedidos.cancelado || 0,
        estado: "CANCELADO",
        icono: XCircle,
        fondo: "bg-red-100",
        texto: "text-red-700",
      },
    ];

    return (
      <>
        <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="font-titulo text-4xl font-bold text-verde">
              Pedidos
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              {esAdmin
                ? "Administrador: visualiza pedidos de todas las sucursales."
                : `Perfil ${trabajador?.perfil}: visualiza pedidos de la sucursal ${trabajador?.sucursal || ""}.`}
            </p>
          </div>

          <button
            type="button"
            onClick={cargarPedidosAdmin}
            className="rounded-md border border-[#eadcc9] bg-white px-5 py-3 text-sm font-bold text-verde hover:bg-crema"
          >
            Actualizar
          </button>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
          {tarjetas.map((tarjeta) => {
            const IconoTarjeta = tarjeta.icono;
            const activo = filtroEstadoPedidos === tarjeta.estado;

            return (
              <button
                key={tarjeta.estado}
                type="button"
                onClick={() => setFiltroEstadoPedidos(tarjeta.estado)}
                className={`rounded-xl p-5 text-left shadow-suave transition hover:-translate-y-1 ${activo ? "bg-verde text-white" : "bg-white text-[#142826]"
                  }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-full ${activo ? "bg-white/20 text-white" : `${tarjeta.fondo} ${tarjeta.texto}`
                      }`}
                  >
                    <IconoTarjeta size={28} />
                  </div>

                  <div>
                    <p className="text-sm font-bold">{tarjeta.titulo}</p>
                    <p className="mt-1 font-titulo text-3xl font-bold">
                      {tarjeta.valor}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        <section className="rounded-xl bg-white p-5 shadow-suave">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex w-full gap-3 lg:max-w-2xl">
              <input
                value={busquedaPedidos}
                onChange={(event) => setBusquedaPedidos(event.target.value)}
                placeholder="Buscar por número de pedido, cliente o correo..."
                className="w-full rounded-md border border-[#eadcc9] px-4 py-3 text-sm outline-none focus:border-verde"
              />

              <button
                type="button"
                onClick={cargarPedidosAdmin}
                className="rounded-md bg-verde px-5 py-3 text-sm font-bold text-white hover:bg-verdeOscuro"
              >
                Buscar
              </button>
            </div>

            <select
              value={filtroEstadoPedidos}
              onChange={(event) => setFiltroEstadoPedidos(event.target.value)}
              className="rounded-md border border-[#eadcc9] bg-white px-4 py-3 text-sm outline-none"
            >
              <option value="TODOS">Todos</option>
              <option value="CONFIRMADO">Confirmados</option>
              <option value="EN_PREPARACION">En preparación</option>
              <option value="EN_CAMINO">En camino</option>
              <option value="ENTREGADO">Entregados</option>
              <option value="CANCELADO">Cancelados</option>
            </select>
          </div>

          {errorPedidos && (
            <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm font-bold text-red-700">
              {errorPedidos}
            </div>
          )}

          {cargandoPedidos ? (
            <div className="rounded-lg bg-crema p-8 text-center">
              Cargando pedidos...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#eadcc9] bg-cremaClaro text-gray-600">
                    <th className="px-3 py-3">Pedido</th>
                    <th className="px-3 py-3">Cliente</th>
                    <th className="px-3 py-3">Fecha</th>
                    <th className="px-3 py-3">Sucursal</th>
                    <th className="px-3 py-3">Estado</th>
                    <th className="px-3 py-3">Total</th>
                    <th className="px-3 py-3">Pago</th>
                    <th className="px-3 py-3">Entrega</th>
                    <th className="px-3 py-3">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {pedidosAdmin.length > 0 ? (
                    pedidosAdmin.map((pedido) => (
                      <tr
                        key={pedido.idPedido}
                        className="border-b border-[#f1e7d8] hover:bg-cremaClaro"
                      >
                        <td className="px-3 py-3 font-bold text-verde">
                          {pedido.codigoPedido}
                        </td>

                        <td className="px-3 py-3">
                          <p className="font-bold">{pedido.cliente}</p>
                          <p className="text-xs text-gray-500">{pedido.correo}</p>
                        </td>

                        <td className="px-3 py-3">
                          {formatearFecha(pedido.fechaPedido)}
                        </td>

                        <td className="px-3 py-3">
                          <p className="font-semibold">{pedido.sucursal}</p>
                          <p className="text-xs text-gray-500">
                            {pedido.distritoSucursal}
                          </p>
                        </td>

                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${claseEstadoPedido(
                              pedido.estado
                            )}`}
                          >
                            {textoEstadoPedido(pedido.estado)}
                          </span>
                        </td>

                        <td className="px-3 py-3 font-bold">
                          {formatearPrecio(pedido.total)}
                        </td>

                        <td className="px-3 py-3">
                          <p>{pedido.metodoPago || "-"}</p>
                          <p className="text-xs text-gray-500">
                            {pedido.estadoPago || "PENDIENTE"}
                          </p>
                        </td>

                        <td className="px-3 py-3">
                          <p>
                            {pedido.tipoEntrega === "RECOJO_TIENDA"
                              ? "Recojo en tienda"
                              : "Envío a domicilio"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {pedido.direccionEntrega || pedido.sucursal}
                          </p>
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                verDetallePedidoAdmin(pedido.idPedido)
                              }
                              className="rounded-md border border-[#eadcc9] p-2 text-verde hover:bg-crema"
                            >
                              <Eye size={16} />
                            </button>

                            {puedeEditar && (
                              <select
                                value={pedido.estado}
                                onChange={(event) =>
                                  cambiarEstadoPedidoAdmin(
                                    pedido.idPedido,
                                    event.target.value
                                  )
                                }
                                className="rounded-md border border-[#eadcc9] px-2 py-2 text-xs outline-none"
                              >
                                <option value="CONFIRMADO">Confirmado</option>
                                <option value="EN_PREPARACION">
                                  En preparación
                                </option>
                                <option value="EN_CAMINO">En camino</option>
                                <option value="ENTREGADO">Entregado</option>
                                <option value="CANCELADO">Cancelado</option>
                              </select>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-3 py-8 text-center text-gray-500"
                      >
                        No hay pedidos para mostrar.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </>
    );
  }

  function renderInventario() {
    const resumen = inventarioData?.resumen || {
      productos: 0,
      stockTotal: 0,
      bajoStock: 0,
      agotados: 0,
    };

    const stock = inventarioData?.stock || [];
    const sucursales = inventarioData?.sucursales || [];
    const puedeMover = puedeMoverInventario();

    const tarjetas = [
      {
        titulo: "Productos",
        valor: resumen.productos,
        icono: Package,
        clase: "bg-green-100 text-green-700",
      },
      {
        titulo: "Stock total",
        valor: resumen.stockTotal,
        icono: Package,
        clase: "bg-blue-100 text-blue-700",
      },
      {
        titulo: "Bajo stock",
        valor: resumen.bajoStock,
        icono: XCircle,
        clase: "bg-orange-100 text-orange-700",
      },
      {
        titulo: "Agotados",
        valor: resumen.agotados,
        icono: XCircle,
        clase: "bg-red-100 text-red-700",
      },
    ];

    return (
      <>
        <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="font-titulo text-4xl font-bold text-verde">
              Inventario
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              Control de stock, entradas, salidas, ajustes e historial de movimientos.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              cargarInventarioAdmin();
              cargarMovimientosInventario();
            }}
            className="rounded-md border border-[#eadcc9] bg-white px-5 py-3 text-sm font-bold text-verde hover:bg-crema"
          >
            Actualizar
          </button>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {tarjetas.map((tarjeta) => {
            const Icono = tarjeta.icono;

            return (
              <article
                key={tarjeta.titulo}
                className="rounded-xl bg-white p-5 shadow-suave"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-full ${tarjeta.clase}`}
                  >
                    <Icono size={28} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-gray-600">
                      {tarjeta.titulo}
                    </p>
                    <p className="font-titulo text-3xl font-bold">
                      {tarjeta.valor}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <section className="rounded-xl bg-white p-5 shadow-suave">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setTabInventario("stock")}
                className={`rounded-md px-5 py-3 text-sm font-bold ${tabInventario === "stock"
                    ? "bg-verde text-white"
                    : "border border-[#eadcc9] text-verde"
                  }`}
              >
                Stock actual
              </button>

              <button
                type="button"
                onClick={() => setTabInventario("movimientos")}
                className={`rounded-md px-5 py-3 text-sm font-bold ${tabInventario === "movimientos"
                    ? "bg-verde text-white"
                    : "border border-[#eadcc9] text-verde"
                  }`}
              >
                Historial de movimientos
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              {esAdministradorActual() && (
                <select
                  value={sucursalInventario}
                  onChange={(event) => setSucursalInventario(event.target.value)}
                  className="rounded-md border border-[#eadcc9] bg-white px-4 py-3 text-sm outline-none"
                >
                  <option value="TODOS">Todas las sucursales</option>

                  {sucursales.map((sucursal) => (
                    <option key={sucursal.idSucursal} value={sucursal.idSucursal}>
                      {sucursal.nombre}
                    </option>
                  ))}
                </select>
              )}

              {tabInventario === "movimientos" && (
                <select
                  value={tipoMovimientoFiltro}
                  onChange={(event) => setTipoMovimientoFiltro(event.target.value)}
                  className="rounded-md border border-[#eadcc9] bg-white px-4 py-3 text-sm outline-none"
                >
                  <option value="TODOS">Todos los movimientos</option>
                  <option value="ENTRADA">Entradas</option>
                  <option value="SALIDA">Salidas</option>
                  <option value="AJUSTE">Ajustes</option>
                </select>
              )}

              <input
                value={busquedaInventario}
                onChange={(event) => setBusquedaInventario(event.target.value)}
                placeholder="Buscar producto, SKU, categoría..."
                className="rounded-md border border-[#eadcc9] px-4 py-3 text-sm outline-none"
              />

              <button
                type="button"
                onClick={() => {
                  cargarInventarioAdmin();
                  cargarMovimientosInventario();
                }}
                className="rounded-md bg-verde px-5 py-3 text-sm font-bold text-white"
              >
                Buscar
              </button>
            </div>
          </div>

          {errorInventario && (
            <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm font-bold text-red-700">
              {errorInventario}
            </div>
          )}

          {cargandoInventario ? (
            <div className="rounded-lg bg-crema p-8 text-center">
              Cargando inventario...
            </div>
          ) : tabInventario === "stock" ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#eadcc9] bg-cremaClaro text-gray-600">
                    <th className="px-3 py-3">Producto</th>
                    <th className="px-3 py-3">Categoría</th>
                    <th className="px-3 py-3">Sucursal</th>
                    <th className="px-3 py-3">Stock</th>
                    <th className="px-3 py-3">Mínimo</th>
                    <th className="px-3 py-3">Estado</th>
                    <th className="px-3 py-3">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {stock.length > 0 ? (
                    stock.map((item) => (
                      <tr
                        key={item.idProductoSucursal}
                        className="border-b border-[#f1e7d8] hover:bg-cremaClaro"
                      >
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-14 w-14 overflow-hidden rounded-lg bg-crema">
                              {item.imagen ? (
                                <img
                                  src={obtenerUrlImagen(item.imagen)}
                                  alt={item.producto}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-500">
                                  Sin imagen
                                </div>
                              )}
                            </div>

                            <div>
                              <p className="font-bold">{item.producto}</p>
                              <p className="text-xs text-gray-500">
                                {item.sku || "Sin SKU"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3">{item.categoria}</td>

                        <td className="px-3 py-3">
                          <p className="font-semibold">{item.sucursal}</p>
                          <p className="text-xs text-gray-500">{item.distrito}</p>
                        </td>

                        <td className="px-3 py-3 font-bold">{item.stock}</td>

                        <td className="px-3 py-3">{item.stockMinimo}</td>

                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${Number(item.stock) <= 0
                                ? "bg-red-100 text-red-700"
                                : Number(item.stock) <= Number(item.stockMinimo)
                                  ? "bg-orange-100 text-orange-700"
                                  : "bg-green-100 text-green-700"
                              }`}
                          >
                            {Number(item.stock) <= 0
                              ? "AGOTADO"
                              : Number(item.stock) <= Number(item.stockMinimo)
                                ? "BAJO STOCK"
                                : "DISPONIBLE"}
                          </span>
                        </td>

                        <td className="px-3 py-3">
                          {puedeMover ? (
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => abrirModalMovimiento(item, "ENTRADA")}
                                className="rounded-md bg-green-100 px-3 py-2 text-xs font-bold text-green-700"
                              >
                                + Entrada
                              </button>

                              <button
                                type="button"
                                onClick={() => abrirModalMovimiento(item, "SALIDA")}
                                className="rounded-md bg-orange-100 px-3 py-2 text-xs font-bold text-orange-700"
                              >
                                - Salida
                              </button>

                              <button
                                type="button"
                                onClick={() => abrirModalMovimiento(item, "AJUSTE")}
                                className="rounded-md bg-blue-100 px-3 py-2 text-xs font-bold text-blue-700"
                              >
                                Ajuste
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-500">
                              Solo lectura
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-3 py-8 text-center text-gray-500"
                      >
                        No hay inventario para mostrar.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1200px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#eadcc9] bg-cremaClaro text-gray-600">
                    <th className="px-3 py-3">Fecha</th>
                    <th className="px-3 py-3">Producto</th>
                    <th className="px-3 py-3">Sucursal</th>
                    <th className="px-3 py-3">Tipo</th>
                    <th className="px-3 py-3">Cantidad</th>
                    <th className="px-3 py-3">Stock anterior</th>
                    <th className="px-3 py-3">Stock nuevo</th>
                    <th className="px-3 py-3">Referencia</th>
                    <th className="px-3 py-3">Trabajador</th>
                  </tr>
                </thead>

                <tbody>
                  {movimientosInventario.length > 0 ? (
                    movimientosInventario.map((movimiento) => (
                      <tr
                        key={movimiento.idMovimiento}
                        className="border-b border-[#f1e7d8] hover:bg-cremaClaro"
                      >
                        <td className="px-3 py-3">
                          {formatearFecha(movimiento.fechaMovimiento)}
                        </td>

                        <td className="px-3 py-3">
                          <p className="font-bold">{movimiento.producto}</p>
                          <p className="text-xs text-gray-500">
                            {movimiento.sku || "Sin SKU"}
                          </p>
                        </td>

                        <td className="px-3 py-3">{movimiento.sucursal}</td>

                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${movimiento.tipoMovimiento === "ENTRADA"
                                ? "bg-green-100 text-green-700"
                                : movimiento.tipoMovimiento === "SALIDA"
                                  ? "bg-orange-100 text-orange-700"
                                  : "bg-blue-100 text-blue-700"
                              }`}
                          >
                            {movimiento.tipoMovimiento}
                          </span>
                        </td>

                        <td className="px-3 py-3 font-bold">
                          {movimiento.cantidad}
                        </td>

                        <td className="px-3 py-3">
                          {movimiento.stockAnterior}
                        </td>

                        <td className="px-3 py-3">
                          {movimiento.stockNuevo}
                        </td>

                        <td className="px-3 py-3">
                          {movimiento.referencia || movimiento.codigoPedido || "-"}
                        </td>

                        <td className="px-3 py-3">
                          {movimiento.trabajador || "Sistema"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-3 py-8 text-center text-gray-500"
                      >
                        No hay movimientos registrados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </>
    );
  }

  function renderReportesExcel() {
    const perfilActual = String(trabajador?.perfil || "").trim().toUpperCase();
    const esAdminReporte =
      perfilActual === "ADMINISTRADOR" || perfilActual.includes("ADMIN");
    const sucursalesReporte = configuracion?.sucursales || dashboardData?.sucursales || [];
    const reporteSeleccionado = reportesExcelDisponibles.find(
      (reporte) => reporte.valor === filtrosReporteExcel.tipoReporte
    );

    return (
      <section className="space-y-5">
        <div className="rounded-xl bg-white p-6 shadow-suave">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-dorado">
                RF6 - Reportes en Excel
              </p>
              <h1 className="mt-2 font-titulo text-4xl font-bold text-verde">
                Reportes de ventas
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-gray-600">
                Selecciona el tipo de reporte, rango de fechas y sucursal para descargar
                la información en un archivo Excel.
              </p>
            </div>

            <button
              type="button"
              onClick={descargarReporteExcel}
              disabled={cargandoReporteExcel}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-verde px-5 py-3 text-sm font-bold text-white hover:bg-verdeOscuro disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Download size={18} />
              {cargandoReporteExcel ? "Generando..." : "Descargar Excel"}
            </button>
          </div>
        </div>

        {errorReporteExcel && (
          <div className="rounded-xl bg-red-50 p-4 text-sm font-bold text-red-700">
            {errorReporteExcel}
          </div>
        )}

        <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <article className="rounded-xl bg-white p-6 shadow-suave">
            <h2 className="font-titulo text-2xl font-bold text-verde">
              Filtros del reporte
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              El rango de fechas permite consultar ventas por día, semana, mes o periodo personalizado.
            </p>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <Campo label="Tipo de reporte">
                <Select
                  value={filtrosReporteExcel.tipoReporte}
                  onChange={(valor) => actualizarFiltroReporteExcel("tipoReporte", valor)}
                >
                  {reportesExcelDisponibles.map((reporte) => (
                    <option key={reporte.valor} value={reporte.valor}>
                      {reporte.titulo}
                    </option>
                  ))}
                </Select>
              </Campo>

              {esAdminReporte && (
                <Campo label="Sucursal">
                  <Select
                    value={filtrosReporteExcel.idSucursal}
                    onChange={(valor) => actualizarFiltroReporteExcel("idSucursal", valor)}
                  >
                    <option value="TODOS">Todas las sucursales</option>
                    {sucursalesReporte.map((sucursal) => (
                      <option
                        key={sucursal.idSucursal || sucursal.id}
                        value={sucursal.idSucursal || sucursal.id}
                      >
                        {sucursal.nombre}
                      </option>
                    ))}
                  </Select>
                </Campo>
              )}

              <Campo label="Fecha de inicio">
                <Input
                  type="date"
                  value={filtrosReporteExcel.fechaInicio}
                  onChange={(valor) => actualizarFiltroReporteExcel("fechaInicio", valor)}
                />
              </Campo>

              <Campo label="Fecha de fin">
                <Input
                  type="date"
                  value={filtrosReporteExcel.fechaFin}
                  onChange={(valor) => actualizarFiltroReporteExcel("fechaFin", valor)}
                />
              </Campo>
            </div>

            <div className="mt-6 rounded-lg border border-[#eadcc9] bg-cremaClaro p-4">
              <div className="flex items-start gap-3">
                <FileSpreadsheet className="mt-1 text-verde" size={24} />
                <div>
                  <p className="font-bold text-verde">
                    {reporteSeleccionado?.titulo || "Reporte seleccionado"}
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    {reporteSeleccionado?.descripcion}
                  </p>
                </div>
              </div>
            </div>
          </article>

          <aside className="rounded-xl bg-white p-6 shadow-suave">
            <h3 className="font-titulo text-2xl font-bold text-verde">
              Reportes disponibles
            </h3>

            <div className="mt-5 space-y-3">
              {reportesExcelDisponibles.map((reporte, index) => (
                <button
                  type="button"
                  key={reporte.valor}
                  onClick={() => actualizarFiltroReporteExcel("tipoReporte", reporte.valor)}
                  className={`w-full rounded-lg border p-4 text-left text-sm transition ${
                    filtrosReporteExcel.tipoReporte === reporte.valor
                      ? "border-verde bg-cremaClaro text-verde"
                      : "border-[#eadcc9] hover:bg-cremaClaro"
                  }`}
                >
                  <p className="font-bold">
                    {index + 1}. {reporte.titulo}
                  </p>
                  <p className="mt-1 text-xs text-gray-600">{reporte.descripcion}</p>
                </button>
              ))}
            </div>
          </aside>
        </section>
      </section>
    );
  }

  function renderConfiguracion() {
    const datos = configuracion || {};

    return (
      <>
        {!["Pedidos", "Inventario", "Reportes"].includes(moduloActivo) && renderCabeceraConfiguracion()}

        {mensaje && (
          <div className="rounded-xl bg-green-50 p-4 text-sm font-bold text-green-700">
            {mensaje}
          </div>
        )}

        {errorConfig && (
          <div className="rounded-xl bg-red-50 p-4 text-sm font-bold text-red-700">
            {errorConfig}
          </div>
        )}

        {cargandoConfig && (
          <div className="rounded-xl bg-white p-5 shadow-suave">
            Cargando datos desde MySQL...
          </div>
        )}

        {configuracion && moduloActivo === "Configuracion" && renderResumenConfiguracion(datos)}
        {configuracion && moduloActivo === "Usuarios y roles" && renderUsuariosRoles(datos)}
        {configuracion && moduloActivo === "Perfiles y permisos" && renderPerfiles(datos)}
        {configuracion && moduloActivo === "Modulos" && renderModulos(datos)}
        {configuracion && moduloActivo === "Sucursales" && renderSucursales(datos)}
        {configuracion && moduloActivo === "Metodos de pago" && renderMetodosPago(datos)}

        {moduloActivo === "Pedidos" && renderPedidosAdmin()}
        {moduloActivo === "Inventario" && renderInventario()}
        {moduloActivo === "Reportes" && renderReportesExcel()}

        {configuracion && moduloActivo === "Productos" && renderProductos(datos)}
        {configuracion && moduloActivo === "Categorias" && renderCategorias(datos)}
        {configuracion && moduloActivo === "Clientes" && renderClientes(datos)}
      </>
    );
  }

  function renderFormularioModal() {
    if (!modal) return null;

    const tituloModo = modal.modo === "crear" ? "Crear" : "Editar";

    if (modal.tipo === "usuario") {
      const tituloModo = modal.modo === "crear" ? "Crear" : "Editar";

      const rolSeleccionado = (configuracion?.roles || []).find(
        (rol) => Number(rol.id) === Number(form.idRol)
      );

      const nombreRol = rolSeleccionado?.nombre?.trim().toUpperCase() || "";
      const esTrabajador = nombreRol === "TRABAJADOR";

      return (
        <ModalBase
          titulo={`${tituloModo} usuario`}
          subtitulo="Gestiona una cuenta de cliente o trabajador del sistema."
          onClose={cerrarModal}
        >
          <form onSubmit={guardarModal} className="grid gap-5 md:grid-cols-2">
            <Campo label="Rol">
              <Select value={form.idRol} onChange={cambiarRolUsuario}>
                {(configuracion?.roles || []).map((rol) => (
                  <option key={rol.id} value={rol.id}>
                    {rol.nombre}
                  </option>
                ))}
              </Select>
            </Campo>

            <Campo label="Estado">
              <Select
                value={form.estado}
                onChange={(valor) => actualizarForm("estado", valor)}
              >
                <option value={1}>Activo</option>
                <option value={0}>Inactivo</option>
              </Select>
            </Campo>

            <Campo label="Nombre completo">
              <Input
                value={form.nombreCompleto}
                onChange={(valor) => actualizarForm("nombreCompleto", valor)}
              />
            </Campo>

            <Campo label="Usuario">
              <Input
                value={form.usuario}
                onChange={(valor) => actualizarForm("usuario", valor)}
              />
            </Campo>

            <Campo label="Correo">
              <Input
                type="email"
                value={form.correo}
                onChange={(valor) => actualizarForm("correo", valor)}
              />
            </Campo>

            <Campo label="Teléfono">
              <Input
                value={form.telefono}
                onChange={(valor) => actualizarForm("telefono", valor)}
              />
            </Campo>

            {esTrabajador && (
              <>
                <Campo label="Perfil">
                  <Select
                    value={form.idPerfil}
                    onChange={(valor) => actualizarForm("idPerfil", valor)}
                  >
                    {(configuracion?.perfiles || []).map((perfilItem) => (
                      <option key={perfilItem.id} value={perfilItem.id}>
                        {perfilItem.nombre}
                      </option>
                    ))}
                  </Select>
                </Campo>

                <Campo label="Sucursal">
                  <Select
                    value={form.idSucursal}
                    onChange={(valor) => actualizarForm("idSucursal", valor)}
                  >
                    {(configuracion?.sucursales || []).map((sucursal) => (
                      <option key={sucursal.id} value={sucursal.id}>
                        {sucursal.nombre}
                      </option>
                    ))}
                  </Select>
                </Campo>

                <Campo label="Cargo">
                  <Input
                    value={form.cargo}
                    onChange={(valor) => actualizarForm("cargo", valor)}
                    placeholder="Ejemplo: Vendedor de tienda"
                  />
                </Campo>

                <Campo label="Fecha de ingreso">
                  <Input
                    type="date"
                    value={form.fechaIngreso}
                    onChange={(valor) => actualizarForm("fechaIngreso", valor)}
                  />
                </Campo>
              </>
            )}

            <Campo label={modal.modo === "crear" ? "Contraseña" : "Nueva contraseña opcional"}>
              <Input
                type="password"
                value={form.clave}
                onChange={(valor) => actualizarForm("clave", valor)}
                placeholder={
                  modal.modo === "crear"
                    ? "Ejemplo: 123456"
                    : "Dejar vacío para no cambiar"
                }
              />
            </Campo>

            <div className="flex justify-end gap-3 md:col-span-2">
              <button
                type="button"
                onClick={cerrarModal}
                className="rounded-md border border-[#eadcc9] px-5 py-3 font-bold"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={guardando}
                className="inline-flex items-center gap-2 rounded-md bg-verde px-5 py-3 font-bold text-white disabled:opacity-60"
              >
                <Save size={18} />
                {guardando ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </ModalBase>
      );
    }

    if (modal.tipo === "trabajador") {
      return (
        <ModalBase
          titulo={`${tituloModo} trabajador`}
          subtitulo="Crea o edita un usuario interno con perfil y sucursal."
          onClose={cerrarModal}
        >
          <form onSubmit={guardarModal} className="grid gap-5 md:grid-cols-2">
            <Campo label="Nombre completo">
              <Input value={form.nombreCompleto} onChange={(valor) => actualizarForm("nombreCompleto", valor)} />
            </Campo>

            <Campo label="Usuario">
              <Input value={form.usuario} onChange={(valor) => actualizarForm("usuario", valor)} />
            </Campo>

            <Campo label="Correo">
              <Input type="email" value={form.correo} onChange={(valor) => actualizarForm("correo", valor)} />
            </Campo>

            <Campo label="Teléfono">
              <Input value={form.telefono} onChange={(valor) => actualizarForm("telefono", valor)} />
            </Campo>

            <Campo label="Perfil">
              <Select value={form.idPerfil} onChange={(valor) => actualizarForm("idPerfil", valor)}>
                {(configuracion?.perfiles || []).map((perfilItem) => (
                  <option key={perfilItem.id} value={perfilItem.id}>
                    {perfilItem.nombre}
                  </option>
                ))}
              </Select>
            </Campo>

            <Campo label="Sucursal">
              <Select value={form.idSucursal} onChange={(valor) => actualizarForm("idSucursal", valor)}>
                {(configuracion?.sucursales || []).map((sucursal) => (
                  <option key={sucursal.id} value={sucursal.id}>
                    {sucursal.nombre}
                  </option>
                ))}
              </Select>
            </Campo>

            <Campo label="Cargo">
              <Input value={form.cargo} onChange={(valor) => actualizarForm("cargo", valor)} />
            </Campo>

            <Campo label="Fecha de ingreso">
              <Input type="date" value={form.fechaIngreso} onChange={(valor) => actualizarForm("fechaIngreso", valor)} />
            </Campo>

            <Campo label={modal.modo === "crear" ? "Contraseña" : "Nueva contraseña opcional"}>
              <Input
                type="password"
                value={form.clave}
                onChange={(valor) => actualizarForm("clave", valor)}
                placeholder={modal.modo === "crear" ? "Ejemplo: 123456" : "Dejar vacío para no cambiar"}
              />
            </Campo>

            <Campo label="Estado">
              <Select value={form.estado} onChange={(valor) => actualizarForm("estado", valor)}>
                <option value={1}>Activo</option>
                <option value={0}>Inactivo</option>
              </Select>
            </Campo>

            <div className="flex justify-end gap-3 md:col-span-2">
              <button type="button" onClick={cerrarModal} className="rounded-md border border-[#eadcc9] px-5 py-3 font-bold">
                Cancelar
              </button>
              <button type="submit" disabled={guardando} className="inline-flex items-center gap-2 rounded-md bg-verde px-5 py-3 font-bold text-white disabled:opacity-60">
                <Save size={18} />
                {guardando ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </ModalBase>
      );
    }

    if (modal.tipo === "perfil" || modal.tipo === "metodoPago") {
      const nombre = modal.tipo === "perfil" ? "perfil" : "método de pago";

      return (
        <ModalBase
          titulo={`${tituloModo} ${nombre}`}
          subtitulo="Completa los datos y guarda los cambios."
          onClose={cerrarModal}
        >
          <form onSubmit={guardarModal} className="grid gap-5">
            <Campo label="Nombre">
              <Input value={form.nombre} onChange={(valor) => actualizarForm("nombre", valor)} />
            </Campo>

            <Campo label="Descripción">
              <Input value={form.descripcion} onChange={(valor) => actualizarForm("descripcion", valor)} />
            </Campo>

            <Campo label="Estado">
              <Select value={form.estado} onChange={(valor) => actualizarForm("estado", valor)}>
                <option value={1}>Activo</option>
                <option value={0}>Inactivo</option>
              </Select>
            </Campo>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={cerrarModal} className="rounded-md border border-[#eadcc9] px-5 py-3 font-bold">
                Cancelar
              </button>
              <button type="submit" disabled={guardando} className="inline-flex items-center gap-2 rounded-md bg-verde px-5 py-3 font-bold text-white disabled:opacity-60">
                <Save size={18} />
                {guardando ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </ModalBase>
      );
    }

    if (modal.tipo === "modulo") {
      return (
        <ModalBase
          titulo={`${tituloModo} módulo`}
          subtitulo="Define opciones visibles en el menú administrativo."
          onClose={cerrarModal}
        >
          <form onSubmit={guardarModal} className="grid gap-5 md:grid-cols-2">
            <Campo label="Nombre">
              <Input value={form.nombre} onChange={(valor) => actualizarForm("nombre", valor)} />
            </Campo>

            <Campo label="Ruta">
              <Input value={form.ruta} onChange={(valor) => actualizarForm("ruta", valor)} placeholder="/admin/usuarios" />
            </Campo>

            <Campo label="Icono">
              <Input value={form.icono} onChange={(valor) => actualizarForm("icono", valor)} placeholder="users" />
            </Campo>

            <Campo label="Estado">
              <Select value={form.estado} onChange={(valor) => actualizarForm("estado", valor)}>
                <option value={1}>Activo</option>
                <option value={0}>Inactivo</option>
              </Select>
            </Campo>

            <div className="md:col-span-2">
              <Campo label="Descripción">
                <Input value={form.descripcion} onChange={(valor) => actualizarForm("descripcion", valor)} />
              </Campo>
            </div>

            <div className="flex justify-end gap-3 md:col-span-2">
              <button type="button" onClick={cerrarModal} className="rounded-md border border-[#eadcc9] px-5 py-3 font-bold">
                Cancelar
              </button>
              <button type="submit" disabled={guardando} className="inline-flex items-center gap-2 rounded-md bg-verde px-5 py-3 font-bold text-white disabled:opacity-60">
                <Save size={18} />
                {guardando ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </ModalBase>
      );
    }

    if (modal.tipo === "sucursal") {
      return (
        <ModalBase
          titulo={`${tituloModo} sucursal`}
          subtitulo="Registra o actualiza una sede de Don Mamino."
          onClose={cerrarModal}
        >
          <form onSubmit={guardarModal} className="grid gap-5 md:grid-cols-2">
            <Campo label="Nombre">
              <Input value={form.nombre} onChange={(valor) => actualizarForm("nombre", valor)} />
            </Campo>

            <Campo label="Distrito">
              <Input value={form.distrito} onChange={(valor) => actualizarForm("distrito", valor)} />
            </Campo>

            <Campo label="Dirección">
              <Input value={form.direccion} onChange={(valor) => actualizarForm("direccion", valor)} />
            </Campo>

            <Campo label="Teléfono">
              <Input value={form.telefono} onChange={(valor) => actualizarForm("telefono", valor)} />
            </Campo>

            <Campo label="Estado">
              <Select value={form.estado} onChange={(valor) => actualizarForm("estado", valor)}>
                <option value={1}>Activo</option>
                <option value={0}>Inactivo</option>
              </Select>
            </Campo>

            <div className="flex justify-end gap-3 md:col-span-2">
              <button type="button" onClick={cerrarModal} className="rounded-md border border-[#eadcc9] px-5 py-3 font-bold">
                Cancelar
              </button>
              <button type="submit" disabled={guardando} className="inline-flex items-center gap-2 rounded-md bg-verde px-5 py-3 font-bold text-white disabled:opacity-60">
                <Save size={18} />
                {guardando ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </ModalBase>
      );
    }


    if (modal.tipo === "cliente") {
      return (
        <ModalBase
          titulo={`${tituloModo} cliente`}
          subtitulo="Registra o actualiza los datos del cliente."
          onClose={cerrarModal}
        >
          <form onSubmit={guardarModal} className="grid gap-5 md:grid-cols-2">
            <Campo label="Nombre completo">
              <Input value={form.nombreCompleto} onChange={(valor) => actualizarForm("nombreCompleto", valor)} />
            </Campo>

            <Campo label="Usuario">
              <Input value={form.usuario} onChange={(valor) => actualizarForm("usuario", valor)} />
            </Campo>

            <Campo label="Correo">
              <Input type="email" value={form.correo} onChange={(valor) => actualizarForm("correo", valor)} />
            </Campo>

            <Campo label="Teléfono">
              <Input value={form.telefono} onChange={(valor) => actualizarForm("telefono", valor)} />
            </Campo>

            <Campo label={modal.modo === "crear" ? "Contraseña" : "Nueva contraseña opcional"}>
              <Input
                type="password"
                value={form.clave}
                onChange={(valor) => actualizarForm("clave", valor)}
                placeholder={modal.modo === "crear" ? "Ejemplo: 123456" : "Dejar vacío para no cambiar"}
              />
            </Campo>

            <Campo label="Fecha de nacimiento">
              <Input type="date" value={form.fechaNacimiento} onChange={(valor) => actualizarForm("fechaNacimiento", valor)} />
            </Campo>

            <Campo label="Dirección">
              <Input value={form.direccion} onChange={(valor) => actualizarForm("direccion", valor)} />
            </Campo>

            <Campo label="Referencia">
              <Input value={form.referencia} onChange={(valor) => actualizarForm("referencia", valor)} />
            </Campo>

            <Campo label="Estado">
              <Select value={form.estado} onChange={(valor) => actualizarForm("estado", valor)}>
                <option value={1}>Activo</option>
                <option value={0}>Inactivo</option>
              </Select>
            </Campo>

            <div className="flex justify-end gap-3 md:col-span-2">
              <button type="button" onClick={cerrarModal} className="rounded-md border border-[#eadcc9] px-5 py-3 font-bold">
                Cancelar
              </button>
              <button type="submit" disabled={guardando} className="inline-flex items-center gap-2 rounded-md bg-verde px-5 py-3 font-bold text-white disabled:opacity-60">
                <Save size={18} />
                {guardando ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </ModalBase>
      );
    }

    if (modal.tipo === "categoria") {
      return (
        <ModalBase
          titulo={`${tituloModo} categoría`}
          subtitulo="Las categorías aparecerán automáticamente en productos."
          onClose={cerrarModal}
        >
          <form onSubmit={guardarModal} className="grid gap-5">
            <Campo label="Nombre">
              <Input value={form.nombre} onChange={(valor) => actualizarForm("nombre", valor)} />
            </Campo>

            <Campo label="Descripción">
              <Input value={form.descripcion} onChange={(valor) => actualizarForm("descripcion", valor)} />
            </Campo>

            <Campo label="Estado">
              <Select value={form.estado} onChange={(valor) => actualizarForm("estado", valor)}>
                <option value={1}>Activo</option>
                <option value={0}>Inactivo</option>
              </Select>
            </Campo>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={cerrarModal} className="rounded-md border border-[#eadcc9] px-5 py-3 font-bold">
                Cancelar
              </button>
              <button type="submit" disabled={guardando} className="inline-flex items-center gap-2 rounded-md bg-verde px-5 py-3 font-bold text-white disabled:opacity-60">
                <Save size={18} />
                {guardando ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </ModalBase>
      );
    }

    if (modal.tipo === "producto") {
      function actualizarStock(index, campo, valor) {
        setForm((actual) => ({
          ...actual,
          stockPorSucursal: actual.stockPorSucursal.map((item, i) =>
            i === index
              ? {
                ...item,
                [campo]: valor,
              }
              : item
          ),
        }));
      }

      return (
        <ModalBase
          titulo={`${tituloModo} producto`}
          subtitulo="Registra producto, categoría, precios y stock por sucursal."
          onClose={cerrarModal}
        >
          <form onSubmit={guardarModal} className="grid gap-5 md:grid-cols-2">
            <Campo label="Categoría">
              <Select value={form.idCategoria} onChange={(valor) => actualizarForm("idCategoria", valor)}>
                {(configuracion?.categorias || []).map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </option>
                ))}
              </Select>
            </Campo>

            <Campo label="Estado">
              <Select value={form.estado} onChange={(valor) => actualizarForm("estado", valor)}>
                <option value="ACTIVO">Activo</option>
                <option value="INACTIVO">Inactivo</option>
              </Select>
            </Campo>

            <Campo label="Nombre">
              <Input value={form.nombre} onChange={(valor) => actualizarForm("nombre", valor)} />
            </Campo>

            <Campo label="SKU">
              <Input value={form.sku} onChange={(valor) => actualizarForm("sku", valor)} />
            </Campo>

            <Campo label="Precio">
              <Input type="number" value={form.precio} onChange={(valor) => actualizarForm("precio", valor)} />
            </Campo>

            <Campo label="Precio oferta">
              <Input type="number" value={form.precioOferta} onChange={(valor) => actualizarForm("precioOferta", valor)} />
            </Campo>

            <Campo label="Imagen del producto">
              <div className="space-y-3">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) => {
                    const archivo = event.target.files?.[0] || null;
                    actualizarForm("imagenArchivo", archivo);
                  }}
                  className="w-full rounded-md border border-[#eadcc9] bg-white px-4 py-3 outline-none focus:border-verde"
                />

                <input
                  type="text"
                  value={form.imagen || ""}
                  onChange={(event) => actualizarForm("imagen", event.target.value)}
                  placeholder="También puedes pegar una URL externa"
                  className="w-full rounded-md border border-[#eadcc9] px-4 py-3 outline-none focus:border-verde"
                />

                {(form.imagenArchivo || form.imagen) && (
                  <div className="overflow-hidden rounded-lg border border-[#eadcc9] bg-crema p-3">
                    <p className="mb-2 text-sm font-bold text-verde">Vista previa</p>

                    <img
                      src={
                        form.imagenArchivo
                          ? URL.createObjectURL(form.imagenArchivo)
                          : obtenerUrlImagen(form.imagen)
                      }
                      alt="Vista previa"
                      className="h-40 w-full rounded-md object-cover"
                    />
                  </div>
                )}
              </div>
            </Campo>

            <Campo label="Destacado">
              <Select value={form.destacado} onChange={(valor) => actualizarForm("destacado", Number(valor))}>
                <option value={1}>Sí</option>
                <option value={0}>No</option>
              </Select>
            </Campo>

            <div className="md:col-span-2">
              <Campo label="Descripción">
                <textarea
                  value={form.descripcion || ""}
                  onChange={(event) => actualizarForm("descripcion", event.target.value)}
                  className="h-24 w-full rounded-md border border-[#eadcc9] px-4 py-3 outline-none focus:border-verde"
                />
              </Campo>
            </div>

            <div className="md:col-span-2">
              <h3 className="mb-3 font-titulo text-xl font-bold text-verde">
                Stock por sucursal
              </h3>

              <div className="space-y-3">
                {(form.stockPorSucursal || []).map((item, index) => (
                  <div key={item.idSucursal} className="grid gap-3 rounded-lg border border-[#eadcc9] p-3 md:grid-cols-4">
                    <div className="font-bold">{item.sucursal}</div>

                    <Input
                      type="number"
                      value={item.stock}
                      onChange={(valor) => actualizarStock(index, "stock", Number(valor))}
                      placeholder="Stock"
                    />

                    <Input
                      type="number"
                      value={item.stockMinimo}
                      onChange={(valor) => actualizarStock(index, "stockMinimo", Number(valor))}
                      placeholder="Stock mínimo"
                    />

                    <Select
                      value={item.estado}
                      onChange={(valor) => actualizarStock(index, "estado", valor)}
                    >
                      <option value="DISPONIBLE">Disponible</option>
                      <option value="AGOTADO">Agotado</option>
                      <option value="INACTIVO">Inactivo</option>
                    </Select>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 md:col-span-2">
              <button type="button" onClick={cerrarModal} className="rounded-md border border-[#eadcc9] px-5 py-3 font-bold">
                Cancelar
              </button>
              <button type="submit" disabled={guardando} className="inline-flex items-center gap-2 rounded-md bg-verde px-5 py-3 font-bold text-white disabled:opacity-60">
                <Save size={18} />
                {guardando ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </ModalBase>
      );
    }

    return null;
  }

  function renderModalPermisos() {
    if (!modalPermisos) return null;

    return (
      <ModalBase
        titulo={`Permisos: ${modalPermisos.nombre}`}
        subtitulo="Marca qué acciones puede realizar este perfil por cada módulo."
        onClose={() => setModalPermisos(null)}
      >
        <form onSubmit={guardarPermisos}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-sm">
              <thead>
                <tr className="border-b border-[#eadcc9] bg-cremaClaro text-left">
                  <th className="px-3 py-3">Módulo</th>
                  <th className="px-3 py-3 text-center">Ver</th>
                  <th className="px-3 py-3 text-center">Crear</th>
                  <th className="px-3 py-3 text-center">Editar</th>
                  <th className="px-3 py-3 text-center">Eliminar</th>
                </tr>
              </thead>

              <tbody>
                {permisosForm.map((permiso, index) => (
                  <tr key={permiso.idModulo} className="border-b border-[#f1e7d8]">
                    <td className="px-3 py-3 font-bold">{permiso.modulo}</td>

                    {["puedeVer", "puedeCrear", "puedeEditar", "puedeEliminar"].map((campo) => (
                      <td key={campo} className="px-3 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={permiso[campo]}
                          onChange={() => cambiarPermiso(index, campo)}
                          className="h-5 w-5 accent-verde"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalPermisos(null)}
              className="rounded-md border border-[#eadcc9] px-5 py-3 font-bold"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={guardando}
              className="inline-flex items-center gap-2 rounded-md bg-verde px-5 py-3 font-bold text-white disabled:opacity-60"
            >
              <Save size={18} />
              {guardando ? "Guardando..." : "Guardar permisos"}
            </button>
          </div>
        </form>
      </ModalBase>
    );
  }


  function renderModalDetallePedidoAdmin() {
    if (!pedidoDetalleAdmin) return null;

    const puedeEditar = puedeEditarPedidos();

    return (
      <ModalBase
        titulo="Detalle del pedido"
        subtitulo={`Código: ${pedidoDetalleAdmin.codigoPedido}`}
        onClose={() => setPedidoDetalleAdmin(null)}
      >
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg bg-crema p-4">
              <p className="text-sm text-gray-600">Cliente</p>
              <p className="font-bold">{pedidoDetalleAdmin.cliente}</p>
              <p className="text-sm">{pedidoDetalleAdmin.correo}</p>
            </div>

            <div className="rounded-lg bg-crema p-4">
              <p className="text-sm text-gray-600">Estado</p>
              <span
                className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold ${claseEstadoPedido(
                  pedidoDetalleAdmin.estado
                )}`}
              >
                {textoEstadoPedido(pedidoDetalleAdmin.estado)}
              </span>
            </div>

            <div className="rounded-lg bg-crema p-4">
              <p className="text-sm text-gray-600">Sucursal</p>
              <p className="font-bold">{pedidoDetalleAdmin.sucursal}</p>
              <p className="text-sm">{pedidoDetalleAdmin.direccionSucursal}</p>
            </div>

            <div className="rounded-lg bg-crema p-4">
              <p className="text-sm text-gray-600">Método de pago</p>
              <p className="font-bold">{pedidoDetalleAdmin.metodoPago || "-"}</p>
              <p className="text-sm">{pedidoDetalleAdmin.estadoPago || "-"}</p>
            </div>
          </div>

          {puedeEditar && (
            <div className="rounded-lg border border-[#eadcc9] p-4">
              <p className="mb-2 font-bold text-verde">
                Cambiar estado del pedido
              </p>

              <select
                value={pedidoDetalleAdmin.estado}
                onChange={(event) =>
                  cambiarEstadoPedidoAdmin(
                    pedidoDetalleAdmin.idPedido,
                    event.target.value
                  )
                }
                className="w-full rounded-md border border-[#eadcc9] px-4 py-3 outline-none"
              >
                <option value="CONFIRMADO">Confirmado</option>
                <option value="EN_PREPARACION">En preparación</option>
                <option value="EN_CAMINO">En camino</option>
                <option value="ENTREGADO">Entregado</option>
                <option value="CANCELADO">Cancelado</option>
              </select>
            </div>
          )}

          <div className="rounded-lg border border-[#eadcc9] p-4">
            <h3 className="font-titulo text-2xl font-bold text-verde">
              Productos comprados
            </h3>

            <div className="mt-4 space-y-4">
              {(pedidoDetalleAdmin.productos || []).map((producto) => (
                <div
                  key={producto.idPedidoDetalle}
                  className="flex gap-4 border-b border-[#eadcc9] pb-4 last:border-b-0"
                >
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-crema">
                    {producto.imagen ? (
                      <img
                        src={obtenerUrlImagen(producto.imagen)}
                        alt={producto.nombre}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-gray-500">
                        Sin imagen
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <p className="font-bold text-verde">{producto.nombre}</p>
                    <p className="text-sm text-gray-600">
                      {producto.descripcion}
                    </p>
                    <p className="mt-1 text-sm">
                      Cantidad: {producto.cantidad}
                    </p>
                    <p className="text-sm">
                      Precio unitario: {formatearPrecio(producto.precioUnitario)}
                    </p>
                  </div>

                  <p className="font-bold text-verde">
                    {formatearPrecio(producto.subtotal)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[#eadcc9] p-4">
            <h3 className="font-titulo text-2xl font-bold text-verde">
              Entrega
            </h3>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <p>
                <strong>Tipo:</strong>{" "}
                {pedidoDetalleAdmin.tipoEntrega === "RECOJO_TIENDA"
                  ? "Recojo en tienda"
                  : "Envío a domicilio"}
              </p>

              <p>
                <strong>Fecha entrega:</strong>{" "}
                {formatearFecha(pedidoDetalleAdmin.fechaEntrega)}
              </p>

              <p className="md:col-span-2">
                <strong>Dirección:</strong>{" "}
                {pedidoDetalleAdmin.direccionEntrega || "-"}
              </p>

              <p className="md:col-span-2">
                <strong>Referencia:</strong>{" "}
                {pedidoDetalleAdmin.referencia || "-"}
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-crema p-4">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <strong>{formatearPrecio(pedidoDetalleAdmin.subtotal)}</strong>
            </div>

            <div className="mt-2 flex justify-between">
              <span>Costo de envío</span>
              <strong>{formatearPrecio(pedidoDetalleAdmin.costoEnvio)}</strong>
            </div>

            <div className="mt-2 flex justify-between">
              <span>Descuento</span>
              <strong>{formatearPrecio(pedidoDetalleAdmin.descuento)}</strong>
            </div>

            <div className="mt-4 flex justify-between border-t border-[#eadcc9] pt-4 text-xl">
              <span className="font-bold">Total</span>
              <strong className="text-verde">
                {formatearPrecio(pedidoDetalleAdmin.total)}
              </strong>
            </div>
          </div>
        </div>
      </ModalBase>
    );
  }

  function renderModalMovimientoInventario() {
    if (!modalMovimiento) return null;

    const esAjuste = formMovimiento.tipoMovimiento === "AJUSTE";

    return (
      <ModalBase
        titulo={`${formMovimiento.tipoMovimiento} de inventario`}
        subtitulo={`${modalMovimiento.producto} - ${modalMovimiento.sucursal}`}
        onClose={cerrarModalMovimiento}
      >
        <form onSubmit={guardarMovimientoInventario} className="space-y-5">
          <div className="rounded-lg bg-crema p-4">
            <p className="text-sm text-gray-600">Stock actual</p>
            <p className="font-titulo text-3xl font-bold text-verde">
              {modalMovimiento.stock}
            </p>
          </div>

          {!esAjuste ? (
            <Campo label="Cantidad">
              <Input
                type="number"
                value={formMovimiento.cantidad}
                onChange={(valor) => actualizarMovimiento("cantidad", valor)}
                placeholder="Ingrese cantidad"
              />
            </Campo>
          ) : (
            <Campo label="Nuevo stock">
              <Input
                type="number"
                value={formMovimiento.stockNuevo}
                onChange={(valor) => actualizarMovimiento("stockNuevo", valor)}
                placeholder="Ingrese el nuevo stock"
              />
            </Campo>
          )}

          <Campo label="Motivo">
            <Input
              value={formMovimiento.motivo}
              onChange={(valor) => actualizarMovimiento("motivo", valor)}
              placeholder="Ejemplo: compra, merma, corrección"
            />
          </Campo>

          <Campo label="Referencia">
            <Input
              value={formMovimiento.referencia}
              onChange={(valor) => actualizarMovimiento("referencia", valor)}
              placeholder="Ejemplo: FACT-001, GUIA-002"
            />
          </Campo>

          <Campo label="Observación">
            <Input
              value={formMovimiento.observacion}
              onChange={(valor) => actualizarMovimiento("observacion", valor)}
              placeholder="Detalle adicional"
            />
          </Campo>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={cerrarModalMovimiento}
              className="rounded-md border border-[#eadcc9] px-5 py-3 font-bold"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={guardandoMovimiento}
              className="inline-flex items-center gap-2 rounded-md bg-verde px-5 py-3 font-bold text-white disabled:opacity-60"
            >
              <Save size={18} />
              {guardandoMovimiento ? "Guardando..." : "Guardar movimiento"}
            </button>
          </div>
        </form>
      </ModalBase>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf2] text-[#142826]">
      <aside className="admin-sidebar bg-verde text-white">
        <div className="px-8 py-7 text-center">
          <img
            src={logo}
            alt="Don Mamino"
            className="admin-sidebar-logo mx-auto h-16 w-auto"
          />
          <p className="mt-2 font-semibold">{perfilTexto}</p>
        </div>

        <nav className="flex-1 space-y-2 px-4">
          {opcionesMenuPrincipal.map((item) => {
            const nombreModulo = item.nombre;
            const Icon = iconosMenu[nombreModulo] || House;
            const esConfiguracion = nombreModulo === "Configuracion";
            const activo = esConfiguracion
              ? moduloConfigActivo
              : moduloActivo === nombreModulo;

            return (
              <div key={nombreModulo}>
                <button
                  type="button"
                  onClick={() => {
                    if (esConfiguracion) {
                      setConfiguracionAbierta((abierta) => !abierta);
                      setModuloActivo(
                        submodulosConfiguracion[0]?.nombre || "Configuracion"
                      );
                      return;
                    }

                    setModuloActivo(nombreModulo);
                  }}
                  className={`flex w-full items-center justify-between rounded-md px-4 py-3 text-left font-semibold ${activo ? "bg-crema text-verde" : "text-white hover:bg-white/10"
                    }`}
                >
                  <span className="flex items-center gap-4">
                    <Icon size={23} strokeWidth={1.8} />
                    {nombreModulo}
                  </span>

                  {["Pedidos", "Productos", "Reportes", "Configuracion"].includes(
                    nombreModulo
                  ) && (
                      <ChevronDown
                        size={18}
                        className={
                          esConfiguracion && configuracionAbierta
                            ? "rotate-180 transition"
                            : "transition"
                        }
                      />
                    )}
                </button>

                {esConfiguracion &&
                  configuracionAbierta &&
                  submodulosConfiguracion.length > 0 && (
                    <div className="mt-2 space-y-1 pl-6">
                      {submodulosConfiguracion.map((submodulo) => {
                        const SubIcon = iconosMenu[submodulo.nombre] || Settings;
                        const subActivo = moduloActivo === submodulo.nombre;

                        return (
                          <button
                            key={submodulo.nombre}
                            type="button"
                            onClick={() => {
                              setModuloActivo(submodulo.nombre);
                              setBusqueda("");
                              setMensaje("");
                              setErrorConfig("");
                            }}
                            className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-semibold ${subActivo
                              ? "bg-white/15 text-white"
                              : "text-white/85 hover:bg-white/10 hover:text-white"
                              }`}
                          >
                            <SubIcon size={19} strokeWidth={1.8} />
                            {submodulo.nombre}
                          </button>
                        );
                      })}
                    </div>
                  )}
              </div>
            );
          })}
        </nav>

        <div className="mx-7 border-t border-white/20 py-7">
          <button
            type="button"
            onClick={cerrarSesion}
            className="flex items-center gap-4 font-semibold"
          >
            <LogOut size={24} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="admin-content">
        <header className="admin-topbar flex items-center justify-between border-b border-[#eadcc9] bg-white px-8">
          <button type="button" className="text-verde">
            <Menu size={28} />
          </button>

          <div className="flex items-center gap-8">
            <div className="relative text-verde">
              <Bell size={28} />
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-verde text-xs font-bold text-white">
                3
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#eadcc9] font-bold text-verde">
                {inicialTrabajador}
              </div>

              <div>
                <p className="font-bold">{nombreTrabajador}</p>
                <p className="text-sm text-gray-600">{correoTrabajador}</p>
              </div>

              <ChevronDown className="text-verde" size={20} />
            </div>
          </div>
        </header>

        <main className="admin-main mx-auto max-w-[1510px] space-y-5 p-7">
          {moduloActivo === "Dashboard" && renderDashboard()}

          {moduloGestionActivo && renderConfiguracion()}

          {!["Dashboard"].includes(moduloActivo) && !moduloGestionActivo && (
            <section className="rounded-xl bg-white p-8 shadow-suave">
              <h1 className="font-titulo text-3xl font-bold text-verde">
                {moduloActivo}
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                Este módulo ya está habilitado por permisos. Falta construir su pantalla de gestión.
              </p>
            </section>
          )}
        </main>


      </div>

      {renderFormularioModal()}
      {renderModalPermisos()}
      {renderModalDetallePedidoAdmin()}
      {renderModalMovimientoInventario()}
    </div>
  );
}

export default AdminDashboard;