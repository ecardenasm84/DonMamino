import { useEffect, useMemo, useState } from "react";
import {
    ArrowLeft,
    CakeSlice,
    Check,
    Gift,
    Lock,
    MessageSquareText,
    Palette,
    ShoppingCart,
    User,
} from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Header from "../components/layout/Header";
import api from "../services/api";
import { formatearPrecio, obtenerInicial } from "../utils/funciones";

function OpcionCard({ opcion, seleccionada, onClick }) {
    return (
        <button
            type="button"
            onClick={() => onClick(opcion)}
            className={`relative w-full min-w-0 overflow-hidden rounded-lg border p-4 text-left transition hover:shadow-md ${seleccionada
                    ? "border-verde bg-green-50"
                    : "border-[#eadcc9] bg-white hover:bg-crema"
                }`}
        >
            {seleccionada && (
                <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-verde text-white">
                    <Check size={15} />
                </span>
            )}

            {opcion.imagen ? (
                <img
                    src={opcion.imagen}
                    alt={opcion.nombre}
                    className="mb-3 h-24 w-full rounded-md object-cover sm:h-28"
                />
            ) : (
                <div className="mb-3 flex h-20 w-full items-center justify-center rounded-md bg-crema text-verde sm:h-24">
                    <CakeSlice size={32} />
                </div>
            )}

            <h3 className="break-words font-bold">{opcion.nombre}</h3>

            {opcion.descripcion && (
                <p className="mt-1 break-words text-xs text-gray-600">
                    {opcion.descripcion}
                </p>
            )}

            {Number(opcion.precioAdicional) > 0 && (
                <p className="mt-2 text-sm font-bold text-verde">
                    {formatearPrecio(opcion.precioAdicional)}
                </p>
            )}
        </button>
    );
}

