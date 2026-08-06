import { useEffect, useState } from "react";
import { CakeSlice } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { obtenerUrlImagen } from "../../utils/imagenes";

import floralImg from "../../assets/images/01_pastel_floral_don_mamino.png";
import frutosImg from "../../assets/images/02_pastel_cumpleanos_frutos_don_mamino.png";
import chocolateImg from "../../assets/images/03_pastel_chocolate_don_mamino.png";

const imagenesFallback = [
  { src: floralImg, alt: "Pastel floral Don Mamino" },
  { src: frutosImg, alt: "Pastel de cumpleaños Don Mamino" },
  { src: chocolateImg, alt: "Pastel de chocolate Don Mamino" },
];

function Hero() {
  const navigate = useNavigate();

  const [heroImages, setHeroImages] = useState(imagenesFallback);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    async function cargarImagenesCarrusel() {
      try {
        const response = await api.get(
          `/productos/carrusel-portada?limit=10&t=${Date.now()}`
        );

        const imagenesBaseDatos = (response.data || [])
          .filter((producto) => producto.imagen)
          .map((producto) => ({
            src: obtenerUrlImagen(producto.imagen),
            alt: producto.nombre,
            nombre: producto.nombre,
            descripcion: producto.descripcion,
            precioFinal: producto.precioFinal,
          }));

        if (imagenesBaseDatos.length > 0) {
          setHeroImages(imagenesBaseDatos);
          setActiveImage(0);
        }
      } catch (error) {
        console.error("No se pudo cargar el carrusel desde la base de datos", error);
        setHeroImages(imagenesFallback);
      }
    }

    cargarImagenesCarrusel();
  }, []);

  useEffect(() => {
    if (!heroImages.length) return;

    const intervalId = window.setInterval(() => {
      setActiveImage((current) => (current + 1) % heroImages.length);
    }, 4000);

    return () => window.clearInterval(intervalId);
  }, [heroImages.length]);

  const imagenActiva = heroImages[activeImage];

  return (
    <section className="relative overflow-hidden bg-crema">
      <div className="grid grid-cols-1 lg:min-h-[440px] lg:grid-cols-[48%_52%]">
        <div className="relative z-20 flex items-center overflow-visible bg-[#f8ecd8] px-5 py-10 sm:px-8 sm:py-14 lg:px-20 lg:py-16">
          <svg
            className="absolute right-[-118px] top-0 hidden h-full w-[120px] lg:block"
            viewBox="0 0 120 440"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 0 C70 54 14 112 62 172 C105 226 88 286 38 332 C-5 372 20 415 66 440 L0 440 Z"
              fill="#f8ecd8"
            />
            <path
              d="M0 0 C70 54 14 112 62 172 C105 226 88 286 38 332 C-5 372 20 415 66 440"
              fill="none"
              stroke="#c99b45"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <div className="relative z-10 max-w-xl">
            <p className="font-script mb-0 text-4xl leading-none text-dorado sm:text-5xl lg:text-6xl">
              Hecho con amor,
            </p>

            <h1 className="font-titulo mt-2 text-4xl font-bold leading-[0.95] text-verde sm:text-5xl lg:text-7xl">
              para momentos
              <br />
              inolvidables
            </h1>

            <div className="my-6 flex max-w-md items-center gap-2 sm:my-8">
              <div className="h-[1px] flex-1 bg-dorado" />
              <span className="text-xl text-dorado">*</span>
              <div className="h-[1px] flex-1 bg-dorado" />
            </div>

            <p className="mb-7 text-base leading-relaxed text-verde sm:text-lg">
              Pasteles personalizados y postres artesanales
              <br className="hidden sm:block" />
              para cada ocasión especial.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:gap-5">
              <button
                type="button"
                onClick={() => navigate("/personalizar")}
                className="flex items-center justify-center gap-2 rounded-lg bg-verde px-6 py-4 text-sm font-semibold text-white shadow-suave transition hover:bg-verdeOscuro sm:px-8 sm:text-base"
              >
                <CakeSlice size={18} />
                Personaliza tu pastel
              </button>

              <button
                type="button"
                onClick={() => navigate("/productos")}
                className="rounded-lg border border-verde px-6 py-4 text-sm font-semibold text-verde transition hover:bg-white sm:px-8 sm:text-base"
              >
                Ver productos
              </button>
            </div>
          </div>
        </div>

        <div className="relative z-10 h-[260px] overflow-hidden sm:h-[340px] lg:h-full">
          {heroImages.map((image, index) => (
            <img
              key={`${image.src}-${index}`}
              src={image.src}
              alt={image.alt}
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
                activeImage === index ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}

          {imagenActiva?.nombre && (
            <div className="absolute bottom-8 right-5 hidden max-w-[260px] rounded-xl bg-white/85 px-5 py-4 shadow-suave backdrop-blur-md sm:block lg:bottom-12 lg:right-8">
              <p className="font-titulo text-xl font-bold text-verde lg:text-2xl">
                {imagenActiva.nombre}
              </p>

              {imagenActiva.precioFinal && (
                <p className="text-sm text-gray-700">
                  desde{" "}
                  <strong className="text-verde">
                    S/ {Number(imagenActiva.precioFinal).toFixed(2)}
                  </strong>
                </p>
              )}
            </div>
          )}

          <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2 sm:left-12 sm:translate-x-0 lg:left-24 lg:gap-3">
            {heroImages.map((image, index) => (
              <button
                key={`${image.alt}-${index}`}
                type="button"
                aria-label={`Ver imagen ${index + 1}`}
                onClick={() => setActiveImage(index)}
                className={`h-3 w-3 rounded-full transition ${
                  activeImage === index
                    ? "scale-110 bg-verde"
                    : "bg-dorado/45 hover:bg-dorado/75"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
