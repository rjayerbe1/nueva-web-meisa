import { NextRequest } from "next/server"
import { limpiarNit, portalJson, respuestaError } from "@/lib/proveedores/cert-ret-portal"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const CORREO_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/

// Envía un código de 6 dígitos al correo NUEVO para comprobar que el proveedor lo recibe.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const nit = limpiarNit(body?.nit)
    const correo = String(body?.correo ?? "").trim().toLowerCase()
    if (!nit || !CORREO_RE.test(correo)) {
      return Response.json(
        { error: { codigo: "datos_invalidos", mensaje: "Revisa el NIT y el correo." } },
        { status: 400 },
      )
    }
    await portalJson("/solicitud/codigo-correo", { nit, correo }, req)
    return Response.json({ ok: true })
  } catch (e) {
    return respuestaError(e)
  }
}
