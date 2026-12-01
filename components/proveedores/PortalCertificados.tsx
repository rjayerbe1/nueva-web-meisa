"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  Download,
  FileText,
  Info,
  Loader2,
  LogOut,
  Mail,
  ShieldCheck,
} from "lucide-react"
import {
  ayuda,
  botonPrimario,
  botonSecundario,
  cajaError,
  cajaInfo,
  campo,
  enlace,
  etiqueta,
  leerError,
  tarjeta,
} from "./estilos"

type Paso = "cargando" | "nit" | "codigo" | "lista"

interface Tercero {
  nit: string
  nombre: string
}

interface Certificado {
  id: string
  tipo: string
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

const TIPO: Record<string, { corto: string; orden: number; color: string }> = {
  FTE: { corto: "Retención en la fuente", orden: 1, color: "bg-blue-700 text-white" },
  TIM: { corto: "Timbre", orden: 2, color: "bg-slate-700 text-white" },
  IVA: { corto: "IVA", orden: 3, color: "bg-blue-100 text-blue-800" },
  ICA: { corto: "ICA", orden: 4, color: "bg-red-50 text-red-700" },
}

const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 })

/** Mes en que cierra el periodo: A = 12, B5 = 10, M03 = 3. Sirve para ordenar dentro del año. */
function mesCierre(p: string) {
  if (p === "A") return 12
  if (p.startsWith("B")) return Number(p.slice(1)) * 2
  return Number(p.slice(1)) || 0
}

function fechaCorta(iso: string | null) {
  if (!iso) return null
  const d = new Date(`${iso}T12:00:00`)
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })
}

function nombreDeDisposicion(h: string | null, defecto: string) {
  if (!h) return defecto
  const utf = /filename\*=UTF-8''([^;]+)/i.exec(h)
  if (utf) return decodeURIComponent(utf[1])
  const simple = /filename="?([^";]+)"?/i.exec(h)
  return simple?.[1] || defecto
}

