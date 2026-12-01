import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

const HERO_IMG = "https://storage.googleapis.com/meisa-imagenes/site/hero/estructura-perspectiva.jpg"

interface Props {
  antetitulo: string
  titulo: string
  bajada: string
  volver?: { href: string; texto: string }
}

/** Hero compacto oscuro, el mismo de las páginas internas de la web (vacantes). */
export function CabeceraPortal({ antetitulo, titulo, bajada, volver }: Props) {
  return (
    <section className="relative overflow-hidden bg-slate-950 pb-10 pt-28 md:pb-16 md:pt-40">
      <Image src={HERO_IMG} alt="" fill priority sizes="100vw" className="object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 to-slate-950/40" />
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-12">
        {volver && (
          <Link
            href={volver.href}
            className="mb-5 inline-flex items-center gap-2 font-lato text-sm font-bold text-white/70 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            {volver.texto}
          </Link>
        )}
        <p className="mb-3 font-lato text-xs font-bold uppercase tracking-[0.2em] text-white/60 md:text-sm">
          {antetitulo}
        </p>
        <h1 className="max-w-3xl font-bebas text-[2.6rem] uppercase leading-[0.95] text-white sm:text-5xl md:text-6xl lg:text-7xl">
          {titulo}
        </h1>
        <p className="mt-5 max-w-2xl font-lato text-base leading-relaxed text-white/75 md:text-lg">{bajada}</p>
      </div>
    </section>
  )
}
