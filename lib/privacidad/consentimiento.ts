// Consentimiento de cookies del sitio (Ley 1581 de 2012).
//
// Las cookies necesarias (sesión del panel, sesión del portal de proveedores y
// esta misma) no piden permiso. Google Analytics sí: no se carga hasta que la
// persona lo acepta, y si después lo rechaza se borran sus cookies.
//
// La decisión se guarda en una cookie propia de primera parte para que el
// servidor y el navegador la lean igual. Subir VERSION vuelve a preguntar a
// todos (por ejemplo, si se agrega otra herramienta de terceros).

export const COOKIE_CONSENTIMIENTO = "meisa_consentimiento"
export const VERSION = "1"
export const DURACION_DIAS = 180

/** Evento que reabre el aviso desde cualquier parte (footer, política). */
export const EVENTO_ABRIR = "meisa:configurar-cookies"
/** Evento que avisa a la página que la decisión cambió. */
export const EVENTO_CAMBIO = "meisa:consentimiento"

export type Decision = "aceptada" | "rechazada"

export function leerDecision(): Decision | null {
  if (typeof document === "undefined") return null
  const valor = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${COOKIE_CONSENTIMIENTO}=`))
    ?.slice(COOKIE_CONSENTIMIENTO.length + 1)
  if (!valor) return null
  const [version, analitica] = decodeURIComponent(valor).split(":")
  if (version !== VERSION) return null
  if (analitica === "si") return "aceptada"
  if (analitica === "no") return "rechazada"
  return null
}

export function guardarDecision(decision: Decision) {
  const valor = encodeURIComponent(`${VERSION}:${decision === "aceptada" ? "si" : "no"}`)
  const seguro = location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${COOKIE_CONSENTIMIENTO}=${valor}; path=/; max-age=${DURACION_DIAS * 86400}; SameSite=Lax${seguro}`
  if (decision === "rechazada") borrarCookiesAnalitica()
  window.dispatchEvent(new CustomEvent(EVENTO_CAMBIO, { detail: decision }))
}

export function abrirConfiguracion() {
  window.dispatchEvent(new Event(EVENTO_ABRIR))
}

// Google Analytics escribe _ga y _ga_<ID> en el dominio raíz (.meisa.com.co).
// Se borran en el host y en cada dominio padre para no dejar ninguna. Si gtag
// ya estaba cargado puede volver a escribirlas antes de recargar la página: por
// eso también se borran al cargar cuando la decisión es «rechazada».
export function borrarCookiesAnalitica() {
  const nombres = document.cookie
    .split("; ")
    .map((c) => c.split("=")[0])
    .filter((n) => n === "_ga" || n.startsWith("_ga_") || n === "_gid" || n === "_gat")
  const partes = location.hostname.split(".")
  const dominios = [""]
  for (let i = 0; i < partes.length - 1; i++) dominios.push(`; domain=.${partes.slice(i).join(".")}`)
  for (const n of nombres) {
    for (const d of dominios) document.cookie = `${n}=; path=/; max-age=0${d}`
  }
}
