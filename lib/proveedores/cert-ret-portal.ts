import type { NextRequest } from "next/server"
import JSZip from "jszip"

/**
 * Puente con `certRetPortal` (Cloud Function de produccion-reportes, us-east1).
 * Contrato: reportes-produccion/docs/certificados-retencion/contrato-portal.md
 * y docs/portal-certificados-retencion.md de este repo.
 *
 * La web NO guarda cifras, PDF ni RUT: cada ruta /api/proveedores/certificados/*
 * reenvía al backend con la clave compartida, que nunca llega al navegador.
 *
 * Modo de prueba: con CERT_RET_PORTAL_MOCK=1 y fuera de producción, responde
 * con datos de ejemplo (NIT 900420488, código 123456) para revisar pantallas.
 */

const URL_BASE =
  process.env.CERT_RET_PORTAL_URL ||
  "https://us-east1-produccion-reportes.cloudfunctions.net/certRetPortal"

export const COOKIE_SESION = "meisa_cert_ret"
export const COOKIE_PATH = "/api/proveedores/certificados"

export type TipoCertificado = "FTE" | "TIM" | "IVA" | "ICA"

export interface Tercero {
  nit: string
  nombre: string
}

export interface Certificado {
  id: string
  tipo: TipoCertificado | string
  titulo: string
  anio: number
  periodo: string
  periodoTexto: string
  ciudad: string | null
  base: number
  retenido: number
  codigoVerificacion: string
  expedido: string | null
}

export class ErrorPortal extends Error {
  constructor(
    public status: number,
    public codigo: string,
    mensaje: string,
  ) {
    super(mensaje)
  }
}

const MENSAJE_CAIDA =
  "No pudimos conectarnos con el sistema de certificados. Intenta de nuevo en unos minutos."

export function ipCliente(req: NextRequest): string {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "sin-ip"
  ).slice(0, 64)
}

/** Deja solo los dígitos del NIT; si viene con guion, quita el dígito de verificación. */
export function limpiarNit(valor: unknown): string {
  const s = String(valor ?? "").trim()
  const sinDv = s.includes("-") ? s.slice(0, s.lastIndexOf("-")) : s
  const d = sinDv.replace(/\D/g, "")
  return d.length >= 5 && d.length <= 15 ? d : ""
}

function mockActivo() {
  return process.env.CERT_RET_PORTAL_MOCK === "1" && process.env.NODE_ENV !== "production"
}

async function llamar(ruta: string, body: unknown, req: NextRequest): Promise<Response> {
  const clave = process.env.CERT_RET_PORTAL_API_KEY
  if (!clave) {
    console.error("[cert-ret] falta CERT_RET_PORTAL_API_KEY")
    throw new ErrorPortal(503, "interno", MENSAJE_CAIDA)
  }
  let res: Response
  try {
    res = await fetch(`${URL_BASE}${ruta}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${clave}`,
        "X-Cliente-IP": ipCliente(req),
        "X-Cliente-UA": (req.headers.get("user-agent") || "").slice(0, 300),
      },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(55_000),
    })
  } catch (e) {
    console.error("[cert-ret] sin conexión", ruta, e)
    throw new ErrorPortal(502, "interno", MENSAJE_CAIDA)
  }
  if (!res.ok) {
    let codigo = "interno"
    let mensaje = MENSAJE_CAIDA
    try {
      const j = await res.json()
      if (j?.error?.codigo) codigo = j.error.codigo
      if (j?.error?.mensaje) mensaje = j.error.mensaje
    } catch {
      /* respuesta sin JSON */
    }
    // La clave mala es un problema nuestro, no del proveedor.
    if (codigo === "clave_invalida") {
      console.error("[cert-ret] el backend rechazó la clave")
      throw new ErrorPortal(502, "interno", MENSAJE_CAIDA)
    }
    throw new ErrorPortal(res.status, codigo, mensaje)
  }
  return res
}

export async function portalJson<T>(ruta: string, body: unknown, req: NextRequest): Promise<T> {
  if (mockActivo()) return mock(ruta, body) as T
  const res = await llamar(ruta, body, req)
  return (await res.json()) as T
}

async function archivo(res: Response, defecto: string) {
  const disp = res.headers.get("content-disposition") || ""
  const m = /filename="?([^";]+)"?/i.exec(disp)
  return { bytes: await res.arrayBuffer(), nombre: m?.[1] || defecto }
}

export async function portalPdf(
  token: string,
  id: string,
  req: NextRequest,
): Promise<{ bytes: ArrayBuffer; nombre: string }> {
  if (mockActivo()) return { bytes: pdfDeEjemplo(id), nombre: `${id}.pdf` }
  return archivo(await llamar("/certificados/pdf", { token, id }, req), `${id}.pdf`)
}

/** «Descargar todos»: el backend arma el .zip (ruta 4b del contrato). Sin año = todos. */
export async function portalZip(
  token: string,
  anio: number | null,
  req: NextRequest,
): Promise<{ bytes: ArrayBuffer; nombre: string }> {
  const defecto = `Certificados de retencion MEISA${anio ? ` - ${anio}` : ""}.zip`
  if (mockActivo()) return { bytes: await zipDeEjemplo(anio), nombre: defecto }
  const body = anio ? { token, anio } : { token }
  return archivo(await llamar("/certificados/zip", body, req), defecto)
}

/** Respuesta JSON de error uniforme para el navegador. */
export function respuestaError(e: unknown) {
  if (e instanceof ErrorPortal) {
    return Response.json({ error: { codigo: e.codigo, mensaje: e.message } }, { status: e.status })
  }
  console.error("[cert-ret]", e)
  return Response.json({ error: { codigo: "interno", mensaje: MENSAJE_CAIDA } }, { status: 500 })
}

