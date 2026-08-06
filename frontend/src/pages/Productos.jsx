import { useEffect, useState } from "react";
import {
    CakeSlice,
    CalendarDays,
    ChevronRight,
    Cookie,
    CupSoda,
    Gift,
    Heart,
    Search,
    ShoppingCart,
    SlidersHorizontal,
    Store,
} from "lucide-react";
import Header from "../components/layout/Header";
import api from "../services/api";
import { obtenerUrlImagen } from "../utils/imagenes";
import { formatearPrecio } from "../utils/funciones";

function obtenerIconoCategoria(nombre) {
    const categoria = nombre?.toLowerCase() || "";

    if (categoria.includes("pastel")) return <CakeSlice size={18} />;
    if (categoria.includes("cup")) return <CupSoda size={18} />;
    if (categoria.includes("postre")) return <Gift size={18} />;
    if (categoria.includes("galleta")) return <Cookie size={18} />;
    if (categoria.includes("fecha")) return <CalendarDays size={18} />;

    return <CakeSlice size={18} />;
}

function Productos() {
    const [sucursales, setSucursales] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [productos, setProductos] = useState([]);

    const [idSucursal, setIdSucursal] = useState("");
    const [idCategoria, setIdCategoria] = useState("");
    const [orden, setOrden] = useState("popular");
    const [busqueda, setBusqueda] = useState("");

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    useEffect(() => {
        cargarDatosIniciales();
    }, []);

    useEffect(() => {
        if (idSucursal) {
            cargarProductos();
        }
    }, [idSucursal, idCategoria, orden]);

    async function cargarDatosIniciales() {
        try {
            setError("");

            const [resSucursales, resCategorias] = await Promise.all([
                api.get("/productos/sucursales"),
                api.get("/productos/categorias"),
            ]);

            const listaSucursales = resSucursales.data || [];
            const listaCategorias = resCategorias.data || [];

            setSucursales(listaSucursales);
            setCategorias(listaCategorias);

            if (listaSucursales.length > 0) {
                setIdSucursal(String(listaSucursales[0].idSucursal));
            }
        } catch (err) {
            console.error(err);
            setError("No se pudieron cargar las sucursales o categorías");
        }
    }

    async function cargarProductos() {
        try {
            setCargando(true);
            setError("");

            const params = new URLSearchParams();

            if (idSucursal) params.append("sucursal", idSucursal);
            if (idCategoria) params.append("categoria", idCategoria);
            if (orden) params.append("orden", orden);

            const response = await api.get(`/productos?${params.toString()}`);

            setProductos(response.data || []);
        } catch (err) {
            console.error(err);
            setError("No se pudieron cargar los productos");
        } finally {
            setCargando(false);
        }
    }

    async function agregarAlCarrito(producto) {
        try {
            setMensaje("");
            setError("");

            const clienteGuardado = localStorage.getItem("cliente");

            if (!clienteGuardado) {
                window.location.href = "/login";
                return;
            }

            const cliente = JSON.parse(clienteGuardado);
            const idUsuario = cliente.id || cliente.idUsuario || cliente.id_usuario;

            if (!idSucursal) {
                setError("Seleccione una sucursal");
                return;
            }

            await api.post("/carrito/agregar", {
                idUsuario,
                idSucursal: Number(idSucursal),
                idProducto: producto.idProducto,
                cantidad: 1,
            });

            setMensaje("Producto agregado al carrito");
            window.dispatchEvent(new Event("carrito-actualizado"));
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.mensaje || "No se pudo agregar al carrito");
        }
    }

    const productosFiltrados = productos.filter((producto) => {
        const texto = `${producto.nombre} ${producto.descripcion} ${producto.categoria}`.toLowerCase();
        return texto.includes(busqueda.toLowerCase());
    });

    return (
        <div className="min-h-screen bg-cremaClaro text-verde">
            <Header />

            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
                <div className="mb-4 text-sm text-gray-500">Inicio &gt; Productos</div>

                <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <h1 className="font-titulo text-3xl font-bold sm:text-4xl">
                            Nuestros Productos
                        </h1>
                        <p className="mt-2 text-sm text-gray-600">
                            Descubre nuestros pasteles, postres y productos artesanales hechos con amor.
                        </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:w-[520px]">
                        <label className="block">
                            <span className="mb-2 block text-sm font-semibold">
                                Sucursal
                            </span>
                            <span className="flex items-center gap-2 rounded-md border border-[#eadcc9] bg-white px-3 py-3">
                                <Store size={18} />
                                <select
                                    className="w-full bg-transparent text-sm outline-none"
                                    value={idSucursal}
                                    onChange={(e) => setIdSucursal(e.target.value)}
                                >
                                    {sucursales.length === 0 && (
                                        <option value="">Sin sucursales registradas</option>
                                    )}

                                    {sucursales.map((sucursal) => (
                                        <option
                                            key={sucursal.idSucursal}
                                            value={sucursal.idSucursal}
                                        >
                                            {sucursal.nombre}
                                        </option>
                                    ))}
                                </select>
                            </span>
                        </label>

                        <label className="block">
                            <span className="mb-2 block text-sm font-semibold">
                                Ordenar
                            </span>
                            <span className="flex items-center gap-2 rounded-md border border-[#eadcc9] bg-white px-3 py-3">
                                <SlidersHorizontal size={18} />
                                <select
                                    className="w-full bg-transparent text-sm outline-none"
                                    value={orden}
                                    onChange={(e) => setOrden(e.target.value)}
                                >
                                    <option value="popular">Más populares</option>
                                    <option value="precio_menor">Precio menor</option>
                                    <option value="precio_mayor">Precio mayor</option>
                                    <option value="nombre">Nombre A-Z</option>
                                </select>
                            </span>
                        </label>
                    </div>
                </div>

                {mensaje && (
                    <p className="mb-5 rounded-md bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                        {mensaje}
                    </p>
                )}

                {error && (
                    <p className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                        {error}
                    </p>
                )}

                <section className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-8">
                    <aside className="space-y-5">
                        <div className="rounded-lg bg-white p-4 shadow-suave">
                            <h2 className="mb-4 font-titulo text-lg font-bold">
                                Categorías
                            </h2>

                            <div className="space-y-2 text-sm font-semibold">
                                <button
                                    type="button"
                                    onClick={() => setIdCategoria("")}
                                    className={`flex w-full items-center gap-3 rounded-md px-3 py-3 text-left ${idCategoria === ""
                                            ? "bg-[#f7ead7] text-verde"
                                            : "hover:bg-crema"
                                        }`}
                                >
                                    <CakeSlice size={18} />
                                    Todos los productos
                                </button>

                                {categorias.map((categoria) => (
                                    <button
                                        key={categoria.idCategoria}
                                        type="button"
                                        onClick={() =>
                                            setIdCategoria(String(categoria.idCategoria))
                                        }
                                        className={`flex w-full items-center gap-3 rounded-md px-3 py-3 text-left ${idCategoria === String(categoria.idCategoria)
                                                ? "bg-[#f7ead7] text-verde"
                                                : "hover:bg-crema"
                                            }`}
                                    >
                                        {obtenerIconoCategoria(categoria.nombre)}
                                        {categoria.nombre}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-lg bg-white p-4 shadow-suave">
                            <h2 className="mb-4 font-titulo text-lg font-bold">
                                Buscar producto
                            </h2>

                            <span className="flex items-center gap-2 rounded-md border border-[#eadcc9] px-3 py-3 text-gray-600">
                                <Search size={18} />
                                <input
                                    className="w-full bg-transparent text-sm outline-none"
                                    placeholder="Buscar por nombre"
                                    value={busqueda}
                                    onChange={(e) => setBusqueda(e.target.value)}
                                />
                            </span>
                        </div>
                    </aside>

                    <section>
                        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-gray-600">
                                Mostrando {productosFiltrados.length} productos
                            </p>

                            {idSucursal && (
                                <p className="text-sm font-semibold text-verde">
                                    Sucursal seleccionada:{" "}
                                    {
                                        sucursales.find(
                                            (sucursal) =>
                                                String(sucursal.idSucursal) === String(idSucursal)
                                        )?.nombre
                                    }
                                </p>
                            )}
                        </div>

                        {cargando && (
                            <div className="rounded-lg bg-white p-6 text-center shadow-suave sm:p-10">
                                Cargando productos...
                            </div>
                        )}

                        {!cargando && productosFiltrados.length === 0 && (
                            <div className="rounded-lg bg-white p-6 text-center shadow-suave sm:p-10">
                                <h3 className="mb-2 font-titulo text-2xl font-bold">
                                    No hay productos disponibles
                                </h3>
                                <p className="text-sm text-gray-600">
                                    No se encontraron productos para la sucursal o categoría seleccionada.
                                </p>
                            </div>
                        )}

                        {!cargando && productosFiltrados.length > 0 && (
                            <div className="grid gap-5 min-[480px]:grid-cols-2 lg:gap-6 xl:grid-cols-4">
                                {productosFiltrados.map((producto) => (
                                    <article
                                        key={`${producto.idProducto}-${producto.idSucursal}`}
                                        className="overflow-hidden rounded-lg bg-white shadow-suave transition hover:-translate-y-1 hover:shadow-lg"
                                    >
                                        <div className="relative h-48 bg-crema sm:h-44">
                                            {producto.imagen ? (
                                                <img
                                                    src={obtenerUrlImagen(producto.imagen)}
                                                    alt={producto.nombre}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center text-sm text-gray-500">
                                                    Sin imagen
                                                </div>
                                            )}

                                            {producto.destacado === 1 && (
                                                <span className="absolute left-3 top-3 rounded-full bg-[#f3d77a] px-3 py-1 text-xs font-bold text-verde">
                                                    Más pedido
                                                </span>
                                            )}

                                            <button
                                                type="button"
                                                className="absolute right-3 top-3 rounded-full bg-white p-2 text-verde shadow"
                                            >
                                                <Heart size={18} />
                                            </button>
                                        </div>

                                        <div className="p-4">
                                            <h3 className="font-titulo text-lg font-bold">
                                                {producto.nombre}
                                            </h3>

                                            <p className="mt-1 min-h-[38px] text-sm text-gray-600">
                                                {producto.descripcion}
                                            </p>

                                            <div className="mt-3 flex items-center justify-between">
                                                <div>
                                                    {producto.precioOferta ? (
                                                        <>
                                                            <p className="text-xs text-gray-400 line-through">
                                                                {formatearPrecio(producto.precio)}
                                                            </p>
                                                            <p className="font-bold text-verde">
                                                                {formatearPrecio(producto.precioOferta)}
                                                            </p>
                                                        </>
                                                    ) : (
                                                        <p className="font-bold text-verde">
                                                            {formatearPrecio(producto.precio)}
                                                        </p>
                                                    )}
                                                </div>

                                                <p className="text-xs text-gray-500">
                                                    Stock: {producto.stock}
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                disabled={producto.stock <= 0}
                                                onClick={() => agregarAlCarrito(producto)}
                                                className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-verde px-4 py-3 text-sm font-semibold text-white hover:bg-verdeOscuro disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <ShoppingCart size={17} />
                                                {producto.stock > 0
                                                    ? "Agregar al carrito"
                                                    : "Sin stock"}
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}

                        {!cargando && productosFiltrados.length > 0 && (
                            <div className="mt-8 flex justify-center gap-2">
                                <button className="rounded-md bg-verde px-4 py-2 text-white">
                                    1
                                </button>
                                <button className="rounded-md border border-[#eadcc9] bg-white px-4 py-2">
                                    2
                                </button>
                                <button className="rounded-md border border-[#eadcc9] bg-white px-4 py-2">
                                    3
                                </button>
                                <button className="rounded-md border border-[#eadcc9] bg-white px-4 py-2">
                                    4
                                </button>
                                <button className="rounded-md border border-[#eadcc9] bg-white px-3 py-2">
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        )}
                    </section>
                </section>
            </main>
        </div>
    );
}

export default Productos;