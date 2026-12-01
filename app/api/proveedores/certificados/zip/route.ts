import { NextRequest, NextResponse } from "next/server"
import JSZip from "jszip"
import {
  COOKIE_SESION,
  contentDisposition,
  portalJson,
  portalPdf,
  respuestaError,
  type Certificado,
  type Tercero,
} from "@/lib/proveedores/cert-ret-portal"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
export const maxDuration = 120

const MAX_CERTIFICADOS = 80
const EN_PARALELO = 3

// «Descargar todos»: el contrato no trae ruta zip, así que se piden los PDF uno por
// uno al backend y se empacan aquí (en el celular, varias descargas seguidas las
// bloquea el navegador; un solo .zip sí funciona).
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
    const { tercero, certificados } = await portalJson<{ tercero: Tercero; certificados: Certificado[] }>(
      "/certificados",
      { token },
      req,
    )
    const lista = certificados.filter((c) => !anio || c.anio === anio).slice(0, MAX_CERTIFICADOS)
    if (!lista.length) {
      return NextResponse.json(
        { error: { codigo: "no_encontrado", mensaje: "No hay certificados para descargar." } },
        { status: 404 },
      )
    }

    const zip = new JSZip()
    const usados = new Set<string>()
    for (let i = 0; i < lista.length; i += EN_PARALELO) {
      const tanda = await Promise.all(lista.slice(i, i + EN_PARALELO).map((c) => portalPdf(token, c.id, req)))
      tanda.forEach(({ bytes, nombre }, j) => {
        const c = lista[i + j]
        let n = nombre.endsWith(".pdf") ? nombre : `${nombre}.pdf`
        if (usados.has(n)) n = `${c.id}.pdf`
        usados.add(n)
        zip.file(`${c.anio}/${n}`, bytes)
      })
    }
    const contenido = await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" })
    const nit = (tercero?.nit || "").replace(/[^\d-]/g, "")
    const nombreZip = `Certificados de retención MEISA ${nit}${anio ? ` ${anio}` : ""}.zip`
    return new Response(contenido, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": contentDisposition(nombreZip),
        "Cache-Control": "private, no-store",
      },
    })
  } catch (e) {
    return respuestaError(e)
  }
}