/** Nombre de archivo seguro para Content-Disposition (ASCII + versión UTF-8). */
export function contentDisposition(nombre: string) {
  const ascii = nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w .()-]/g, "_")
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(nombre)}`
}

// ── Modo de prueba (solo desarrollo) ───────────────────────────────────────

const MOCK_TERCERO: Tercero = { nit: "900.420.488-7", nombre: "HERMA SOLUCIONES SAS" }
const MOCK_CERTS: Certificado[] = [
  {
    id: "ICA-2026-B5-Bogota-900420488", tipo: "ICA",
    titulo: "Certificado de retención de industria y comercio", anio: 2026, periodo: "B5",
    periodoTexto: "Bimestre 5 de 2026 (septiembre y octubre)", ciudad: "Bogotá, D.C.",
    base: 2937329, retenido: 28374, codigoVerificacion: "CR-261201-36adf247", expedido: "2026-12-01",
  },
  {
    id: "IVA-2026-B5-900420488", tipo: "IVA", titulo: "Certificado de retención de IVA",
    anio: 2026, periodo: "B5", periodoTexto: "Bimestre 5 de 2026 (septiembre y octubre)",
    ciudad: "Jamundí", base: 2937329, retenido: 83714, codigoVerificacion: "CR-261201-8a1c03de", expedido: "2026-12-01",
  },
  {
    id: "ICA-2026-B4-Bogota-900420488", tipo: "ICA",
    titulo: "Certificado de retención de industria y comercio", anio: 2026, periodo: "B4",
    periodoTexto: "Bimestre 4 de 2026 (julio y agosto)", ciudad: "Bogotá, D.C.",
    base: 5120000, retenido: 49459, codigoVerificacion: "CR-261002-1f2e3d4c", expedido: "2026-10-02",
  },
  {
    id: "FTE-2025-A-900420488", tipo: "FTE", titulo: "Certificado de retención en la fuente",
    anio: 2025, periodo: "A", periodoTexto: "Año gravable 2025", ciudad: "Jamundí",
    base: 48250000, retenido: 1930000, codigoVerificacion: "CR-260310-77bb12aa", expedido: "2026-03-10",
  },
  {
    id: "TIM-2025-A-900420488", tipo: "TIM", titulo: "Certificado de retención del impuesto de timbre",
    anio: 2025, periodo: "A", periodoTexto: "Año gravable 2025", ciudad: "Jamundí",
    base: 12000000, retenido: 180000, codigoVerificacion: "CR-260310-5e6f7a8b", expedido: "2026-03-10",
  },
  {
    id: "IVA-2025-B6-900420488", tipo: "IVA", titulo: "Certificado de retención de IVA",
    anio: 2025, periodo: "B6", periodoTexto: "Bimestre 6 de 2025 (noviembre y diciembre)",
    ciudad: "Jamundí", base: 7800000, retenido: 222300, codigoVerificacion: "CR-260115-0c9d8e7f", expedido: "2026-01-15",
  },
]

function mock(ruta: string, body: unknown): unknown {
  const b = (body || {}) as Record<string, string>
  switch (ruta) {
    case "/acceso/codigo":
      // Igual que el backend: el NIT tal cual y, si no aparece, sin el último dígito (DV pegado).
      return { ok: true, destino: ["900420488", "9004204887"].includes(limpiarNit(b.nit)) ? "ro****@herma.co" : null }
    case "/acceso/entrar":
      if (String(b.codigo) !== "123456") throw new ErrorPortal(400, "codigo_incorrecto", "El código no es correcto.")
      return {
        token: "mock-token-0123456789abcdef0123456789abcdef",
        expiraEn: new Date(Date.now() + 2 * 3600_000).toISOString(),
        tercero: MOCK_TERCERO,
      }
    case "/certificados":
      return { tercero: MOCK_TERCERO, certificados: MOCK_CERTS }
    case "/solicitud/codigo-correo":
      return { ok: true }
    case "/solicitud":
      if (String(b.codigoCorreo) !== "123456") throw new ErrorPortal(400, "codigo_incorrecto", "El código no es correcto.")
      return { ok: true, solicitudId: "900420488_mock" }
    default:
      throw new ErrorPortal(404, "no_encontrado", "Ruta no encontrada.")
  }
}

async function zipDeEjemplo(anio: number | null): Promise<ArrayBuffer> {
  const lista = MOCK_CERTS.filter((c) => !anio || c.anio === anio)
  if (!lista.length) throw new ErrorPortal(404, "no_encontrado", "No hay certificados para descargar.")
  const zip = new JSZip()
  for (const c of lista) zip.file(`${c.id} - HERMA SOLUCIONES SAS.pdf`, pdfDeEjemplo(c.id))
  return zip.generateAsync({ type: "arraybuffer", compression: "DEFLATE" })
}

function pdfDeEjemplo(id: string): ArrayBuffer {
  const texto = `Certificado de ejemplo ${id}`.replace(/[()\\]/g, "")
  const contenido = `BT /F1 14 Tf 72 720 Td (${texto}) Tj ET`
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${contenido.length} >>\nstream\n${contenido}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ]
  let pdf = "%PDF-1.4\n"
  const offsets: number[] = []
  objs.forEach((o, i) => {
    offsets.push(pdf.length)
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
  offsets.forEach((o) => (pdf += `${String(o).padStart(10, "0")} 00000 n \n`))
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  const buf = Buffer.from(pdf, "latin1")
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer
}
