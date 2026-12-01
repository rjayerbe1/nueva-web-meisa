import { NextRequest, NextResponse } from "next/server"
import {
  COOKIE_PATH,
  COOKIE_SESION,
  ErrorPortal,
  portalJson,
  respuestaError,
  type Certificado,
  type Tercero,
} from "@/lib/proveedores/cert-ret-portal"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE_SESION)?.value
  if (!token) return NextResponse.json({ sesion: false })
  try {
    const r = await portalJson<{ tercero: Tercero; certificados: Certificado[] }>(
      "/certificados",
      { token },
      req,
    )
    return NextResponse.json(
      { sesion: true, ...r },
      { headers: { "Cache-Control": "no-store" } },
    )
  } catch (e) {
    if (e instanceof ErrorPortal && e.codigo === "sesion_vencida") {
      const res = NextResponse.json({ sesion: false, vencida: true })
      res.cookies.set(COOKIE_SESION, "", { path: COOKIE_PATH, maxAge: 0 })
      return res
    }
    return respuestaError(e)
  }
}
