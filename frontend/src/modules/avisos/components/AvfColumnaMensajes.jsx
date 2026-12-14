import React from "react";
import { Mail } from "lucide-react";

const SEMAFORO_STYLES = {
  rojo: {
    badge: "bg-red-100 text-red-700 border-red-300 shadow-xs",
    dot: "bg-red-600",
    ping: "bg-red-500",
    icon: "text-red-600",
  },
  ambar: {
    badge: "bg-amber-100 text-amber-800 border-amber-300",
    dot: "bg-amber-500",
    ping: "bg-amber-400",
    icon: "text-amber-600",
  },
  verde: {
    badge: "bg-emerald-100 text-emerald-800 border-emerald-300",
    dot: "bg-emerald-600",
    ping: "bg-emerald-500",
    icon: "text-emerald-600",
  },
};

export const AvfColumnaMensajes = ({ estadoMensajes }) => {
  if (!estadoMensajes) return null;

  const {
    leidos = 0,
    total = 0,
    semaforo = "verde",
    parpadea = false,
  } = estadoMensajes;

  const estilo = SEMAFORO_STYLES[semaforo] || SEMAFORO_STYLES.verde;
  const mostrarAlertaActiva = parpadea && semaforo === "rojo";

  return (
    <div className="flex items-center gap-2">
      {/* Indicador de semáforo con pin expansivo cuando hay alerta activa */}
      <span
        className="relative flex h-3 w-3 items-center justify-center"
        title={`Estado: ${semaforo}`}
      >
        {mostrarAlertaActiva && (
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${estilo.ping}`}
          />
        )}
        <span
          className={`relative inline-flex h-2.5 w-2.5 rounded-full ${estilo.dot}`}
        />
      </span>

      {/* Sobre con rebote suave cuando hay mensajes nuevos sin leer */}
      <Mail
        className={`h-4 w-4 ${estilo.icon} ${
          mostrarAlertaActiva ? "animate-bounce" : parpadea ? "animate-pulse" : ""
        }`}
      />

      {/* Contador leídos / total */}
      <span
        className={`rounded-md border px-2 py-0.5 text-xs font-medium ${estilo.badge} ${
          mostrarAlertaActiva ? "ring-1 ring-red-300 font-semibold" : ""
        }`}
      >
        {leidos}/{total}
      </span>
    </div>
  );
};

export default AvfColumnaMensajes;