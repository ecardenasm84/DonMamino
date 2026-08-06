import { useEffect, useState } from "react";
import {
    Box,
    CakeSlice,
    CalendarDays,
    Check,
    Circle,
    Clock,
    Eye,
    Headphones,
    Lock,
    PackageCheck,
    Truck,
    User,
    X,
} from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import Header from "../components/layout/Header";
import api from "../services/api";
import { obtenerUrlImagen } from "../utils/imagenes";
import {
    formatearPrecio,
    formatearFechaHora,
    obtenerInicial,
    obtenerClaseEstado,
    obtenerTextoEstado,
    obtenerPasosPedido,
} from "../utils/funciones";

function ImagenProductoPedido({ imagen, nombre }) {
    const tieneImagen = Boolean(imagen);

    return (
        <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl border border-[#eadcc9] bg-crema sm:h-32 sm:w-32 lg:h-38 lg:w-38">
            {tieneImagen ? (
                <img
                    src={obtenerUrlImagen(imagen)}
                    alt={nombre || "Producto"}
                    className="h-full w-full object-cover"
                />
            ) : (
                <div className="flex h-full w-full items-center justify-center px-2 text-center text-xs text-gray-500">
                    Sin imagen
                </div>
            )}
        </div>
    );
}



function ModalDetallePedido({ pedido, onClose }) {
    if (!pedido) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-4">
            <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-5 shadow-2xl sm:p-7">
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute right-5 top-5 text-gray-500 hover:text-verde"
                >
                    <X size={24} />
                </button>

                <h2 className="font-titulo text-3xl font-bold text-verde">
                    Detalle del pedido
                </h2>

                <p className="mt-1 text-sm text-gray-600">
                    Código: <strong>{pedido.codigoPedido}</strong>
                </p>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg bg-crema p-4">
                        <p className="text-sm text-gray-600">Fecha del pedido</p>
                        <p className="font-bold">{formatearFechaHora(pedido.fechaPedido)}</p>
                    </div>

                    <div className="rounded-lg bg-crema p-4">
                        <p className="text-sm text-gray-600">Estado</p>
                        <p className="font-bold">{obtenerTextoEstado(pedido.estado)}</p>
                    </div>

                    <div className="rounded-lg bg-crema p-4">
                        <p className="text-sm text-gray-600">Sucursal</p>
                        <p className="font-bold">{pedido.sucursal}</p>
                    </div>

                    <div className="rounded-lg bg-crema p-4">
                        <p className="text-sm text-gray-600">Método de pago</p>
                        <p className="font-bold">{pedido.metodoPago || "No registrado"}</p>
                    </div>
                </div>

                <div className="mt-6 rounded-lg border border-[#eadcc9] p-4">
                    <h3 className="mb-4 font-titulo text-xl font-bold">
                        Productos comprados
                    </h3>

                    <div className="space-y-4">
                        {pedido.productos.map((producto) => (
                            <div
                                key={producto.idPedidoDetalle}
                                className="flex flex-col gap-4 border-b border-[#eadcc9] pb-4 last:border-b-0 sm:flex-row sm:items-center"
                            >
                                <ImagenProductoPedido
                                    imagen={producto.imagen}
                                    nombre={producto.nombre}
                                />

                                <div className="flex-1">
                                    <h4 className="font-bold">{producto.nombre}</h4>
                                    <p className="text-sm text-gray-600">
                                        Cantidad: {producto.cantidad}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        Precio unitario: {formatearPrecio(producto.precioUnitario)}
                                    </p>

                                    {producto.idPersonalizacion && (
                                        <div className="mt-3 rounded-md bg-crema px-3 py-2 text-xs text-gray-700">
                                            <p><strong>Forma:</strong> {producto.forma}</p>
                                            <p><strong>Tamaño:</strong> {producto.tamano}</p>
                                            <p><strong>Porciones:</strong> {producto.porciones || "-"}</p>
                                            <p><strong>Masa:</strong> {producto.saborMasa || "-"}</p>
                                            <p><strong>Relleno:</strong> {producto.relleno || "-"}</p>
                                            <p><strong>Decoración:</strong> {producto.decoracion || "-"}</p>
                                            <p><strong>Color:</strong> {producto.colorPredominante || "-"}</p>
                                            <p><strong>Mensaje:</strong> {producto.mensaje || "Sin mensaje"}</p>
                                        </div>
                                    )}

                                </div>

                                <p className="font-bold">{formatearPrecio(producto.subtotal)}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-6 rounded-lg border border-[#eadcc9] p-4">
                    <h3 className="mb-4 font-titulo text-xl font-bold">Entrega</h3>

                    <div className="grid gap-3 text-sm sm:grid-cols-2">
                        <p>
                            <strong>Tipo:</strong>{" "}
                            {pedido.tipoEntrega === "RECOJO_TIENDA"
                                ? "Recojo en tienda"
                                : "Envío a domicilio"}
                        </p>

                        <p>
                            <strong>Fecha entrega:</strong>{" "}
                            {formatearFechaHora(pedido.fechaEntrega)}
                        </p>

                        <p className="sm:col-span-2">
                            <strong>Dirección:</strong>{" "}
                            {pedido.direccionEntrega || "No registrada"}
                        </p>

                        <p className="sm:col-span-2">
                            <strong>Referencia:</strong> {pedido.referencia || "No registrada"}
                        </p>
                    </div>
                </div>

                <div className="mt-6 rounded-lg bg-crema p-4">
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span>Subtotal</span>
                            <strong>{formatearPrecio(pedido.subtotal)}</strong>
                        </div>

                        <div className="flex justify-between">
                            <span>Costo de envío</span>
                            <strong>{formatearPrecio(pedido.costoEnvio)}</strong>
                        </div>

                        <div className="flex justify-between">
                            <span>Descuento</span>
                            <strong>{formatearPrecio(pedido.descuento)}</strong>
                        </div>

                        <div className="border-t border-[#eadcc9] pt-3 text-lg">
                            <div className="flex justify-between">
                                <span>Total</span>
                                <strong>{formatearPrecio(pedido.total)}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}


function TarjetaPedido({ pedido, onVerDetalle }) {
    const productoPrincipal = pedido.productos?.[0];
    const pasos = obtenerPasosPedido(pedido);

    return (
        <article className="grid gap-5 rounded-lg bg-white p-4 shadow-suave sm:p-5 lg:grid-cols-[170px_1fr] lg:gap-6">
            <div className="border-b border-[#eadcc9] pb-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5">
                <p className="text-sm text-gray-600">Pedido</p>

                <h3 className="font-titulo text-lg font-bold text-verde">
                    {pedido.codigoPedido}
                </h3>

                <p className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                    <CalendarDays size={16} />
                    {formatearFechaHora(pedido.fechaPedido)}
                </p>

                <p className="mt-3 text-sm">
                    Total: <strong>{formatearPrecio(pedido.total)}</strong>
                </p>

                <button
                    type="button"
                    onClick={() => onVerDetalle(pedido.idPedido)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-verde px-4 py-2 text-sm font-semibold text-verde hover:bg-crema sm:w-auto"
                >
                    <Eye size={16} />
                    Ver detalles
                </button>
            </div>

            <div className="space-y-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <ImagenProductoPedido
                        imagen={productoPrincipal?.imagen}
                        nombre={productoPrincipal?.nombre}
                    />

                    <div className="min-w-0 flex-1">
                        <h4 className="font-titulo text-xl font-bold leading-tight text-verde">
                            {productoPrincipal?.nombre || "Producto"}
                        </h4>

                        <p className="mt-2 line-clamp-4 text-sm text-gray-700">
                            {productoPrincipal?.descripcion || "Detalle del producto"}
                        </p>

                        <p className="mt-3 text-sm text-gray-700">
                            Cantidad: {productoPrincipal?.cantidad || 0}
                        </p>

                        {(pedido.productos || []).length > 1 && (
                            <p className="mt-1 text-xs font-semibold text-verde">
                                + {(pedido.productos || []).length - 1} producto(s) más
                            </p>
                        )}
                    </div>
                </div>

                <div className="rounded-lg border border-[#eadcc9] bg-cremaClaro p-4">
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-verde">Estado:</span>

                        <span
                            className={`rounded-md px-3 py-1 text-sm font-semibold ${obtenerClaseEstado(
                                pedido.estado
                            )}`}
                        >
                            {obtenerTextoEstado(pedido.estado)}
                        </span>
                    </div>

                    {pedido.estado === "CANCELADO" ? (
                        <div className="rounded-lg bg-gray-100 p-4 text-sm font-semibold text-gray-700">
                            Este pedido fue cancelado.
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {pasos.map((paso) => (
                                <div
                                    key={paso.estado}
                                    className="rounded-lg border border-[#eadcc9] bg-white p-3 text-center"
                                >
                                    <div
                                        className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                                            paso.completado
                                                ? "border-verde bg-verde text-white"
                                                : "border-gray-300 bg-white text-gray-400"
                                        }`}
                                    >
                                        {paso.completado ? (
                                            <Check size={16} />
                                        ) : (
                                            <Circle size={16} />
                                        )}
                                    </div>

                                    <p
                                        className={`mt-2 text-xs font-semibold ${
                                            paso.completado ? "text-verde" : "text-gray-500"
                                        }`}
                                    >
                                        {paso.titulo}
                                    </p>

                                    <p className="mt-1 text-[11px] text-gray-500">
                                        {formatearFechaHora(paso.fecha)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
}

function MisPedidos() {
    const clienteGuardado = localStorage.getItem("cliente");

    if (!clienteGuardado) {
        return <Navigate to="/login" replace />;
    }

    const cliente = JSON.parse(clienteGuardado);
    const idUsuario = cliente.id || cliente.idUsuario || cliente.id_usuario;

    const [pedidos, setPedidos] = useState([]);
    const [estadoFiltro, setEstadoFiltro] = useState("TODOS");
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const [pedidoDetalle, setPedidoDetalle] = useState(null);

    useEffect(() => {
        cargarPedidos();
    }, [estadoFiltro]);

    async function cargarPedidos() {
        try {
            setCargando(true);
            setError("");

            const response = await api.get(
                `/mis-pedidos/${idUsuario}?estado=${estadoFiltro}`
            );

            setPedidos(response.data || []);
        } catch (err) {
            console.error(err);
            setError("No se pudieron cargar tus pedidos");
        } finally {
            setCargando(false);
        }
    }

    async function verDetalle(idPedido) {
        try {
            setError("");

            const response = await api.get(`/mis-pedidos/${idUsuario}/${idPedido}`);
            setPedidoDetalle(response.data);
        } catch (err) {
            console.error(err);
            setError("No se pudo cargar el detalle del pedido");
        }
    }





    return (
        <div className="min-h-screen bg-cremaClaro text-verde">
            <Header />

            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
                <div className="mb-5 text-sm text-gray-500">
                    Inicio &gt; Mi perfil &gt; Mis pedidos
                </div>

                <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <h1 className="font-titulo text-3xl font-bold sm:text-4xl">Mis pedidos</h1>
                        <p className="mt-2 text-sm text-gray-600">
                            Aquí puedes ver el historial de todos tus pedidos y hacer seguimiento de su estado.
                        </p>
                    </div>

                    <select
                        value={estadoFiltro}
                        onChange={(event) => setEstadoFiltro(event.target.value)}
                        className="w-full rounded-md border border-[#eadcc9] bg-white px-4 py-3 text-sm outline-none lg:w-52"
                    >
                        <option value="TODOS">Todos los pedidos</option>
                        <option value="CONFIRMADO">Confirmados</option>
                        <option value="EN_PREPARACION">En preparación</option>
                        <option value="EN_CAMINO">En camino</option>
                        <option value="ENTREGADO">Entregados</option>
                        <option value="CANCELADO">Cancelados</option>
                    </select>
                </div>

                {error && (
                    <p className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                        {error}
                    </p>
                )}

                <section className="grid gap-5 md:grid-cols-[230px_1fr] lg:grid-cols-[240px_1fr] lg:gap-8">
                    <aside className="overflow-hidden rounded-lg bg-white shadow-suave">
                        <div className="bg-verde px-5 py-5 text-white sm:px-6 sm:py-6">
                            <div className="flex items-center gap-4">
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-crema text-2xl font-bold text-verde">
                                    {obtenerInicial(cliente.nombreCompleto)}
                                </div>

                                <div>
                                    <h2 className="font-bold">{cliente.nombreCompleto}</h2>
                                    <p className="text-sm text-white/85">{cliente.correo}</p>
                                </div>
                            </div>
                        </div>

                        <nav className="space-y-2 p-3 text-sm font-semibold text-[#243b39]">
                            <Link
                                to="/perfil"
                                className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-left hover:bg-crema"
                            >
                                <User size={18} />
                                Información personal
                            </Link>

                            <Link
                                to="/perfil"
                                className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-left hover:bg-crema"
                            >
                                <Lock size={18} />
                                Cambiar contraseña
                            </Link>

                            <Link
                                to="/mis-pedidos"
                                className="flex w-full items-center gap-3 rounded-md bg-[#f7ead7] px-4 py-3 text-left text-verde"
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

                    <section className="space-y-5">
                        {cargando && (
                            <div className="rounded-lg bg-white p-6 text-center shadow-suave sm:p-10">
                                Cargando tus pedidos...
                            </div>
                        )}

                        {!cargando && pedidos.length === 0 && (
                            <div className="rounded-lg bg-white p-6 text-center shadow-suave sm:p-10">
                                <PackageCheck className="mx-auto mb-4" size={48} />
                                <h2 className="font-titulo text-2xl font-bold">
                                    Aún no tienes pedidos
                                </h2>
                                <p className="mt-2 text-sm text-gray-600">
                                    Cuando realices una compra, podrás ver aquí el estado de tu pedido.
                                </p>

                                <Link
                                    to="/productos"
                                    className="mt-5 inline-block rounded-md bg-verde px-5 py-3 font-semibold text-white hover:bg-verdeOscuro"
                                >
                                    Ver productos
                                </Link>
                            </div>
                        )}

                        {!cargando &&
                            pedidos.map((pedido) => (
                                <TarjetaPedido
                                    key={pedido.idPedido}
                                    pedido={pedido}
                                    onVerDetalle={verDetalle}
                                />
                            ))}

                        <div className="flex flex-col gap-4 rounded-lg border border-[#eadcc9] bg-white p-5 shadow-suave sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <Headphones size={28} />
                                <div>
                                    <h3 className="font-bold">¿Necesitas ayuda con tu pedido?</h3>
                                    <p className="text-sm text-gray-600">
                                        Nuestro equipo está listo para ayudarte.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="w-full rounded-md border border-verde px-5 py-3 text-sm font-semibold text-verde hover:bg-crema sm:w-auto"
                            >
                                Contáctanos
                            </button>
                        </div>
                    </section>
                </section>
            </main>

            <ModalDetallePedido
                pedido={pedidoDetalle}
                onClose={() => setPedidoDetalle(null)}
            />
        </div>
    );
}

export default MisPedidos;