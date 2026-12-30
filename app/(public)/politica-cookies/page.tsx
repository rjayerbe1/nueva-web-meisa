import type { Metadata } from "next"
import Link from "next/link"
import { DocumentoLegal, enlaceLegal, Lista, Numeral } from "@/components/legal/DocumentoLegal"
import { BotonConfigurarCookies } from "@/components/privacidad/AvisoCookies"
import { DURACION_DIAS } from "@/lib/privacidad/consentimiento"

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "Qué cookies usa meisa.com.co, para qué sirven y cómo aceptarlas, rechazarlas o eliminarlas.",
  alternates: { canonical: "/politica-cookies" },
}

// Inventario revisado contra el código. Si se agrega una herramienta que guarde
// datos en el navegador, se añade aquí; si además tiene una finalidad nueva, se
// sube VERSION en lib/privacidad/consentimiento.ts para volver a preguntar.
const COOKIES: { nombre: string; tipo: string; proveedor: string; finalidad: string; duracion: string }[] = [
  {
    nombre: "_ga",
    tipo: "Analítica",
    proveedor: "Google Analytics",
    finalidad: "Distinguir a los visitantes",
    duracion: "Hasta 2 años",
  },
  {
    nombre: "_ga_4KPN0N39VK",
    tipo: "Analítica",
    proveedor: "Google Analytics",
    finalidad: "Mantener el estado de la sesión de medición",
    duracion: "Hasta 2 años",
  },
  {
    nombre: "meisa_consentimiento",
    tipo: "Necesaria",
    proveedor: "MEISA",
    finalidad: "Recordar si usted aceptó o rechazó las cookies",
    duracion: `${DURACION_DIAS} días`,
  },
  {
    nombre: "meisa_cert_ret",
    tipo: "Necesaria",
    proveedor: "MEISA",
    finalidad: "Mantener la sesión del portal de certificados para proveedores",
    duracion: "2 horas",
  },
  {
    nombre: "__Host-next-auth.csrf-token, __Secure-next-auth.callback-url",
    tipo: "Necesaria",
    proveedor: "MEISA",
    finalidad: "Proteger el inicio de sesión del panel interno y volver a la página de origen",
    duracion: "Hasta cerrar el navegador",
  },
  {
    nombre: "__Secure-next-auth.session-token",
    tipo: "Necesaria",
    proveedor: "MEISA",
    finalidad: "Mantener la sesión del personal de MEISA en el panel interno",
    duracion: "Hasta 30 días o hasta cerrar sesión",
  },
  {
    nombre: "__Secure-next-auth.state, __Secure-next-auth.pkce.code_verifier",
    tipo: "Necesaria",
    proveedor: "MEISA",
    finalidad: "Completar con seguridad el ingreso del personal con su cuenta de Google",
    duracion: "15 minutos",
  },
  {
    nombre: "nextauth.message",
    tipo: "Necesaria (almacenamiento local)",
    proveedor: "MEISA",
    finalidad: "Coordinar el estado de la sesión entre pestañas",
    duracion: "Hasta que se borre",
  },
  {
    nombre: "meisa_chat_session",
    tipo: "Necesaria (almacenamiento local)",
    proveedor: "MEISA",
    finalidad: "Identificar la conversación con el asistente virtual para poder continuarla",
    duracion: "Hasta que se borre",
  },
  {
    nombre: "meisa_chat_hint_seen",
    tipo: "Necesaria (almacenamiento local)",
    proveedor: "MEISA",
    finalidad: "Recordar que ya se mostró el saludo del asistente virtual",
    duracion: "Hasta que se borre",
  },
]

