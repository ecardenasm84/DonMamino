const API_PUBLIC_URL = "http://localhost:3000";

export function obtenerUrlImagen(imagen) {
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