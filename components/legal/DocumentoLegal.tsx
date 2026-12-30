import type { ReactNode } from "react"

/**
 * Fecha desde la que rigen los términos y la política de cookies («15 de enero
 * de 2027»). Se llena al publicar, cuando Jurídica apruebe los textos.
 */
export const VIGENCIA: string | null = null

export const enlaceLegal = "font-semibold text-blue-700 underline underline-offset-2"

export function DocumentoLegal({ titulo, intro, children }: { titulo: string; intro: string; children: ReactNode }) {
  return (
    <div className="bg-slate-50 pt-28 md:pt-36">
      <div className="mx-auto max-w-4xl space-y-10 px-4 pb-16 font-lato text-base leading-relaxed text-slate-600 sm:px-6 md:pb-24 lg:px-12">
        <header>
          <h1 className="font-bebas text-5xl tracking-wide text-slate-900 md:text-6xl">{titulo}</h1>
          <p className="mt-4">
            {intro}
            {VIGENCIA && ` Rige desde el ${VIGENCIA}.`}
          </p>
        </header>
        {children}
      </div>
    </div>
  )
}

export function Numeral({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold text-slate-900">{titulo}</h2>
      {children}
    </section>
  )
}

export function Lista({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2 pl-5">{children}</ul>
}