export default function PoliticaCookiesPage() {
  return (
    <DocumentoLegal
      titulo="Política de cookies"
      intro="Esta política explica qué cookies usa meisa.com.co, para qué sirven y cómo puede aceptarlas, rechazarlas o eliminarlas."
    >
      <Numeral titulo="1. Responsable">
        <p>
          El responsable es Metálicas e Ingeniería S.A.S. (MEISA), NIT 817000639-1, con domicilio en la Vía Panamericana
          6 Sur – 195, Jamundí, Valle del Cauca, Colombia.
        </p>
      </Numeral>

      <Numeral titulo="2. Qué son las cookies">
        <p>
          Son pequeños archivos que un sitio web guarda en su navegador. Permiten que el sitio funcione, recuerde sus
          preferencias o mida cómo se utiliza. Esta política también cubre tecnologías similares, como el almacenamiento
          local del navegador.
        </p>
      </Numeral>

      <Numeral titulo="3. Qué cookies usamos">
        <div className="overflow-x-auto border border-slate-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                {["Nombre", "Tipo", "Proveedor", "Finalidad", "Duración"].map((t) => (
                  <th key={t} scope="col" className="px-4 py-3 font-bold">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {COOKIES.map((c) => (
                <tr key={c.nombre} className="align-top">
                  <td className="max-w-[230px] break-words px-4 py-3 font-mono text-xs text-slate-900">{c.nombre}</td>
                  <td className="px-4 py-3">{c.tipo}</td>
                  <td className="px-4 py-3">{c.proveedor}</td>
                  <td className="px-4 py-3">{c.finalidad}</td>
                  <td className="px-4 py-3">{c.duracion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          El navegador puede acortar estos plazos. Google publica la{" "}
          <a
            href="https://support.google.com/analytics/answer/11397207?hl=es"
            target="_blank"
            rel="noopener noreferrer"
            className={enlaceLegal}
          >
            descripción y duración de las cookies de Analytics
          </a>
          .
        </p>
      </Numeral>

      <Numeral titulo="4. Qué información recopilan">
        <p>
          Las cookies analíticas pueden registrar un identificador del navegador, las páginas visitadas, el tiempo de
          navegación, el sitio de procedencia, el tipo de dispositivo y el sistema operativo. La conexión también
          transmite la dirección IP.
        </p>
        <p>
          Usamos estos datos para conocer el rendimiento del sitio y mejorar sus contenidos. Cuando la información
          permita identificar a una persona, la trataremos como dato personal.
        </p>
      </Numeral>

      <Numeral titulo="5. Su consentimiento">
        <p>
          Las cookies necesarias funcionan siempre, porque el sitio las requiere para operar. Las analíticas solo se
          activan si usted las acepta.
        </p>
        <p>
          Puede rechazarlas y seguir navegando. También puede cambiar su decisión en cualquier momento desde el enlace
          «Configurar cookies» del pie de página.
        </p>
        <BotonConfigurarCookies className="min-h-[44px] border border-slate-400 bg-white px-5 text-sm font-bold text-slate-900 transition-colors hover:border-slate-900" />
      </Numeral>

      <Numeral titulo="6. Cómo eliminarlas desde el navegador">
        <p>
          Chrome, Edge, Firefox y Safari permiten borrar o bloquear cookies desde su configuración de privacidad. Si
          bloquea las necesarias, algunas funciones, como los portales con acceso, pueden fallar.
        </p>
      </Numeral>

      <Numeral titulo="7. Servicios de terceros">
        <Lista>
          <li>
            <strong>Google Analytics:</strong> procesa los datos de medición, que pueden almacenarse fuera de Colombia.
          </li>
          <li>
            <strong>Google Maps:</strong> las páginas de contacto y de empresa ofrecen mapas de las plantas, que solo se
            cargan si usted los abre. Al cargarlos, Google recibe datos de conexión y puede usar sus propias cookies.
          </li>
          <li>
            <strong>YouTube:</strong> los videos solo se cargan cuando usted los reproduce, desde youtube-nocookie.com.
          </li>
          <li>
            <strong>Asistente virtual:</strong> genera sus respuestas con servicios de inteligencia artificial de
            Anthropic y Google. MEISA guarda las conversaciones.
          </li>
          <li>
            <strong>Cloudflare Turnstile:</strong> comprueba que quien usa el asistente virtual no sea un programa
            automático y para ello recibe datos de conexión.
          </li>
          <li>
            <strong>WhatsApp y redes sociales:</strong> al abrir estos enlaces, usted pasa a servicios con políticas
            propias.
          </li>
        </Lista>
        <p>
          Consulte la{" "}
          <a href="https://policies.google.com/privacy?hl=es" target="_blank" rel="noopener noreferrer" className={enlaceLegal}>
            Política de Privacidad de Google
          </a>{" "}
          para conocer su tratamiento de datos.
        </p>
      </Numeral>

      <Numeral titulo="8. Sus derechos">
        <p>
          Usted puede conocer, actualizar, rectificar y suprimir sus datos personales, y revocar su autorización. Escriba
          a{" "}
          <a href="mailto:juridica@meisa.com.co" className={enlaceLegal}>
            juridica@meisa.com.co
          </a>{" "}
          o llame al (602) 312 0050 al 53, ext. 110. El procedimiento y los plazos están en la{" "}
          <Link href="/politica-datos" className={enlaceLegal}>
            Política de Tratamiento de Datos
          </Link>
          .
        </p>
      </Numeral>

      <Numeral titulo="9. Cambios">
        <p>
          Actualizaremos esta política cuando cambien las cookies del sitio o la normativa. Si agregamos cookies con una
          finalidad nueva, volveremos a pedir su autorización.
        </p>
      </Numeral>
    </DocumentoLegal>
  )
}