export function PortalCertificados() {
  const [paso, setPaso] = useState<Paso>("cargando")
  const [nit, setNit] = useState("")
  const [nitEnviado, setNitEnviado] = useState("")
  const [destino, setDestino] = useState<string | null>(null)
  const [codigo, setCodigo] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [esperaReenvio, setEsperaReenvio] = useState(0)
  const [tercero, setTercero] = useState<Tercero | null>(null)
  const [certificados, setCertificados] = useState<Certificado[]>([])
  const [descargando, setDescargando] = useState<string | null>(null)
  const codigoRef = useRef<HTMLInputElement>(null)

  const cargarLista = useCallback(async (silencioso = false) => {
    try {
      const res = await fetch("/api/proveedores/certificados/lista", { cache: "no-store" })
      if (!res.ok) {
        const e = await leerError(res)
        if (!silencioso) setError(e.mensaje)
        setPaso("nit")
        return
      }
      const j = await res.json()
      if (!j.sesion) {
        if (j.vencida) setAviso("La sesión venció. Vuelve a entrar con el NIT.")
        setPaso("nit")
        return
      }
      setTercero(j.tercero)
      setCertificados(j.certificados || [])
      setPaso("lista")
    } catch {
      if (!silencioso) setError("No pudimos cargar los certificados. Revisa la conexión e intenta de nuevo.")
      setPaso("nit")
    }
  }, [])

  useEffect(() => {
    cargarLista(true)
  }, [cargarLista])

  useEffect(() => {
    if (esperaReenvio <= 0) return
    const t = setTimeout(() => setEsperaReenvio((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [esperaReenvio])

  useEffect(() => {
    if (paso === "codigo") codigoRef.current?.focus()
  }, [paso])

  async function pedirCodigo(e?: React.FormEvent) {
    e?.preventDefault()
    setError(null)
    setAviso(null)
    const limpio = nit.includes("-") ? nit.slice(0, nit.lastIndexOf("-")) : nit
    if (limpio.replace(/\D/g, "").length < 5) {
      setError("Escribe el NIT sin dígito de verificación, solo números.")
      return
    }
    setEnviando(true)
    try {
      const res = await fetch("/api/proveedores/certificados/acceso/codigo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nit }),
      })
      if (!res.ok) {
        setError((await leerError(res)).mensaje)
        return
      }
      const j = await res.json()
      setNitEnviado(j.nit)
      setDestino(j.destino)
      setCodigo("")
      setEsperaReenvio(45)
      setPaso("codigo")
    } catch {
      setError("No pudimos enviar el código. Revisa la conexión e intenta de nuevo.")
    } finally {
      setEnviando(false)
    }
  }

  async function entrar(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (codigo.length !== 6) {
      setError("El código tiene 6 dígitos.")
      return
    }
    setEnviando(true)
    try {
      const res = await fetch("/api/proveedores/certificados/acceso/entrar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nit: nitEnviado, codigo }),
      })
      if (!res.ok) {
        const er = await leerError(res)
        setError(er.mensaje)
        if (er.codigo === "codigo_vencido" || er.codigo === "demasiados_intentos") setEsperaReenvio(0)
        return
      }
      await cargarLista()
    } catch {
      setError("No pudimos validar el código. Revisa la conexión e intenta de nuevo.")
    } finally {
      setEnviando(false)
    }
  }

  async function salir() {
    await fetch("/api/proveedores/certificados/salir", { method: "POST" }).catch(() => null)
    setTercero(null)
    setCertificados([])
    setCodigo("")
    setNit("")
    setAviso(null)
    setError(null)
    setPaso("nit")
  }

  async function descargar(url: string, clave: string, defecto: string) {
    setError(null)
    setDescargando(clave)
    try {
      const res = await fetch(url, { cache: "no-store" })
      if (!res.ok) {
        const er = await leerError(res)
        if (er.codigo === "sesion_vencida") {
          setAviso("La sesión venció. Vuelve a entrar con el NIT.")
          setPaso("nit")
          return
        }
        setError(er.mensaje)
        return
      }
      const blob = await res.blob()
      const href = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = href
      a.download = nombreDeDisposicion(res.headers.get("content-disposition"), defecto)
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(href), 60_000)
    } catch {
      setError("No pudimos descargar el archivo. Revisa la conexión e intenta de nuevo.")
    } finally {
      setDescargando(null)
    }
  }

  const porAnio = useMemo(() => {
    const grupos = new Map<number, Certificado[]>()
    for (const c of certificados) {
      if (!grupos.has(c.anio)) grupos.set(c.anio, [])
      grupos.get(c.anio)!.push(c)
    }
    return Array.from(grupos.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([anio, lista]) => ({
        anio,
        lista: lista.sort(
          (a, b) =>
            mesCierre(b.periodo) - mesCierre(a.periodo) ||
            (TIPO[a.tipo]?.orden ?? 9) - (TIPO[b.tipo]?.orden ?? 9) ||
            String(a.ciudad).localeCompare(String(b.ciudad)),
        ),
        total: lista.reduce((s, c) => s + (c.retenido || 0), 0),
      }))
  }, [certificados])

  const urlActualizar = `/proveedores/certificados/actualizar-correo${nitEnviado ? `?nit=${nitEnviado}` : ""}`

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:py-14 lg:px-12">
      {paso === "cargando" && (
        <div className={`${tarjeta} flex items-center gap-3 font-lato text-slate-600`}>
          <Loader2 className="h-5 w-5 animate-spin text-blue-700" />
          Cargando…
        </div>
      )}

      {(paso === "nit" || paso === "codigo") && (
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className={tarjeta}>
              <PasosAcceso paso={paso === "nit" ? 1 : 2} />

              {aviso && (
                <p className={`${cajaInfo} mb-5`}>
                  <Info className="mt-0.5 h-4 w-4 flex-none text-blue-700" />
                  {aviso}
                </p>
              )}

              {paso === "nit" ? (
                <form onSubmit={pedirCodigo} noValidate>
                  <label htmlFor="nit" className={etiqueta}>
                    NIT de la empresa o cédula
                  </label>
                  <input
                    id="nit"
                    name="nit"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Ej.: 900420488"
                    value={nit}
                    onChange={(e) => setNit(e.target.value.replace(/[^\d.\- ]/g, "").slice(0, 20))}
                    className={campo}
                  />
                  <p className={ayuda}>Sin dígito de verificación. Si lo escribes con guion, lo quitamos.</p>

                  {error && (
                    <p className={`${cajaError} mt-5`} role="alert">
                      <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
                      {error}
                    </p>
                  )}

                  <button type="submit" disabled={enviando} className={`${botonPrimario} mt-6`}>
                    {enviando ? <Loader2 className="h-5 w-5 animate-spin" /> : <Mail className="h-5 w-5" />}
                    Enviar código a mi correo
                  </button>
                </form>
              ) : (
                <form onSubmit={entrar} noValidate>
                  {destino ? (
                    <p className="mb-5 font-lato text-base text-slate-700">
                      Enviamos un código de 6 dígitos a <strong className="text-slate-900">{destino}</strong>.
                      Vence en 10 minutos.
                    </p>
                  ) : (
                    <p className="mb-5 font-lato text-base text-slate-700">
                      Si el NIT <strong className="text-slate-900">{nitEnviado}</strong> tiene certificados y correo
                      registrado, te llegó un código de 6 dígitos. Vence en 10 minutos.
                    </p>
                  )}

                  <label htmlFor="codigo" className={etiqueta}>
                    Código
                  </label>
                  <input
                    ref={codigoRef}
                    id="codigo"
                    name="codigo"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="000000"
                    maxLength={6}
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className={`${campo} max-w-[220px] text-center font-mono text-2xl tracking-[0.4em]`}
                  />
                  <p className={ayuda}>Revisa también la carpeta de spam o correo no deseado.</p>

                  {error && (
                    <p className={`${cajaError} mt-5`} role="alert">
                      <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
                      {error}
                    </p>
                  )}

                  <button type="submit" disabled={enviando} className={`${botonPrimario} mt-6`}>
                    {enviando ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
                    Ver mis certificados
                  </button>

                  <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:flex-wrap sm:gap-x-6">
                    <button
                      type="button"
                      onClick={() => pedirCodigo()}
                      disabled={esperaReenvio > 0 || enviando}
                      className={`${enlace} text-left disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline`}
                    >
                      {esperaReenvio > 0 ? `Pedir otro código (en ${esperaReenvio} s)` : "Pedir otro código"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPaso("nit")
                        setError(null)
                      }}
                      className={`${enlace} text-left`}
                    >
                      Cambiar el NIT
                    </button>
                    <Link href={urlActualizar} className={enlace}>
                      No tengo acceso a ese correo
                    </Link>
                  </div>
                </form>
              )}
            </div>
          </div>

          <aside className="space-y-4 lg:col-span-5">
            <div className="border border-slate-200 bg-white p-5 sm:p-6">
              <div className="mb-3 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-700" />
                <h2 className="font-lato text-base font-bold text-slate-900">Cómo funciona</h2>
              </div>
              <ul className="space-y-2.5 font-lato text-sm leading-relaxed text-slate-600">
                <li>El código llega al correo que MEISA tiene registrado para el NIT, el mismo al que enviamos los certificados.</li>
                <li>Aquí están los certificados de retención en la fuente, IVA e ICA que ya expedimos, agrupados por año.</li>
                <li>Cada certificado trae un código de verificación para comprobar que es auténtico.</li>
              </ul>
            </div>
            <div className="border border-slate-200 bg-white p-5 sm:p-6">
              <h2 className="mb-2 font-lato text-base font-bold text-slate-900">¿Cambió el correo de tu empresa?</h2>
              <p className="mb-3 font-lato text-sm leading-relaxed text-slate-600">
                Pide el cambio con el RUT actualizado. Contabilidad lo revisa y te avisa al correo nuevo.
              </p>
              <Link href={urlActualizar} className={`${enlace} inline-flex items-center gap-1`}>
                Actualizar el correo <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}

      {paso === "lista" && tercero && (
        <div className="space-y-6 md:space-y-8">
          <div className={`${tarjeta} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
            <div>
              <p className="font-lato text-sm text-slate-500">Certificados de</p>
              <p className="font-lato text-lg font-bold leading-snug text-slate-900 sm:text-xl">{tercero.nombre}</p>
              <p className="font-lato text-sm text-slate-600">NIT {tercero.nit}</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {porAnio.length > 1 && (
                <button
                  type="button"
                  onClick={() => descargar("/api/proveedores/certificados/zip", "todos", "Certificados MEISA.zip")}
                  disabled={!!descargando}
                  className={botonSecundario}
                >
                  {descargando === "todos" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  Descargar todos ({certificados.length})
                </button>
              )}
              <button type="button" onClick={salir} className={`${botonSecundario} text-slate-600`}>
                <LogOut className="h-4 w-4" />
                Salir
              </button>
            </div>
          </div>

          {error && (
            <p className={cajaError} role="alert">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
              {error}
            </p>
          )}

          {porAnio.length === 0 && (
            <div className={`${tarjeta} font-lato text-slate-700`}>
              Todavía no hay certificados expedidos para este NIT. Si esperabas alguno, escríbenos a{" "}
              <a className={enlace} href="mailto:tesoreria@meisa.com.co">
                tesoreria@meisa.com.co
              </a>
              .
            </div>
          )}

          {porAnio.map(({ anio, lista, total }) => (
            <section key={anio} aria-labelledby={`anio-${anio}`}>
              <div className="mb-3 flex items-end justify-between gap-3 border-b-2 border-slate-900 pb-2">
                <div>
                  <h2 id={`anio-${anio}`} className="font-bebas text-4xl leading-none text-slate-900 md:text-5xl">
                    {anio}
                  </h2>
                  <p className="mt-1 font-lato text-sm text-slate-500">
                    {lista.length} {lista.length === 1 ? "certificado" : "certificados"} · retenido {pesos.format(total)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    descargar(`/api/proveedores/certificados/zip?anio=${anio}`, `anio-${anio}`, `Certificados MEISA ${anio}.zip`)
                  }
                  disabled={!!descargando}
                  className={`${botonSecundario} flex-none`}
                >
                  {descargando === `anio-${anio}` ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span className="hidden sm:inline">Descargar todos</span>
                  <span className="sm:hidden">Todos</span>
                </button>
              </div>

              <ul className="divide-y divide-slate-200 border border-slate-200 bg-white">
                {lista.map((c) => {
                  const t = TIPO[c.tipo] || { corto: c.tipo, orden: 9, color: "bg-slate-100 text-slate-700" }
                  return (
                    <li key={c.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-5">
                      <div className="flex min-w-0 flex-1 gap-3">
                        <FileText className="mt-0.5 hidden h-6 w-6 flex-none text-slate-400 sm:block" />
                        <div className="min-w-0">
                          <div className="mb-1.5 flex flex-wrap items-center gap-2">
                            <span className={`px-2 py-0.5 font-lato text-xs font-bold ${t.color}`}>{t.corto}</span>
                            {c.ciudad && <span className="font-lato text-xs text-slate-500">{c.ciudad}</span>}
                          </div>
                          <p className="font-lato text-base font-bold leading-snug text-slate-900">{c.periodoTexto}</p>
                          <p className="mt-0.5 font-lato text-sm text-slate-600">
                            Retenido <strong className="text-slate-900">{pesos.format(c.retenido)}</strong>
                            <span className="text-slate-400"> · </span>
                            base {pesos.format(c.base)}
                          </p>
                          <p className="mt-0.5 font-lato text-xs text-slate-400">
                            {c.expedido ? `Expedido el ${fechaCorta(c.expedido)} · ` : ""}
                            Verificación {c.codigoVerificacion}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          descargar(
                            `/api/proveedores/certificados/pdf?id=${encodeURIComponent(c.id)}`,
                            c.id,
                            `${c.id}.pdf`,
                          )
                        }
                        disabled={!!descargando}
                        className={`${botonSecundario} w-full sm:w-auto`}
                        aria-label={`Descargar ${t.corto} ${c.periodoTexto}${c.ciudad ? ` ${c.ciudad}` : ""}`}
                      >
                        {descargando === c.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                        Descargar
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}

          <p className="font-lato text-sm text-slate-500">
            ¿Falta un certificado o ves una cifra que no cuadra? Escríbenos a{" "}
            <a className={enlace} href="mailto:tesoreria@meisa.com.co">
              tesoreria@meisa.com.co
            </a>{" "}
            con el NIT y el periodo.
          </p>
        </div>
      )}
    </div>
  )
}

function PasosAcceso({ paso }: { paso: 1 | 2 }) {
  return (
    <div className="mb-6">
      <div className="mb-2 flex gap-1.5">
        <span className="h-1 flex-1 bg-red-600" />
        <span className={`h-1 flex-1 ${paso >= 2 ? "bg-red-600" : "bg-slate-200"}`} />
      </div>
      <p className="font-lato text-sm font-bold text-slate-500">
        Paso {paso} de 2 · {paso === 1 ? "Escribe el NIT" : "Escribe el código"}
      </p>
    </div>
  )
}
