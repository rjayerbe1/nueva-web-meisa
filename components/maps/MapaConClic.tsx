"use client"

import { useState } from "react"
import { MapPin } from "lucide-react"

interface Props {
  src: string
  /** Nombre del lugar, para el título del mapa y el lector de pantalla. */
  lugar: string
  oscuro?: boolean
  className?: string
}

/** Mapa de Google que no se carga (ni le envía datos a Google) hasta que la persona lo pide. */
export function MapaConClic({ src, lugar, oscuro = false, className = "" }: Props) {
  const [abierto, setAbierto] = useState(false)

  if (abierto) {
    return (
      <iframe
        src={src}
        title={`Mapa de ${lugar}`}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        className={className}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setAbierto(true)}
      aria-label={`Ver el mapa de ${lugar}`}
      className={`flex h-full w-full flex-col items-center justify-center gap-2 px-6 pt-6 text-center font-lato transition-colors ${
        oscuro ? "bg-slate-900 text-white/70 hover:bg-slate-800" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      }`}
    >
      <MapPin className="h-6 w-6" strokeWidth={1.75} aria-hidden />
      <span className={`text-sm font-bold ${oscuro ? "text-white" : "text-slate-900"}`}>Ver mapa</span>
      <span className="text-xs">Al abrirlo, Google recibe datos de tu conexión.</span>
    </button>
  )
}
