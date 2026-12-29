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
  const [visible, setVisible] = useState(false)
  const analiticaCargada = useRef(false)

  useEffect(() => {
    const actual = leerDecision()
    setDecision(actual)
    setVisible(actual === null)
    if (actual === "rechazada") borrarCookiesAnalitica()

    const abrir = () => setVisible(true)
    const cambio = (e: Event) => {
      const nueva = (e as CustomEvent<Decision>).detail
      // gtag ya cargado no se puede descargar: se recarga la página sin él.
      if (nueva === "rechazada" && analiticaCargada.current) {
        ;(window as unknown as Record<string, boolean>)[`ga-disable-${gaId}`] = true
        window.location.reload()
        return
      }
      setDecision(nueva)
      setVisible(false)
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
      {visible && (
        <section
          aria-labelledby="aviso-cookies-titulo"
          className="fixed inset-x-0 bottom-0 z-[100] print:hidden border-t border-slate-200 bg-white/95 shadow-[0_-8px_30px_rgba(15,23,42,0.12)] backdrop-blur"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 md:flex-row md:items-center md:gap-8 lg:px-12">
            <div className="flex-1">
              <h2 id="aviso-cookies-titulo" className="font-lato text-base font-bold text-slate-900">
                Usamos cookies
              </h2>
              <p className="mt-1 font-lato text-sm leading-relaxed text-slate-600">
                Las necesarias mantienen tu sesión en los portales de acceso y recuerdan esta elección. Con tu
                autorización usamos además Google Analytics para saber, de forma agregada, cómo se usa el sitio.
                Puedes cambiar tu decisión cuando quieras.{" "}
                <Link href="/politica-cookies" className="font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-800">
                  Política de cookies
                </Link>
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row md:flex-none">
              <button
                type="button"
                onClick={() => guardarDecision("rechazada")}
                className="min-h-[44px] border border-slate-300 bg-white px-5 font-lato text-sm font-bold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Solo necesarias
              </button>
              <button
                type="button"
                onClick={() => guardarDecision("aceptada")}
                className="min-h-[44px] border border-blue-700 bg-blue-700 px-5 font-lato text-sm font-bold text-white transition-colors hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Aceptar analítica
              </button>
            </div>
          </div>
        </section>
      )}
    </>
  )
}

/** Botón «Configurar cookies»: reabre el aviso para cambiar la decisión. */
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
