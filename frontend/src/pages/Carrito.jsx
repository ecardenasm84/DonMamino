import { useEffect, useState } from "react";
import {
    ArrowLeft,
    CreditCard,
    Lock,
    MapPin,
    Minus,
    PackageCheck,
    Plus,
    ShieldCheck,
    ShoppingCart,
    Trash2,
    Truck,
    User,
} from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import Header from "../components/layout/Header";
import api from "../services/api";
import { obtenerUrlImagen } from "../utils/imagenes";
import { formatearPrecio } from "../utils/funciones";

function obtenerFechaActualISO() {
    const hoy = new Date();
    const fechaLocal = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000);
    return fechaLocal.toISOString().slice(0, 10);
}

function esFechaAnteriorAHoy(fecha) {
    if (!fecha) return false;
    return String(fecha).slice(0, 10) < obtenerFechaActualISO();
}

function PasosCheckout({ paso }) {
    const pasos = [
        { id: 1, label: "Carrito", icon: ShoppingCart },
        { id: 2, label: "Información", icon: User },
        { id: 3, label: "Envío", icon: Truck },
        { id: 4, label: "Pago", icon: CreditCard },
    ];

    return (
        <div className="mb-8 flex w-full items-start justify-between overflow-x-auto px-1 pb-2 sm:items-center sm:justify-center sm:overflow-visible">
            {pasos.map((item, index) => {
                const Icon = item.icon;
                const activo = paso === item.id;
                const completado = paso > item.id;

                return (
                    <div key={item.id} className="flex min-w-[88px] items-center sm:min-w-0">
                        <div className="flex flex-col items-center">
                            <div
                                className={`flex h-10 w-10 items-center justify-center rounded-full border sm:h-12 sm:w-12 ${activo || completado
                                        ? "border-verde bg-verde text-white"
                                        : "border-[#eadcc9] bg-crema text-verde"
                                    }`}
                            >
                                <Icon size={22} />
                            </div>

                            <span className="mt-2 text-xs font-semibold">
                                {item.id}. {item.label}
                            </span>
                        </div>

                        {index < pasos.length - 1 && (
                            <div className="mx-2 h-px w-8 bg-[#eadcc9] sm:mx-4 sm:w-20 lg:w-32" />
                        )}
                    </div>
                );
            })}
        </div>
    );
}

