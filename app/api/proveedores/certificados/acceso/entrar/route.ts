import { NextRequest, NextResponse } from "next/server"
import {
  COOKIE_PATH,
  COOKIE_SESION,
  limpiarNit,
  portalJson,
  respuestaError,
  type Tercero,
} from "@/lib/proveedores/cert-ret-portal"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

// Paso 2: valida el código. El token de 2 h queda en una cookie httpOnly que solo
// viaja a /api/proveedores/certificados/* (nunca a localStorage ni al JS de la página).
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const nit = limpiarNit(body?.nit)
    const codigo = String(body?.codigo ?? "").replace(/\D/g, "")
    if (!nit || codigo.length !== 6) {
      return NextResponse.json(
        { error: { codigo: "datos_invalidos", mensaje: "Escribe el código de 6 dígitos." } },
        { status: 400 },
      )
    }
    const r = await portalJson<{ token: string; expiraEn: string; tercero: Tercero }>(
      "/acceso/entrar",
      { nit, codigo },
      req,
    )
    const expira = new Date(r.expiraEn)
    const res = NextResponse.json({ ok: true, tercero: r.tercero, expiraEn: r.expiraEn })
    res.cookies.set(COOKIE_SESION, r.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: COOKIE_PATH,
      expires: Number.isNaN(expira.getTime()) ? new Date(Date.now() + 2 * 3600_000) : expira,
    })
    return res
  } catch (e) {
    return respuestaError(e)
  }
}
