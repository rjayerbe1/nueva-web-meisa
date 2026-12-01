import { NextRequest, NextResponse } from "next/server"
import {
  COOKIE_SESION,
  contentDisposition,
  portalZip,
  respuestaError,
} from "@/lib/proveedores/cert-ret-portal"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
export const maxDuration = 120

// «Descargar todos»: el backend arma el .zip (POST /certificados/zip). Con ?anio= solo ese año.
// En el celular, varias descargas seguidas las bloquea el navegador; un solo .zip sí funciona.
export async function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE_SESION)?.value
  if (!token) {
    return NextResponse.json(
      { error: { codigo: "sesion_vencida", mensaje: "La sesión venció. Vuelve a entrar con el NIT." } },
      { status: 401 },
    )
  }
  const anio = Number(req.nextUrl.searchParams.get("anio")) || null
  try {
    const { bytes, nombre } = await portalZip(token, anio, req)
    return new Response(bytes, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": contentDisposition(nombre),
        "Cache-Control": "private, no-store",
      },
    })
  } catch (e) {
    return respuestaError(e)
  }
}
