import type { Metadata } from "next"
import Link from "next/link"
import { BotonConfigurarCookies } from "@/components/privacidad/AvisoCookies"
import { DURACION_DIAS } from "@/lib/privacidad/consentimiento"

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "Qué cookies usa meisa.com.co, para qué sirve cada una y cómo cambiar tu decisión.",
  alternates: { canonical: "/politica-cookies" },
}

interface Fila {
  nombre: string
  quien: string
  para: string
  dura: string
}

// Inventario revisado contra el código y el sitio en producción. Si se agrega
// una herramienta que escriba cookies, se añade aquí y se sube VERSION en
// lib/privacidad/consentimiento.ts para volver a pedir la autorización.
const NECESARIAS: Fila[] = [
  {
    nombre: "meisa_consentimiento",
    quien: "MEISA",
    para: "Recordar si aceptaste o rechazaste la analítica.",
    dura: `${DURACION_DIAS} días`,
  },
  {
    nombre: "meisa_cert_ret",
    quien: "MEISA",
    para: "Mantener abierta la sesión del portal de certificados de retención para proveedores. Solo viaja a ese portal.",
    dura: "2 horas",
  },
  {
    nombre: "__Host-next-auth.csrf-token, __Secure-next-auth.callback-url",
    quien: "MEISA",
    para: "Proteger el formulario de inicio de sesión del panel interno y volver a la página de origen.",
    dura: "Hasta cerrar el navegador",
  },
  {
    nombre: "__Secure-next-auth.session-token",
    quien: "MEISA",
    para: "Mantener la sesión del personal de MEISA en el panel interno.",
    dura: "Hasta 30 días o hasta cerrar sesión",
  },
  {
    nombre: "__Secure-next-auth.state, __Secure-next-auth.pkce.code_verifier",
    quien: "MEISA",
    para: "Completar con seguridad el inicio de sesión del personal con su cuenta de Google.",
    dura: "15 minutos",
  },
]

const ANALITICA: Fila[] = [
  {
    nombre: "_ga, _ga_4KPN0N39VK",
    quien: "Google (Google Analytics 4)",
    para: "Contar visitas y saber, de forma agregada, qué páginas se consultan y desde dónde llegan.",
    dura: "Hasta 2 años",
  },
]

function Tabla({ filas }: { filas: Fila[] }) {
  return (
    <div className="overflow-x-auto border border-slate-200 bg-white">
      <table className="w-full min-w-[640px] text-left font-lato text-sm">
        <thead className="bg-slate-50 text-slate-700">
          <tr>
            <th className="px-4 py-3 font-bold">Cookie</th>
            <th className="px-4 py-3 font-bold">De quién</th>
            <th className="px-4 py-3 font-bold">Para qué</th>
            <th className="px-4 py-3 font-bold">Duración</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 text-slate-600">
          {filas.map((f) => (
            <tr key={f.nombre}>
              <td className="px-4 py-3 font-mono text-xs text-slate-900">{f.nombre}</td>
              <td className="px-4 py-3">{f.quien}</td>
              <td className="px-4 py-3">{f.para}</td>
              <td className="px-4 py-3 whitespace-nowrap">{f.dura}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const titulo = "mb-3 font-lato text-xl font-bold text-slate-900"
const parrafo = "font-lato text-base leading-relaxed text-slate-600"

export default function PoliticaCookiesPage() {
  return (
    <div className="bg-slate-50 pt-28 md:pt-36">
      <div className="mx-auto max-w-4xl space-y-10 px-4 pb-16 sm:px-6 md:pb-24 lg:px-12">
        <header>
          <h1 className="font-bebas text-5xl tracking-wide text-slate-900 md:text-6xl">Política de cookies</h1>
          <p className={`${parrafo} mt-4`}>
            Una cookie es un archivo pequeño que el sitio guarda en tu navegador. En meisa.com.co usamos las necesarias
            para que funcionen los portales de acceso y, solo si lo autorizas, las de Google Analytics.
          </p>
        </header>

        <section>
          <h2 className={titulo}>Cookies necesarias</h2>
          <p className={`${parrafo} mb-4`}>
            Sin ellas no se puede iniciar sesión en los portales ni recordar tu elección. No sirven para seguirte ni
            para publicidad, y no se pueden desactivar desde el aviso.
          </p>
          <Tabla filas={NECESARIAS} />
        </section>

        <section>
          <h2 className={titulo}>Cookies de analítica (con tu autorización)</h2>
          <p className={`${parrafo} mb-4`}>
            Google Analytics no se carga hasta que eliges «Aceptar analítica» en el aviso. Si eliges «Solo
            necesarias», no se carga y borramos sus cookies. No se usa en el panel interno.
          </p>
          <Tabla filas={ANALITICA} />
        </section>

        <section>
          <h2 className={titulo}>Otros datos que guarda el navegador</h2>
          <p className={parrafo}>
            El asistente de chat guarda en el almacenamiento local de tu navegador un identificador aleatorio de la
            conversación (<span className="font-mono text-sm">meisa_chat_session</span>) y si ya viste su aviso de
            bienvenida. Cuando envías tus datos de contacto desde el chat, Cloudflare Turnstile comprueba que no seas
            un programa automático. Los videos de YouTube solo se cargan cuando les das reproducir, desde
            youtube-nocookie.com.
          </p>
        </section>

        <section>
          <h2 className={titulo}>Cambiar tu decisión</h2>
          <p className={`${parrafo} mb-4`}>
            Puedes cambiarla en cualquier momento. También puedes borrar las cookies desde la configuración de tu
            navegador.
          </p>
          <BotonConfigurarCookies className="min-h-[44px] border border-blue-700 bg-blue-700 px-5 font-lato text-sm font-bold text-white transition-colors hover:bg-blue-800" />
        </section>

        <section>
          <h2 className={titulo}>Tus datos personales</h2>
          <p className={parrafo}>
            El tratamiento de tus datos personales y la forma de ejercer tus derechos están en la{" "}
            <Link href="/politica-datos" className="font-semibold text-blue-700 underline underline-offset-2">
              Política de Tratamiento de Datos
            </Link>{" "}
            de MEISA Metálicas e Ingeniería S.A.S.
          </p>
        </section>
      </div>
    </div>
  )
}
