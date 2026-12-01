import { NextResponse } from "next/server"
import { COOKIE_PATH, COOKIE_SESION } from "@/lib/proveedores/cert-ret-portal"

export const dynamic = "force-dynamic"

export async function POST() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set(COOKIE_SESION, "", { path: COOKIE_PATH, maxAge: 0 })
  return res
}
