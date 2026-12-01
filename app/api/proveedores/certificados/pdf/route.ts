import { NextRequest } from "next/server"
import {
  COOKIE_SESION,
  contentDisposition,
  portalPdf,
  respuestaError,
} from "@/lib/proveedores/cert-ret-portal"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

// GET para que un enlace normal descargue el PDF (en el celular es lo que mejor funciona).
// La cookie es SameSite=Strict, así que otro sitio no puede disparar la descarga.
export async function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE_SESION)?.value
  const id = req.nextUrl.searchParams.get("id") || ""
  if (!token) {
    return Response.json(
      { error: { codigo: "sesion_vencida", mensaje: "La sesión venció. Vuelve a entrar con el NIT." } },
      { status: 401 },
    )
  }
  if (!id || id.length > 120) {
    return Response.json({ error: { codigo: "datos_invalidos", mensaje: "Certificado no válido." } }, { status: 400 })
  }
  try {
    const { bytes, nombre } = await portalPdf(token, id, req)
    return new Response(bytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": contentDisposition(nombre),
        "Cache-Control": "private, no-store",
      },
    })
  } catch (e) {
    return respuestaError(e)
  }
}
