"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { GoogleAnalytics } from "@next/third-parties/google"
import {
  abrirConfiguracion,
  borrarCookiesAnalitica,
  EVENTO_ABRIR,
  EVENTO_CAMBIO,
  guardarDecision,
  leerDecision,
  type Decision,
} from "@/lib/privacidad/consentimiento"

// Rutas internas: el panel y su inicio de sesión no se miden.
const SIN_ANALITICA = ["/admin", "/auth"]

type Vista = "cerrado" | "aviso" | "panel"

// El mismo para todos: aceptar no puede resaltar más que rechazar.
const BOTON =
  "min-h-[44px] border border-slate-400 bg-white px-5 text-sm font-bold text-slate-900 transition-colors hover:border-slate-900 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"

/**
 * Aviso de cookies y carga condicionada de Google Analytics.
 *
 * Mientras la persona no decide, el aviso queda visible y Analytics no se carga.
 * Aceptar carga Analytics; rechazar no lo carga y borra sus cookies. La decisión
 * se puede cambiar desde «Configurar cookies» (footer y política de cookies).
 */
export function AvisoCookies({ gaId }: { gaId: string }) {
  const pathname = usePathname() ?? "/"
  const [decision, setDecision] = useState<Decision | null>(null)
  const [vista, setVista] = useState<Vista>("cerrado")
  const analiticaCargada = useRef(false)

  useEffect(() => {
    const actual = leerDecision()
    setDecision(actual)
    setVista(actual === null ? "aviso" : "cerrado")
    if (actual === "rechazada") borrarCookiesAnalitica()

    const abrir = () => setVista("panel")
    const cambio = (e: Event) => {
      const nueva = (e as CustomEvent<Decision>).detail
      // gtag ya cargado no se puede descargar: se recarga la página sin él.
      if (nueva === "rechazada" && analiticaCargada.current) {
        ;(window as unknown as Record<string, boolean>)[`ga-disable-${gaId}`] = true
        window.location.reload()
        return
      }
      setDecision(nueva)
      setVista("cerrado")
    }
    window.addEventListener(EVENTO_ABRIR, abrir)
    window.addEventListener(EVENTO_CAMBIO, cambio)
    return () => {
      window.removeEventListener(EVENTO_ABRIR, abrir)
      window.removeEventListener(EVENTO_CAMBIO, cambio)
    }
  }, [gaId])

  const medir = decision === "aceptada" && !SIN_ANALITICA.some((r) => pathname.startsWith(r))
  if (medir) analiticaCargada.current = true

  // gtag no se descarga al pasar al panel con la navegación del sitio: se apaga
  // con la bandera oficial ga-disable mientras la ruta no se mide.
  useEffect(() => {
    if (analiticaCargada.current) {
      ;(window as unknown as Record<string, boolean>)[`ga-disable-${gaId}`] = !medir
    }
  }, [gaId, medir])

  return (
    <>
      {medir && <GoogleAnalytics gaId={gaId} />}
      {vista !== "cerrado" && (
        <section
          aria-labelledby="aviso-cookies-titulo"
          className="fixed inset-x-0 bottom-0 z-[100] max-h-[90vh] overflow-y-auto border-t border-slate-200 bg-white font-lato shadow-[0_-8px_30px_rgba(15,23,42,0.12)] print:hidden"
        >
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-12">
            {vista === "aviso" ? (
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
                <div className="flex-1">
                  <h2 id="aviso-cookies-titulo" className="text-base font-bold text-slate-900">
                    Uso de cookies
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    Usamos cookies necesarias para que el sitio funcione y, si usted lo autoriza, cookies de Google
                    Analytics para medir su uso. Consulte la{" "}
                    <Link href="/politica-cookies" className="font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-800">
                      Política de cookies
                    </Link>
                    .
                  </p>
                </div>
                <div className="grid gap-2 sm:grid-cols-3 lg:flex-none">
                  <button type="button" onClick={() => guardarDecision("aceptada")} className={BOTON}>
                    Aceptar
                  </button>
                  <button type="button" onClick={() => guardarDecision("rechazada")} className={BOTON}>
                    Rechazar
                  </button>
                  <button type="button" onClick={abrirConfiguracion} className={BOTON}>
                    Configurar
                  </button>
                </div>
              </div>
            ) : (
              <PanelCookies aceptada={decision === "aceptada"} cerrar={() => setVista(decision ? "cerrado" : "aviso")} />
            )}
          </div>
        </section>
      )}
    </>
  )
}

function PanelCookies({ aceptada, cerrar }: { aceptada: boolean; cerrar: () => void }) {
  const [analiticas, setAnaliticas] = useState(aceptada)
  const titulo = useRef<HTMLHeadingElement>(null)
  // Se abre desde un botón que está en otra parte de la página: el foco viene aquí.
  useEffect(() => titulo.current?.focus(), [])

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        guardarDecision(analiticas ? "aceptada" : "rechazada")
      }}
    >
      <h2 id="aviso-cookies-titulo" ref={titulo} tabIndex={-1} className="text-base font-bold text-slate-900 outline-none">
        Configurar cookies
      </h2>
      <div className="mt-3 divide-y divide-slate-200 border-y border-slate-200 text-sm text-slate-600">
        <div className="flex items-center justify-between gap-6 py-3">
          <p>
            <strong className="block text-slate-900">Necesarias</strong>
            Permiten el funcionamiento y la seguridad del sitio.
          </p>
          <span className="flex-none font-bold text-slate-900">Siempre activas</span>
        </div>
        <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-6 py-3">
          <span>
            <strong className="block text-slate-900">Analíticas</strong>
            Nos ayudan a saber qué páginas se visitan y cómo mejorar el sitio.
          </span>
          <span className="flex flex-none items-center gap-2 font-bold text-slate-900">
            {analiticas ? "Activadas" : "Desactivadas"}
            <input
              type="checkbox"
              checked={analiticas}
              onChange={(e) => setAnaliticas(e.target.checked)}
              className="h-5 w-5 accent-blue-700"
            />
          </span>
        </label>
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={cerrar} className={BOTON}>
          Volver
        </button>
        <button type="submit" className={BOTON}>
          Guardar preferencias
        </button>
      </div>
    </form>
  )
}

/** Botón «Configurar cookies»: abre el panel para cambiar la decisión. */
export function BotonConfigurarCookies({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={abrirConfiguracion}
      className={className}
    >
      Configurar cookies
    </button>
  )
}