function Carrito() {
    const navigate = useNavigate();

    const clienteGuardado = localStorage.getItem("cliente");

    if (!clienteGuardado) {
        return <Navigate to="/login" replace />;
    }

    const cliente = JSON.parse(clienteGuardado);
    const idUsuario = cliente.id || cliente.idUsuario || cliente.id_usuario;

    const [paso, setPaso] = useState(1);
    const [carrito, setCarrito] = useState({
        items: [],
        subtotal: 0,
        cantidadItems: 0,
    });

    const [metodosPago, setMetodosPago] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    const [infoCliente, setInfoCliente] = useState({
        nombreCompleto: cliente.nombreCompleto || "",
        correo: cliente.correo || "",
        telefono: cliente.telefono || "",
    });

    const [envio, setEnvio] = useState({
        tipoEntrega: "ENVIO_DOMICILIO",
        direccionEntrega: cliente.direccion || "",
        referenciaEntrega: cliente.referencia || "",
        fechaEntrega: obtenerFechaActualISO(),
        costoEnvio: 15,
    });

    const [envioItems, setEnvioItems] = useState({});

    const [pago, setPago] = useState({
        idMetodoPago: "",
        codigoOperacion: "",
    });

    const descuento = 0;
    const subtotal = Number(carrito.subtotal || 0);

    const costoEnvio = carrito.items.reduce((total, item) => {
        const itemEnvio = envioItems[item.idDetalle];

        if (!itemEnvio) return total;

        return total + Number(itemEnvio.costoEnvio || 0);
    }, 0);

    const total = subtotal + costoEnvio - descuento;

    useEffect(() => {
        cargarCarrito();
        cargarMetodosPago();
    }, []);

    async function cargarCarrito() {
        try {
            setCargando(true);
            setError("");

            const response = await api.get(`/carrito/${idUsuario}`);
            setCarrito(response.data);


            const items = response.data.items || [];

            setEnvioItems((actual) => {
                const nuevo = { ...actual };

                items.forEach((item) => {
                    if (!nuevo[item.idDetalle]) {
                        nuevo[item.idDetalle] = {
                            tipoEntrega: envio.tipoEntrega,
                            direccionEntrega: envio.direccionEntrega,
                            referenciaEntrega: envio.referenciaEntrega,
                            fechaEntrega: envio.fechaEntrega,
                            costoEnvio: envio.tipoEntrega === "RECOJO_TIENDA" ? 0 : 15,
                        };
                    }
                });

                return nuevo;
            }); 


        } catch (err) {
            console.error(err);
            setError("No se pudo cargar el carrito");
        } finally {
            setCargando(false);
        }
    }

    async function cargarMetodosPago() {
        try {
            const response = await api.get("/checkout/metodos-pago");
            const metodos = response.data || [];

            setMetodosPago(metodos);

            if (metodos.length > 0) {
                setPago((actual) => ({
                    ...actual,
                    idMetodoPago: String(metodos[0].idMetodoPago),
                }));
            }
        } catch (err) {
            console.error(err);
        }
    }

    async function cambiarCantidad(item, nuevaCantidad) {
        try {
            await api.put(`/carrito/detalle/${item.idDetalle}`, {
                cantidad: nuevaCantidad,
            });

            await cargarCarrito();
            window.dispatchEvent(new Event("carrito-actualizado"));
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.mensaje || "No se pudo actualizar la cantidad");
        }
    }

    async function eliminarProducto(item) {
        try {
            await api.delete(`/carrito/detalle/${item.idDetalle}`);
            await cargarCarrito();
            window.dispatchEvent(new Event("carrito-actualizado"));
        } catch (err) {
            console.error(err);
            setError("No se pudo eliminar el producto");
        }
    }

    function cambiarInfo(event) {
        const { name, value } = event.target;

        setInfoCliente((actual) => ({
            ...actual,
            [name]: value,
        }));
    }

    function cambiarEnvio(event) {
        const { name, value } = event.target;

        setEnvio((actual) => ({
            ...actual,
            [name]: value,
            costoEnvio:
                name === "tipoEntrega"
                    ? value === "RECOJO_TIENDA"
                        ? 0
                        : 15
                    : actual.costoEnvio,
        }));
    }


    function cambiarEnvioItem(idDetalle, campo, valor) {
        setEnvioItems((actual) => {
            const itemActual = actual[idDetalle] || {};

            const nuevoItem = {
                ...itemActual,
                [campo]: valor,
            };

            if (campo === "tipoEntrega") {
                nuevoItem.costoEnvio = valor === "RECOJO_TIENDA" ? 0 : 15;
            }

            return {
                ...actual,
                [idDetalle]: nuevoItem,
            };
        });
    }


    function cambiarPago(event) {
        const { name, value } = event.target;

        setPago((actual) => ({
            ...actual,
            [name]: value,
        }));
    }

    function validarPasoActual() {
        if (paso === 1 && carrito.items.length === 0) {
            setError("El carrito está vacío");
            return false;
        }

        if (paso === 2) {
            if (
                !infoCliente.nombreCompleto ||
                !infoCliente.correo ||
                !infoCliente.telefono
            ) {
                setError("Complete los datos de información");
                return false;
            }
        }

        if (paso === 3) {
            for (const item of carrito.items) {
                const itemEnvio = envioItems[item.idDetalle];

                if (!itemEnvio) {
                    setError(`Complete los datos de envío para ${item.nombre}`);
                    return false;
                }

                if (
                    itemEnvio.tipoEntrega === "ENVIO_DOMICILIO" &&
                    !itemEnvio.direccionEntrega
                ) {
                    setError(`Ingrese la dirección de entrega para ${item.nombre}`);
                    return false;
                }

                if (!itemEnvio.fechaEntrega) {
                    setError(`Seleccione la fecha de entrega o recojo para ${item.nombre}`);
                    return false;
                }

                if (esFechaAnteriorAHoy(itemEnvio.fechaEntrega)) {
                    setError(`La fecha de entrega o recojo de ${item.nombre} no puede ser anterior al día actual`);
                    return false;
                }
            }
        }

        if (paso === 4 && !pago.idMetodoPago) {
            setError("Seleccione un método de pago");
            return false;
        }

        setError("");
        return true;
    }

    function siguientePaso() {
        if (!validarPasoActual()) return;
        setPaso((actual) => Math.min(actual + 1, 4));
    }

    function pasoAnterior() {
        setPaso((actual) => Math.max(actual - 1, 1));
    }

    async function generarPedido() {
        try {
            if (!validarPasoActual()) return;

            setCargando(true);
            setError("");
            setMensaje("");

            const response = await api.post("/checkout/crear-pedido", {
                idUsuario,
                ...infoCliente,
                ...pago,
                descuento,
                costoEnvio,
                envioItems: carrito.items.map((item) => ({
                    idDetalle: item.idDetalle,
                    ...(envioItems[item.idDetalle] || {}),
                })),
            });

            setMensaje(
                `Pedido generado correctamente. Código: ${response.data.pedido.codigoPedido}`
            );

            await cargarCarrito();
            window.dispatchEvent(new Event("carrito-actualizado"));

            setTimeout(() => {
                navigate("/productos");
            }, 2500);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.mensaje || "No se pudo generar el pedido");
        } finally {
            setCargando(false);
        }
    }

    return (
        <div className="min-h-screen bg-cremaClaro text-verde">
            <Header />

            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
                <PasosCheckout paso={paso} />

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

                <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
                    <div className="rounded-lg bg-white p-4 shadow-suave sm:p-6">
                        {paso === 1 && (
                            <>
                                <h1 className="mb-2 font-titulo text-3xl font-bold">
                                    Mi carrito
                                </h1>
                                <p className="mb-6 text-sm text-gray-600">
                                    Revisa los productos seleccionados antes de continuar.
                                </p>

                                {cargando && <p>Cargando carrito...</p>}

                                {!cargando && carrito.items.length === 0 && (
                                    <div className="rounded-lg bg-crema p-8 text-center">
                                        <h2 className="font-titulo text-2xl font-bold">
                                            Tu carrito está vacío
                                        </h2>
                                        <p className="mt-2 text-sm text-gray-600">
                                            Agrega productos para continuar con tu pedido.
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => navigate("/productos")}
                                            className="mt-5 rounded-md bg-verde px-5 py-3 font-semibold text-white"
                                        >
                                            Ver productos
                                        </button>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    {carrito.items.map((item) => (
                                        <article
                                            key={item.idDetalle}
                                            className="flex flex-col gap-4 rounded-lg border border-[#eadcc9] p-4 sm:flex-row"
                                        >
                                            <div className="h-28 w-full overflow-hidden rounded-md bg-crema sm:h-24 sm:w-24">
                                                {item.imagen ? (
                                                    <img
                                                        src={obtenerUrlImagen(item.imagen)}
                                                        alt={item.nombre}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center text-xs text-gray-500">
                                                        Sin imagen
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex-1">
                                                <h3 className="font-titulo text-lg font-bold">
                                                    {item.nombre}
                                                </h3>

                                                <p className="text-sm text-gray-600">
                                                    {item.descripcion}
                                                </p>

                                                <p className="mt-2 font-bold">
                                                    {formatearPrecio(item.precioUnitario)}
                                                </p>
                                            </div>

                                            <div className="flex flex-row items-center justify-between gap-4 sm:flex-col sm:items-end">
                                                <button
                                                    type="button"
                                                    onClick={() => eliminarProducto(item)}
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    <Trash2 size={20} />
                                                </button>

                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            cambiarCantidad(item, Number(item.cantidad) - 1)
                                                        }
                                                        className="rounded-md border border-[#eadcc9] p-2"
                                                    >
                                                        <Minus size={16} />
                                                    </button>

                                                    <span className="w-8 text-center font-bold">
                                                        {item.cantidad}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            cambiarCantidad(item, Number(item.cantidad) + 1)
                                                        }
                                                        className="rounded-md border border-[#eadcc9] p-2"
                                                    >
                                                        <Plus size={16} />
                                                    </button>
                                                </div>

                                                <p className="font-bold">
                                                    {formatearPrecio(item.subtotal)}
                                                </p>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </>
                        )}

                        {paso === 2 && (
                            <>
                                <h1 className="mb-2 font-titulo text-3xl font-bold">
                                    Información del cliente
                                </h1>
                                <p className="mb-6 text-sm text-gray-600">
                                    Confirma tus datos de contacto para el pedido.
                                </p>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <label>
                                        <span className="mb-2 block text-sm font-semibold">
                                            Nombre completo
                                        </span>
                                        <input
                                            name="nombreCompleto"
                                            value={infoCliente.nombreCompleto}
                                            onChange={cambiarInfo}
                                            className="w-full rounded-md border border-[#eadcc9] px-4 py-3 outline-none"
                                        />
                                    </label>

                                    <label>
                                        <span className="mb-2 block text-sm font-semibold">
                                            Correo electrónico
                                        </span>
                                        <input
                                            name="correo"
                                            type="email"
                                            value={infoCliente.correo}
                                            onChange={cambiarInfo}
                                            className="w-full rounded-md border border-[#eadcc9] px-4 py-3 outline-none"
                                        />
                                    </label>

                                    <label>
                                        <span className="mb-2 block text-sm font-semibold">
                                            Teléfono
                                        </span>
                                        <input
                                            name="telefono"
                                            value={infoCliente.telefono}
                                            onChange={cambiarInfo}
                                            className="w-full rounded-md border border-[#eadcc9] px-4 py-3 outline-none"
                                        />
                                    </label>
                                </div>
                            </>
                        )}

                        {paso === 3 && (
                            <>
                                <h1 className="mb-2 font-titulo text-3xl font-bold">
                                    Datos de envío por producto
                                </h1>

                                <p className="mb-6 text-sm text-gray-600">
                                    Cada torta puede tener una fecha y dirección de entrega diferente.
                                </p>

                                <div className="space-y-5">
                                    {carrito.items.map((item) => {
                                        const itemEnvio = envioItems[item.idDetalle] || {};

                                        return (
                                            <div
                                                key={item.idDetalle}
                                                className="rounded-lg border border-[#eadcc9] p-4 sm:p-5"
                                            >
                                                <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                                                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-crema">
                                                        {item.imagen ? (
                                                            <img
                                                                src={obtenerUrlImagen(item.imagen)}
                                                                alt={item.nombre}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full items-center justify-center text-xs text-gray-500">
                                                                Sin imagen
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <h3 className="font-titulo text-lg font-bold">
                                                            {item.nombre}
                                                        </h3>
                                                        <p className="text-sm text-gray-600">
                                                            {item.descripcion}
                                                        </p>
                                                        <p className="text-sm font-bold">
                                                            {formatearPrecio(item.subtotal)}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="grid gap-5 sm:grid-cols-2">
                                                    <label>
                                                        <span className="mb-2 block text-sm font-semibold">
                                                            Tipo de entrega
                                                        </span>

                                                        <select
                                                            value={itemEnvio.tipoEntrega || "ENVIO_DOMICILIO"}
                                                            onChange={(event) =>
                                                                cambiarEnvioItem(
                                                                    item.idDetalle,
                                                                    "tipoEntrega",
                                                                    event.target.value
                                                                )
                                                            }
                                                            className="w-full rounded-md border border-[#eadcc9] px-4 py-3 outline-none"
                                                        >
                                                            <option value="ENVIO_DOMICILIO">Envío a domicilio</option>
                                                            <option value="RECOJO_TIENDA">Recojo en tienda</option>
                                                        </select>
                                                    </label>

                                                    <label>
                                                        <span className="mb-2 block text-sm font-semibold">
                                                            Fecha de entrega / recojo
                                                        </span>

                                                        <input
                                                            type="date"
                                                            min={obtenerFechaActualISO()}
                                                            value={itemEnvio.fechaEntrega || ""}
                                                            onChange={(event) =>
                                                                cambiarEnvioItem(
                                                                    item.idDetalle,
                                                                    "fechaEntrega",
                                                                    event.target.value
                                                                )
                                                            }
                                                            className="w-full rounded-md border border-[#eadcc9] px-4 py-3 outline-none"
                                                        />
                                                    </label>

                                                    {(itemEnvio.tipoEntrega || "ENVIO_DOMICILIO") ===
                                                        "ENVIO_DOMICILIO" && (
                                                            <>
                                                                <label className="md:col-span-2">
                                                                    <span className="mb-2 block text-sm font-semibold">
                                                                        Dirección de entrega
                                                                    </span>

                                                                    <input
                                                                        value={itemEnvio.direccionEntrega || ""}
                                                                        onChange={(event) =>
                                                                            cambiarEnvioItem(
                                                                                item.idDetalle,
                                                                                "direccionEntrega",
                                                                                event.target.value
                                                                            )
                                                                        }
                                                                        className="w-full rounded-md border border-[#eadcc9] px-4 py-3 outline-none"
                                                                    />
                                                                </label>

                                                                <label className="md:col-span-2">
                                                                    <span className="mb-2 block text-sm font-semibold">
                                                                        Referencia
                                                                    </span>

                                                                    <input
                                                                        value={itemEnvio.referenciaEntrega || ""}
                                                                        onChange={(event) =>
                                                                            cambiarEnvioItem(
                                                                                item.idDetalle,
                                                                                "referenciaEntrega",
                                                                                event.target.value
                                                                            )
                                                                        }
                                                                        className="w-full rounded-md border border-[#eadcc9] px-4 py-3 outline-none"
                                                                    />
                                                                </label>
                                                            </>
                                                        )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}

                        {paso === 4 && (
                            <>
                                <h1 className="mb-2 font-titulo text-3xl font-bold">
                                    Método de pago
                                </h1>
                                <p className="mb-6 text-sm text-gray-600">
                                    Selecciona tu método de pago preferido.
                                </p>

                                <div className="space-y-3">
                                    {metodosPago.map((metodo) => (
                                        <label
                                            key={metodo.idMetodoPago}
                                            className={`flex cursor-pointer items-center gap-4 rounded-md border p-4 ${Number(pago.idMetodoPago) === Number(metodo.idMetodoPago)
                                                    ? "border-verde bg-crema"
                                                    : "border-[#eadcc9]"
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name="idMetodoPago"
                                                value={metodo.idMetodoPago}
                                                checked={
                                                    Number(pago.idMetodoPago) === Number(metodo.idMetodoPago)
                                                }
                                                onChange={cambiarPago}
                                            />

                                            <div>
                                                <p className="font-bold">{metodo.nombre}</p>
                                                <p className="text-sm text-gray-600">
                                                    {metodo.descripcion}
                                                </p>
                                            </div>
                                        </label>
                                    ))}

                                    <label>
                                        <span className="mb-2 mt-5 block text-sm font-semibold">
                                            Código de operación / referencia
                                        </span>
                                        <input
                                            name="codigoOperacion"
                                            value={pago.codigoOperacion}
                                            onChange={cambiarPago}
                                            className="w-full rounded-md border border-[#eadcc9] px-4 py-3 outline-none"
                                            placeholder="Opcional"
                                        />
                                    </label>

                                    <div className="mt-5 rounded-md bg-green-50 p-4 text-sm text-green-700">
                                        <div className="flex items-center gap-2 font-bold">
                                            <ShieldCheck size={20} />
                                            Pago 100% seguro
                                        </div>
                                        <p className="mt-1">
                                            El pedido quedará registrado y el pago quedará pendiente de validación.
                                        </p>
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                            {paso > 1 ? (
                                <button
                                    type="button"
                                    onClick={pasoAnterior}
                                    className="flex w-full items-center justify-center gap-2 rounded-md border border-[#eadcc9] px-5 py-3 font-semibold sm:w-auto"
                                >
                                    <ArrowLeft size={18} />
                                    Volver
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => navigate("/productos")}
                                    className="flex w-full items-center justify-center gap-2 rounded-md border border-[#eadcc9] px-5 py-3 font-semibold sm:w-auto"
                                >
                                    <ArrowLeft size={18} />
                                    Seguir comprando
                                </button>
                            )}

                            {paso < 4 ? (
                                <button
                                    type="button"
                                    onClick={siguientePaso}
                                    className="w-full rounded-md bg-verde px-6 py-3 font-semibold text-white hover:bg-verdeOscuro sm:w-auto"
                                >
                                    Continuar
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={generarPedido}
                                    disabled={cargando || carrito.items.length === 0}
                                    className="flex w-full items-center justify-center gap-2 rounded-md bg-verde px-6 py-3 font-semibold text-white hover:bg-verdeOscuro disabled:opacity-60 sm:w-auto"
                                >
                                    <Lock size={18} />
                                    {cargando ? "Procesando..." : "Pagar ahora"}
                                </button>
                            )}
                        </div>
                    </div>

                    <aside className="rounded-lg bg-white p-4 shadow-suave sm:p-6">
                        <h2 className="mb-5 font-titulo text-2xl font-bold">
                            Resumen de tu pedido
                        </h2>

                        <div className="space-y-4">
                            {carrito.items.map((item) => (
                                <div key={item.idDetalle} className="flex items-start gap-3">
                                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-crema">
                                        {item.imagen ? (
                                            <img
                                                src={obtenerUrlImagen(item.imagen)}
                                                alt={item.nombre}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-xs text-gray-500">
                                                Sin imagen
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="text-sm font-bold">{item.nombre}</h3>
                                        <p className="text-xs text-gray-600">
                                            Cantidad: {item.cantidad}
                                        </p>
                                    </div>

                                    <p className="text-sm font-bold">
                                        {formatearPrecio(item.subtotal)}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="my-5 border-t border-[#eadcc9]" />

                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <strong>{formatearPrecio(subtotal)}</strong>
                            </div>

                            <div className="flex justify-between">
                                <span>Costo de envío</span>
                                <strong>{formatearPrecio(costoEnvio)}</strong>
                            </div>

                            <div className="flex justify-between">
                                <span>Descuento</span>
                                <strong className="text-green-600">
                                    - {formatearPrecio(descuento)}
                                </strong>
                            </div>
                        </div>

                        <div className="my-5 border-t border-[#eadcc9]" />

                        <div className="flex items-center justify-between text-xl font-bold">
                            <span>Total a pagar</span>
                            <span>{formatearPrecio(total)}</span>
                        </div>

                        <div className="mt-6 rounded-md bg-green-50 p-4 text-sm text-green-700">
                            <div className="flex items-center gap-2 font-bold">
                                <PackageCheck size={20} />
                                Envío estimado
                            </div>
                            <p className="mt-1">
                                Recibirás un correo con los detalles de tu pedido.
                            </p>
                        </div>

                        {carrito.sucursal && (
                            <div className="mt-4 rounded-md bg-crema p-4 text-sm">
                                <div className="flex items-center gap-2 font-bold">
                                    <MapPin size={18} />
                                    Sucursal
                                </div>
                                <p className="mt-1">{carrito.sucursal}</p>
                            </div>
                        )}
                    </aside>
                </section>
            </main>
        </div>
    );
}

export default Carrito;