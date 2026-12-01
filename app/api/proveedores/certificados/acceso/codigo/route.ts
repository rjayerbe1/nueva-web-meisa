import { NextRequest } from "next/server"
import { limpiarNit, portalJson, respuestaError } from "@/lib/proveedores/cert-ret-portal"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

// Paso 1: el proveedor escribe su NIT y le llega un código al correo que MEISA tiene registrado.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const nit = limpiarNit(body?.nit)
    if (!nit) {
      return Response.json(
        { error: { codigo: "datos_invalidos", mensaje: "Escribe el NIT sin dígito de verificación." } },
        { status: 400 },
      )
    }
    const r = await portalJson<{ ok: boolean; destino: string | null }>("/acceso/codigo", { nit }, req)
    return Response.json({ ok: true, nit, destino: r.destino ?? null })
  } catch (e) {
    return respuestaError(e)
  }
}
