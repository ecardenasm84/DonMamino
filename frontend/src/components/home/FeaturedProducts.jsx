import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { obtenerUrlImagen } from "../../utils/imagenes";

function FeaturedProducts() {
  const navigate = useNavigate();

  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function cargarProductosDestacados() {
      try {
        setCargando(true);

        const response = await api.get(
          `/productos/destacados-inicio?limit=10&t=${Date.now()}`
        );

        const productosUnicos = [];
        const idsUsados = new Set();

        for (const producto of response.data || []) {
          if (!idsUsados.has(producto.idProducto)) {
            idsUsados.add(producto.idProducto);
            productosUnicos.push(producto);
          }
        }

        setProductos(productosUnicos.slice(0, 5));
      } catch (error) {
        console.error("No se pudieron cargar los productos destacados", error);
        setProductos([]);
      } finally {
        setCargando(false);
      }
    }

    cargarProductosDestacados();
  }, []);

  return (
    <section className="bg-cremaClaro pb-8 pt-6 sm:pb-10">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 text-center sm:mb-8">
          <h2 className="font-titulo text-3xl font-bold text-verde sm:text-4xl">
            Colecciones destacadas
          </h2>

          <div className="mt-2 flex items-center justify-center gap-2 text-dorado">
            <span className="h-[1px] w-12 bg-dorado sm:w-16" />
            <span>*</span>
            <span className="h-[1px] w-12 bg-dorado sm:w-16" />
          </div>
        </div>

        {cargando ? (
          <div className="rounded-xl bg-white p-8 text-center shadow-suave">
            Cargando productos destacados...
          </div>
        ) : productos.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center shadow-suave">
            No hay productos destacados disponibles.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 xl:gap-6">
            {productos.map((producto, index) => (
              <article
                key={producto.idProducto}
                className="product-card relative overflow-hidden rounded-xl bg-white shadow-suave transition duration-300"
              >
                {index === 0 && (
                  <span className="absolute left-3 top-3 z-10 rounded-full bg-[#ffe7a7] px-3 py-1 text-xs font-semibold text-verde">
                    Más pedido
                  </span>
                )}

                {index === 1 && (
                  <span className="absolute left-3 top-3 z-10 rounded-full bg-[#ffe7a7] px-3 py-1 text-xs font-semibold text-verde">
                    Nuevo
                  </span>
                )}

                <div className="h-44 w-full overflow-hidden bg-crema sm:h-48 xl:h-44">
                  {producto.imagen ? (
                    <img
                      src={obtenerUrlImagen(producto.imagen)}
                      alt={producto.nombre}
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm text-gray-500">
                      Sin imagen
                    </div>
                  )}
                </div>

                <div className="-mt-1 bg-white/95 p-4 sm:p-5">
                  <h3 className="font-titulo text-xl font-bold leading-tight text-verde">
                    {producto.nombre}
                  </h3>

                  <p className="text-gray-600">
                    desde{" "}
                    <span className="font-bold text-verde">
                      S/ {Number(producto.precioFinal || 0).toFixed(2)}
                    </span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => navigate("/productos")}
          className="mx-auto mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-verde text-white shadow-suave xl:absolute xl:right-[-34px] xl:top-[58%] xl:mt-0 xl:h-14 xl:w-14"
          aria-label="Ver productos"
        >
          <ChevronRight size={30} />
        </button>
      </div>
    </section>
  );
}

export default FeaturedProducts;
