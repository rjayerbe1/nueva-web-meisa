import { NextRequest } from "next/server"
import { limpiarNit, portalJson, respuestaError } from "@/lib/proveedores/cert-ret-portal"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const MAX_RUT_BYTES = 5 * 1024 * 1024
const CORREO_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/

function error(codigo: string, mensaje: string, status = 400) {
  return Response.json({ error: { codigo, mensaje } }, { status })
}

// Solicitud de cambio de correo. El navegador manda multipart (el RUT como archivo);
// aquí se valida y se reenvía al backend en base64, como pide el contrato.
// La web no guarda el RUT: pasa directo a produccion-reportes.
export async function POST(req: NextRequest) {
  try {
    const form = await req.formData().catch(() => null)
    if (!form) return error("datos_invalidos", "Faltan datos de la solicitud.")
    if (String(form.get("website") || "")) return Response.json({ ok: true, solicitudId: null }) // honeypot

    const nit = limpiarNit(form.get("nit"))
    const razonSocial = String(form.get("razonSocial") || "").trim().slice(0, 200)
    const nombre = String(form.get("nombre") || "").trim().slice(0, 120)
    const cargo = String(form.get("cargo") || "").trim().slice(0, 120)
    const telefono = String(form.get("telefono") || "").replace(/[^\d+ ]/g, "").slice(0, 20)
    const correo = String(form.get("correo") || "").trim().toLowerCase()
    const codigoCorreo = String(form.get("codigoCorreo") || "").replace(/\D/g, "")
    const rut = form.get("rut")

    if (!nit || !razonSocial || !nombre || telefono.replace(/\D/g, "").length < 7) {
      return error("datos_invalidos", "Faltan datos de la solicitud.")
    }
    if (!CORREO_RE.test(correo)) return error("datos_invalidos", "Revisa el correo nuevo.")
    if (codigoCorreo.length !== 6) return error("datos_invalidos", "Escribe el código de 6 dígitos que llegó al correo nuevo.")
    if (!(rut instanceof File) || !rut.size) return error("archivo_invalido", "Adjunta el RUT en PDF.")
    if (rut.size > MAX_RUT_BYTES) return error("archivo_invalido", "El RUT debe ser un PDF de máximo 5 MB.")

    const buffer = Buffer.from(await rut.arrayBuffer())
    if (buffer.subarray(0, 5).toString() !== "%PDF-") {
      return error("archivo_invalido", "El archivo no es un PDF. Adjunta el RUT en PDF.")
    }

    const r = await portalJson<{ ok: boolean; solicitudId: string }>(
      "/solicitud",
      {
        nit,
        razonSocial,
        solicitante: { nombre, cargo, telefono },
        correo,
        codigoCorreo,
        rut: { nombre: (rut.name || "RUT.pdf").slice(0, 120), base64: buffer.toString("base64") },
      },
      req,
    )
    return Response.json({ ok: true, solicitudId: r.solicitudId })
  } catch (e) {
    return respuestaError(e)
  }
}
