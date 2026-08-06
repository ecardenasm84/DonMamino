export function formatearPrecio(valor) {
    const numero = Number(valor || 0);

    return numero.toLocaleString("es-PE", {
        style: "currency",
        currency: "PEN",
    });
}

export function formatearFecha(fecha) {
    if (!fecha) return "";

    const date = new Date(fecha);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export function formatearFechaHora(fecha) {
    if (!fecha) return "";

    const date = new Date(fecha);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString("es-PE", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function obtenerPrimerNombre(nombreCompleto) {
    return nombreCompleto?.split(" ")[0] || "Cliente";
}

export function obtenerInicial(nombreCompleto) {
    return nombreCompleto?.charAt(0)?.toUpperCase() || "C";
}

export function normalizarFecha(fecha) {
    if (!fecha) return "";
    return String(fecha).slice(0, 10);
}

export function obtenerClienteGuardado() {
    const clienteGuardado = localStorage.getItem("cliente");

    if (!clienteGuardado) {
        return null;
    }

    return JSON.parse(clienteGuardado);
}

export function obtenerIdUsuarioCliente(cliente) {
    return cliente?.id || cliente?.idUsuario || cliente?.id_usuario;
}

export function obtenerClaseEstado(estado) {
    if (estado === "ENTREGADO") {
        return "bg-green-100 text-green-700";
    }

    if (estado === "EN_PREPARACION") {
        return "bg-orange-100 text-orange-700";
    }

    if (estado === "EN_CAMINO") {
        return "bg-blue-100 text-blue-700";
    }

    if (estado === "CANCELADO") {
        return "bg-gray-200 text-gray-700";
    }

    return "bg-emerald-100 text-emerald-700";
}

export function obtenerTextoEstado(estado) {
    const textos = {
        CONFIRMADO: "Confirmado",
        EN_PREPARACION: "En preparación",
        EN_CAMINO: "En camino",
        ENTREGADO: "Entregado",
        CANCELADO: "Cancelado",
    };

    return textos[estado] || estado;
}

export function obtenerPasosPedido(pedido) {
    const base = [
        {
            estado: "CONFIRMADO",
            titulo: "Pedido confirmado",
        },
        {
            estado: "EN_PREPARACION",
            titulo: "En preparación",
        },
        {
            estado: "EN_CAMINO",
            titulo: "En camino",
        },
        {
            estado: "ENTREGADO",
            titulo: "Entregado",
        },
    ];

    const orden = {
        CONFIRMADO: 1,
        EN_PREPARACION: 2,
        EN_CAMINO: 3,
        ENTREGADO: 4,
        CANCELADO: 1,
    };

    const avanceActual = orden[pedido.estado] || 1;

    return base.map((paso, index) => {
        const seguimiento = pedido.seguimiento?.find(
            (item) => item.estado === paso.estado
        );

        return {
            ...paso,
            completado: pedido.estado !== "CANCELADO" && index + 1 <= avanceActual,
            activo: pedido.estado === paso.estado,
            fecha: seguimiento?.fechaEstado || null,
        };
    });
}