function Pasos({ paso }) {
    const pasos = ["Diseño", "Rellenos", "Decoración", "Mensaje", "Resumen"];

    return (
        <div className="mb-7 w-full overflow-x-auto pb-2">
            <div className="flex min-w-max items-center gap-3 pr-2">
                {pasos.map((nombre, index) => {
                    const numero = index + 1;
                    const activo = paso === numero;
                    const completo = paso > numero;

                    return (
                        <div key={nombre} className="flex shrink-0 items-center">
                            <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${activo || completo
                                        ? "bg-verde text-white"
                                        : "bg-gray-200 text-gray-500"
                                    }`}
                            >
                                {completo ? <Check size={16} /> : numero}
                            </div>

                            <span
                                className={`ml-2 whitespace-nowrap text-xs font-semibold ${activo ? "text-verde" : "text-gray-500"
                                    }`}
                            >
                                {nombre}
                            </span>

                            {index < pasos.length - 1 && (
                                <div className="mx-3 h-px w-8 shrink-0 border-t border-dashed border-gray-300 sm:w-12" />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function PersonalizarPastel() {
    const navigate = useNavigate();

    const clienteGuardado = localStorage.getItem("cliente");

    if (!clienteGuardado) {
        return <Navigate to="/login" replace />;
    }

    const cliente = JSON.parse(clienteGuardado);
    const idUsuario = cliente.id || cliente.idUsuario || cliente.id_usuario;

    const [paso, setPaso] = useState(1);

    const [opciones, setOpciones] = useState({
        formas: [],
        tamanos: [],
        saboresMasa: [],
        rellenos: [],
        decoraciones: [],
        coloresDecoracion: [],
        coloresMensaje: [],
        ubicacionesMensaje: [],
    });

    const [sucursales, setSucursales] = useState([]);
    const [idSucursal, setIdSucursal] = useState("");

    const [seleccion, setSeleccion] = useState({
        forma: null,
        tamano: null,
        saborMasa: null,
        relleno: null,
        decoracion: null,
        colorDecoracion: null,
        mensaje: "",
        colorMensaje: null,
        ubicacionMensaje: null,
    });

    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);

    useEffect(() => {
        cargarDatos();
    }, []);

    async function cargarDatos() {
        try {
            const [resOpciones, resSucursales] = await Promise.all([
                api.get("/personalizacion/opciones"),
                api.get("/productos/sucursales"),
            ]);

            const dataOpciones = resOpciones.data;
            const listaSucursales = resSucursales.data || [];

            setOpciones(dataOpciones);
            setSucursales(listaSucursales);

            if (listaSucursales.length > 0) {
                setIdSucursal(String(listaSucursales[0].idSucursal));
            }

            setSeleccion((actual) => ({
                ...actual,
                forma: dataOpciones.formas?.[0] || null,
                tamano:
                    dataOpciones.tamanos?.[1] ||
                    dataOpciones.tamanos?.[0] ||
                    null,
                saborMasa: dataOpciones.saboresMasa?.[0] || null,
                relleno: dataOpciones.rellenos?.[0] || null,
                decoracion: dataOpciones.decoraciones?.[0] || null,
                colorDecoracion:
                    dataOpciones.coloresDecoracion?.[1] ||
                    dataOpciones.coloresDecoracion?.[0] ||
                    null,
                colorMensaje:
                    dataOpciones.coloresMensaje?.[1] ||
                    dataOpciones.coloresMensaje?.[0] ||
                    null,
                ubicacionMensaje: dataOpciones.ubicacionesMensaje?.[0] || null,
            }));
        } catch (err) {
            console.error(err);
            setError("No se pudieron cargar las opciones de personalización");
        }
    }

    const precioEstimado = useMemo(() => {
        return (
            Number(seleccion.forma?.precioAdicional || 0) +
            Number(seleccion.tamano?.precioAdicional || 0) +
            Number(seleccion.saborMasa?.precioAdicional || 0) +
            Number(seleccion.relleno?.precioAdicional || 0) +
            Number(seleccion.decoracion?.precioAdicional || 0) +
            Number(seleccion.colorDecoracion?.precioAdicional || 0) +
            Number(seleccion.colorMensaje?.precioAdicional || 0)
        );
    }, [seleccion]);

    function actualizarSeleccion(campo, valor) {
        setSeleccion((actual) => ({
            ...actual,
            [campo]: valor,
        }));
    }

    function validarPaso() {
        if (paso === 1) {
            if (!seleccion.forma || !seleccion.tamano || !seleccion.saborMasa) {
                setError("Completa forma, tamaño y sabor de masa");
                return false;
            }
        }

        if (paso === 2 && !seleccion.relleno) {
            setError("Selecciona un relleno");
            return false;
        }

        if (paso === 3) {
            if (!seleccion.decoracion || !seleccion.colorDecoracion) {
                setError("Selecciona decoración y color predominante");
                return false;
            }
        }

        if (paso === 4) {
            if (!seleccion.colorMensaje || !seleccion.ubicacionMensaje) {
                setError("Selecciona color y ubicación del mensaje");
                return false;
            }

            if (seleccion.mensaje.length > 80) {
                setError("El mensaje debe tener máximo 80 caracteres");
                return false;
            }
        }

        setError("");
        return true;
    }

    function siguiente() {
        if (!validarPaso()) return;
        setPaso((actual) => Math.min(actual + 1, 5));
    }

    function volver() {
        setError("");
        setPaso((actual) => Math.max(actual - 1, 1));
    }

    async function agregarAlCarrito() {
        try {
            setCargando(true);
            setError("");
            setMensaje("");

            if (!idSucursal) {
                setError("Selecciona una sucursal");
                return;
            }

            await api.post("/personalizacion/agregar-carrito", {
                idUsuario,
                idSucursal: Number(idSucursal),
                precioEstimado,
                personalizacion: {
                    ...seleccion,
                    precioEstimado,
                },
            });

            window.dispatchEvent(new Event("carrito-actualizado"));

            setMensaje("Pastel personalizado agregado al carrito");

            setTimeout(() => {
                navigate("/carrito");
            }, 1200);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.mensaje ||
                "No se pudo agregar el pastel personalizado al carrito"
            );
        } finally {
            setCargando(false);
        }
    }

    return (
        <div className="min-h-screen overflow-x-hidden bg-cremaClaro text-verde">
            <Header />

            <main className="mx-auto w-full max-w-7xl overflow-x-hidden px-3 py-5 sm:px-6 sm:py-8">
                <section className="grid w-full min-w-0 gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
                    <aside className="w-full min-w-0 overflow-hidden rounded-lg bg-white shadow-suave">
                        <div className="px-5 py-6 text-center sm:px-6 sm:py-7">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-crema text-2xl font-bold text-verde">
                                {obtenerInicial(cliente.nombreCompleto)}
                            </div>

                            <h2 className="mt-4 break-words font-bold">
                                {cliente.nombreCompleto}
                            </h2>

                            <p className="break-all text-sm text-gray-600">
                                {cliente.correo}
                            </p>

                            <Link
                                to="/perfil"
                                className="mt-3 inline-block text-sm font-semibold underline"
                            >
                                Ver mi perfil
                            </Link>
                        </div>

                        <nav className="space-y-2 p-3 text-sm font-semibold text-[#243b39]">
                            <Link
                                to="/perfil"
                                className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-left hover:bg-crema"
                            >
                                <User size={18} className="shrink-0" />
                                <span>Información personal</span>
                            </Link>

                            <Link
                                to="/perfil"
                                className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-left hover:bg-crema"
                            >
                                <Lock size={18} className="shrink-0" />
                                <span>Cambiar contraseña</span>
                            </Link>

                            <Link
                                to="/mis-pedidos"
                                className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-left hover:bg-crema"
                            >
                                <Gift size={18} className="shrink-0" />
                                <span>Mis pedidos</span>
                            </Link>

                            <Link
                                to="/personalizar"
                                className="flex w-full items-center gap-3 rounded-md bg-[#f7ead7] px-4 py-3 text-left text-verde"
                            >
                                <CakeSlice size={18} className="shrink-0" />
                                <span>Personalizar pedido</span>
                            </Link>
                        </nav>
                    </aside>

                    <section className="w-full min-w-0">
                        <div className="mb-6 flex w-full min-w-0 flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                            <div className="min-w-0">
                                <h1 className="font-titulo text-3xl font-bold leading-tight sm:text-4xl">
                                    Personalizar tu pastel
                                </h1>

                                <p className="mt-2 text-sm text-gray-600">
                                    Crea un pastel único para esa ocasión especial.
                                </p>
                            </div>

                            <label className="w-full lg:w-72">
                                <span className="mb-2 block text-sm font-semibold">
                                    Sucursal
                                </span>

                                <select
                                    value={idSucursal}
                                    onChange={(event) =>
                                        setIdSucursal(event.target.value)
                                    }
                                    className="w-full rounded-md border border-[#eadcc9] bg-white px-4 py-3 text-sm outline-none"
                                >
                                    {sucursales.map((sucursal) => (
                                        <option
                                            key={sucursal.idSucursal}
                                            value={sucursal.idSucursal}
                                        >
                                            {sucursal.nombre}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        <Pasos paso={paso} />

                        {error && (
                            <p className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                                {error}
                            </p>
                        )}

                        {mensaje && (
                            <p className="mb-5 rounded-md bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                                {mensaje}
                            </p>
                        )}

                        <section className="grid w-full min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-7">
                            <div className="w-full min-w-0 overflow-hidden rounded-lg bg-white p-4 shadow-suave sm:p-6">
                                {paso === 1 && (
                                    <>
                                        <h2 className="font-titulo text-2xl font-bold leading-tight">
                                            Diseño del pastel
                                        </h2>

                                        <p className="mb-5 text-sm text-gray-600">
                                            Selecciona forma, tamaño y sabor de masa.
                                        </p>

                                        <h3 className="mb-3 font-bold">Forma</h3>

                                        <div className="mb-6 grid w-full min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                            {opciones.formas.map((opcion) => (
                                                <OpcionCard
                                                    key={opcion.idOpcion}
                                                    opcion={opcion}
                                                    seleccionada={
                                                        seleccion.forma?.idOpcion ===
                                                        opcion.idOpcion
                                                    }
                                                    onClick={(valor) =>
                                                        actualizarSeleccion("forma", valor)
                                                    }
                                                />
                                            ))}
                                        </div>

                                        <h3 className="mb-3 font-bold">Tamaño</h3>

                                        <div className="mb-6 grid w-full min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-4">
                                            {opciones.tamanos.map((opcion) => (
                                                <OpcionCard
                                                    key={opcion.idOpcion}
                                                    opcion={opcion}
                                                    seleccionada={
                                                        seleccion.tamano?.idOpcion ===
                                                        opcion.idOpcion
                                                    }
                                                    onClick={(valor) =>
                                                        actualizarSeleccion("tamano", valor)
                                                    }
                                                />
                                            ))}
                                        </div>

                                        <h3 className="mb-3 font-bold">Sabor de masa</h3>

                                        <div className="grid w-full min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-3">
                                            {opciones.saboresMasa.map((opcion) => (
                                                <button
                                                    key={opcion.idOpcion}
                                                    type="button"
                                                    onClick={() =>
                                                        actualizarSeleccion(
                                                            "saborMasa",
                                                            opcion
                                                        )
                                                    }
                                                    className={`w-full rounded-md border px-4 py-3 text-left ${seleccion.saborMasa?.idOpcion ===
                                                            opcion.idOpcion
                                                            ? "border-verde bg-green-50"
                                                            : "border-[#eadcc9]"
                                                        }`}
                                                >
                                                    {opcion.nombre}
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}

                                {paso === 2 && (
                                    <>
                                        <h2 className="font-titulo text-2xl font-bold leading-tight">
                                            Rellenos del pastel
                                        </h2>

                                        <p className="mb-5 text-sm text-gray-600">
                                            Elige el relleno que más te guste.
                                        </p>

                                        <div className="grid w-full min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                            {opciones.rellenos.map((opcion) => (
                                                <OpcionCard
                                                    key={opcion.idOpcion}
                                                    opcion={opcion}
                                                    seleccionada={
                                                        seleccion.relleno?.idOpcion ===
                                                        opcion.idOpcion
                                                    }
                                                    onClick={(valor) =>
                                                        actualizarSeleccion("relleno", valor)
                                                    }
                                                />
                                            ))}
                                        </div>
                                    </>
                                )}

                                {paso === 3 && (
                                    <>
                                        <h2 className="font-titulo text-2xl font-bold leading-tight">
                                            Decoración del pastel
                                        </h2>

                                        <p className="mb-5 text-sm text-gray-600">
                                            Selecciona decoración y color predominante.
                                        </p>

                                        <div className="mb-6 grid w-full min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                            {opciones.decoraciones.map((opcion) => (
                                                <OpcionCard
                                                    key={opcion.idOpcion}
                                                    opcion={opcion}
                                                    seleccionada={
                                                        seleccion.decoracion?.idOpcion ===
                                                        opcion.idOpcion
                                                    }
                                                    onClick={(valor) =>
                                                        actualizarSeleccion(
                                                            "decoracion",
                                                            valor
                                                        )
                                                    }
                                                />
                                            ))}
                                        </div>

                                        <h3 className="mb-3 font-bold">
                                            Color predominante
                                        </h3>

                                        <div className="grid w-full min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-4">
                                            {opciones.coloresDecoracion.map(
                                                (opcion) => (
                                                    <button
                                                        key={opcion.idOpcion}
                                                        type="button"
                                                        onClick={() =>
                                                            actualizarSeleccion(
                                                                "colorDecoracion",
                                                                opcion
                                                            )
                                                        }
                                                        className={`w-full rounded-md border px-4 py-3 text-left ${seleccion.colorDecoracion
                                                                ?.idOpcion ===
                                                                opcion.idOpcion
                                                                ? "border-verde bg-green-50"
                                                                : "border-[#eadcc9]"
                                                            }`}
                                                    >
                                                        {opcion.nombre}
                                                    </button>
                                                )
                                            )}
                                        </div>
                                    </>
                                )}

                                {paso === 4 && (
                                    <>
                                        <h2 className="font-titulo text-2xl font-bold leading-tight">
                                            Mensaje en tu pastel
                                        </h2>

                                        <p className="mb-5 text-sm text-gray-600">
                                            Agrega un mensaje personalizado.
                                        </p>

                                        <label className="block">
                                            <span className="mb-2 block font-bold">
                                                Escribe tu mensaje
                                            </span>

                                            <textarea
                                                value={seleccion.mensaje}
                                                onChange={(event) =>
                                                    actualizarSeleccion(
                                                        "mensaje",
                                                        event.target.value
                                                    )
                                                }
                                                maxLength={80}
                                                className="h-32 w-full resize-none rounded-md border border-[#eadcc9] px-4 py-3 outline-none focus:border-verde"
                                                placeholder="Ejemplo: Feliz cumpleaños, mamá 💕"
                                            />

                                            <p className="mt-1 text-right text-xs text-gray-500">
                                                {seleccion.mensaje.length}/80
                                            </p>
                                        </label>

                                        <h3 className="mb-3 mt-5 font-bold">
                                            Color del mensaje
                                        </h3>

                                        <div className="mb-6 grid w-full min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-4">
                                            {opciones.coloresMensaje.map((opcion) => (
                                                <button
                                                    key={opcion.idOpcion}
                                                    type="button"
                                                    onClick={() =>
                                                        actualizarSeleccion(
                                                            "colorMensaje",
                                                            opcion
                                                        )
                                                    }
                                                    className={`w-full rounded-md border px-4 py-3 text-left ${seleccion.colorMensaje
                                                            ?.idOpcion ===
                                                            opcion.idOpcion
                                                            ? "border-verde bg-green-50"
                                                            : "border-[#eadcc9]"
                                                        }`}
                                                >
                                                    {opcion.nombre}
                                                </button>
                                            ))}
                                        </div>

                                        <h3 className="mb-3 font-bold">
                                            Ubicación del mensaje
                                        </h3>

                                        <div className="grid w-full min-w-0 gap-3 md:grid-cols-2">
                                            {opciones.ubicacionesMensaje.map(
                                                (opcion) => (
                                                    <button
                                                        key={opcion.idOpcion}
                                                        type="button"
                                                        onClick={() =>
                                                            actualizarSeleccion(
                                                                "ubicacionMensaje",
                                                                opcion
                                                            )
                                                        }
                                                        className={`w-full rounded-md border px-4 py-4 text-left ${seleccion
                                                                .ubicacionMensaje
                                                                ?.idOpcion ===
                                                                opcion.idOpcion
                                                                ? "border-verde bg-green-50"
                                                                : "border-[#eadcc9]"
                                                            }`}
                                                    >
                                                        {opcion.nombre}
                                                    </button>
                                                )
                                            )}
                                        </div>
                                    </>
                                )}

                                {paso === 5 && (
                                    <>
                                        <h2 className="font-titulo text-2xl font-bold leading-tight">
                                            Resumen de tu personalización
                                        </h2>

                                        <p className="mb-5 text-sm text-gray-600">
                                            Revisa los detalles antes de agregarlo al carrito.
                                        </p>

                                        <div className="space-y-4">
                                            <ResumenItem
                                                icon={<CakeSlice size={22} />}
                                                titulo="Diseño"
                                                texto={`Forma: ${seleccion.forma?.nombre || "-"
                                                    } | Tamaño: ${seleccion.tamano?.nombre || "-"
                                                    }`}
                                            />

                                            <ResumenItem
                                                icon={<Gift size={22} />}
                                                titulo="Relleno"
                                                texto={seleccion.relleno?.nombre || "-"}
                                            />

                                            <ResumenItem
                                                icon={<Palette size={22} />}
                                                titulo="Decoración"
                                                texto={`${seleccion.decoracion?.nombre || "-"
                                                    } | Color: ${seleccion.colorDecoracion?.nombre ||
                                                    "-"
                                                    }`}
                                            />

                                            <ResumenItem
                                                icon={<MessageSquareText size={22} />}
                                                titulo="Mensaje"
                                                texto={
                                                    seleccion.mensaje
                                                        ? `${seleccion.mensaje} | ${seleccion.ubicacionMensaje
                                                            ?.nombre || "-"
                                                        }`
                                                        : "Sin mensaje"
                                                }
                                            />

                                            <ResumenItem
                                                icon={<CakeSlice size={22} />}
                                                titulo="Sabor de masa"
                                                texto={
                                                    seleccion.saborMasa?.nombre || "-"
                                                }
                                            />
                                        </div>
                                    </>
                                )}

                                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-between">
                                    {paso > 1 ? (
                                        <button
                                            type="button"
                                            onClick={volver}
                                            className="flex w-full items-center justify-center gap-2 rounded-md border border-verde px-5 py-3 font-semibold text-verde sm:w-auto"
                                        >
                                            <ArrowLeft size={18} />
                                            Volver
                                        </button>
                                    ) : (
                                        <div className="hidden sm:block" />
                                    )}

                                    {paso < 5 ? (
                                        <button
                                            type="button"
                                            onClick={siguiente}
                                            className="w-full rounded-md bg-verde px-6 py-3 font-semibold text-white hover:bg-verdeOscuro sm:w-auto"
                                        >
                                            Continuar
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={agregarAlCarrito}
                                            disabled={cargando}
                                            className="flex w-full items-center justify-center gap-2 rounded-md bg-verde px-6 py-3 font-semibold text-white hover:bg-verdeOscuro disabled:opacity-60 sm:w-auto"
                                        >
                                            <ShoppingCart size={18} />
                                            {cargando
                                                ? "Agregando..."
                                                : "Agregar al carrito"}
                                        </button>
                                    )}
                                </div>
                            </div>

                            <aside className="w-full min-w-0 rounded-lg bg-white p-4 shadow-suave sm:p-6 lg:sticky lg:top-6 lg:self-start">
                                <h2 className="mb-4 font-titulo text-xl font-bold">
                                    Vista previa
                                </h2>

                                <div className="mb-5 flex h-48 items-center justify-center rounded-lg bg-crema px-4 text-center text-verde sm:h-56">
                                    <div className="min-w-0">
                                        <CakeSlice
                                            className="mx-auto mb-3"
                                            size={58}
                                        />

                                        <p className="font-bold">
                                            Pastel personalizado
                                        </p>

                                        {seleccion.mensaje && (
                                            <p className="mt-2 break-words text-sm italic">
                                                “{seleccion.mensaje}”
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <h3 className="mb-3 font-bold">
                                    Resumen de tu pastel
                                </h3>

                                <div className="space-y-2 text-sm">
                                    <ResumenLinea
                                        label="Forma"
                                        value={seleccion.forma?.nombre}
                                    />

                                    <ResumenLinea
                                        label="Tamaño"
                                        value={seleccion.tamano?.nombre}
                                    />

                                    <ResumenLinea
                                        label="Sabor de masa"
                                        value={seleccion.saborMasa?.nombre}
                                    />

                                    <ResumenLinea
                                        label="Relleno"
                                        value={seleccion.relleno?.nombre}
                                    />

                                    <ResumenLinea
                                        label="Decoración"
                                        value={seleccion.decoracion?.nombre}
                                    />

                                    <ResumenLinea
                                        label="Mensaje"
                                        value={seleccion.mensaje || "Sin mensaje"}
                                    />
                                </div>

                                <div className="mt-6 rounded-lg bg-crema p-4">
                                    <p className="text-sm text-gray-600">
                                        Precio estimado
                                    </p>

                                    <p className="font-titulo text-3xl font-bold text-verde">
                                        {formatearPrecio(precioEstimado)}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        El precio final puede variar según extras seleccionados.
                                    </p>
                                </div>
                            </aside>
                        </section>
                    </section>
                </section>
            </main>
        </div>
    );
}

function ResumenLinea({ label, value }) {
    return (
        <div className="flex min-w-0 justify-between gap-4">
            <span className="shrink-0 font-semibold">{label}:</span>
            <span className="min-w-0 break-words text-right text-gray-600">
                {value || "-"}
            </span>
        </div>
    );
}

function ResumenItem({ icon, titulo, texto }) {
    return (
        <div className="flex min-w-0 gap-4 border-b border-[#eadcc9] pb-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-crema text-verde">
                {icon}
            </div>

            <div className="min-w-0">
                <h3 className="font-bold">{titulo}</h3>
                <p className="break-words text-sm text-gray-600">{texto}</p>
            </div>
        </div>
    );
}

export default PersonalizarPastel;