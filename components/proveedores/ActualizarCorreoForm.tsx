"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AlertCircle, ArrowRight, CheckCircle2, FileUp, Loader2, Mail, X } from "lucide-react"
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

const MAX_RUT = 5 * 1024 * 1024
const CORREO_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/

type Errores = Partial<Record<"nit" | "razonSocial" | "nombre" | "telefono" | "correo" | "codigo" | "rut" | "acepto", string>>

function nitLimpio(v: string) {
  const sinDv = v.includes("-") ? v.slice(0, v.lastIndexOf("-")) : v
  return sinDv.replace(/\D/g, "")
}

function tamano(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export function ActualizarCorreoForm() {
  const params = useSearchParams()
  const [nit, setNit] = useState("")
  const [razonSocial, setRazonSocial] = useState("")
  const [nombre, setNombre] = useState("")
  const [cargo, setCargo] = useState("")
  const [telefono, setTelefono] = useState("")
  const [correo, setCorreo] = useState("")
  const [correoVerificado, setCorreoVerificado] = useState<string | null>(null)
  const [codigo, setCodigo] = useState("")
  const [rut, setRut] = useState<File | null>(null)
  const [acepto, setAcepto] = useState(false)
  const [honeypot, setHoneypot] = useState("")
  const [errores, setErrores] = useState<Errores>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [enviandoCodigo, setEnviandoCodigo] = useState(false)
  const [espera, setEspera] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const [listo, setListo] = useState(false)
  const archivoRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const n = params.get("nit")
    if (n) setNit(n.replace(/\D/g, "").slice(0, 15))
  }, [params])

  useEffect(() => {
    if (espera <= 0) return
    const t = setTimeout(() => setEspera((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [espera])

  // Si cambian el correo después de pedir el código, el código ya no sirve.
  const codigoPedido = correoVerificado !== null && correoVerificado === correo.trim().toLowerCase()

  async function enviarCodigo() {
    setErrorGeneral(null)
    const e: Errores = {}
    if (nitLimpio(nit).length < 5) e.nit = "Escribe el NIT sin dígito de verificación."
    if (!CORREO_RE.test(correo.trim())) e.correo = "Escribe un correo válido."
    setErrores((prev) => ({ ...prev, nit: e.nit, correo: e.correo }))
    if (e.nit || e.correo) return
    setEnviandoCodigo(true)
    try {
      const res = await fetch("/api/proveedores/certificados/solicitud/codigo-correo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nit: nitLimpio(nit), correo: correo.trim() }),
      })
      if (!res.ok) {
        setErrores((prev) => ({ ...prev, correo: undefined }))
        setErrorGeneral((await leerError(res)).mensaje)
        return
      }
      setCorreoVerificado(correo.trim().toLowerCase())
      setCodigo("")
      setEspera(45)
    } catch {
      setErrorGeneral("No pudimos enviar el código. Revisa la conexión e intenta de nuevo.")
    } finally {
      setEnviandoCodigo(false)
    }
  }

  function elegirArchivo(f: File | null) {
    setErrores((prev) => ({ ...prev, rut: undefined }))
    if (!f) return setRut(null)
    if (f.type && f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setErrores((prev) => ({ ...prev, rut: "El RUT debe estar en PDF." }))
      return
    }
    if (f.size > MAX_RUT) {
      setErrores((prev) => ({ ...prev, rut: `El archivo pesa ${tamano(f.size)}. El máximo es 5 MB.` }))
      return
    }
    setRut(f)
  }

  function validar(): Errores {
    const e: Errores = {}
    if (nitLimpio(nit).length < 5) e.nit = "Escribe el NIT sin dígito de verificación."
    if (razonSocial.trim().length < 2) e.razonSocial = "Escribe la razón social como aparece en el RUT."
    if (nombre.trim().length < 3) e.nombre = "Escribe tu nombre completo."
    if (telefono.replace(/\D/g, "").length < 7) e.telefono = "Escribe un teléfono de contacto."
    if (!CORREO_RE.test(correo.trim())) e.correo = "Escribe un correo válido."
    else if (!codigoPedido) e.codigo = "Primero pide el código al correo nuevo."
    else if (codigo.length !== 6) e.codigo = "Escribe el código de 6 dígitos que llegó al correo nuevo."
    if (!rut) e.rut = "Adjunta el RUT en PDF."
    if (!acepto) e.acepto = "Debes aceptar el tratamiento de datos para enviar la solicitud."
    return e
  }

  async function enviar(ev: React.FormEvent) {
    ev.preventDefault()
    setErrorGeneral(null)
    const e = validar()
    setErrores(e)
    if (Object.values(e).some(Boolean)) {
      const primero = Object.keys(e)[0]
      document.getElementById(`campo-${primero}`)?.scrollIntoView({ behavior: "smooth", block: "center" })
      return
    }
    setEnviando(true)
    try {
      const fd = new FormData()
      fd.set("nit", nitLimpio(nit))
      fd.set("razonSocial", razonSocial.trim())
      fd.set("nombre", nombre.trim())
      fd.set("cargo", cargo.trim())
      fd.set("telefono", telefono.trim())
      fd.set("correo", correo.trim())
      fd.set("codigoCorreo", codigo)
      fd.set("website", honeypot)
      fd.set("rut", rut as File)
      const res = await fetch("/api/proveedores/certificados/solicitud/enviar", { method: "POST", body: fd })
      if (!res.ok) {
        const er = await leerError(res)
        if (er.codigo === "codigo_incorrecto" || er.codigo === "codigo_vencido") setErrores({ codigo: er.mensaje })
        else if (er.codigo === "archivo_invalido") setErrores({ rut: er.mensaje })
        else setErrorGeneral(er.mensaje)
        return
      }
      setListo(true)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch {
      setErrorGeneral("No pudimos enviar la solicitud. Revisa la conexión e intenta de nuevo.")
    } finally {
      setEnviando(false)
    }
  }

  if (listo) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 md:py-14">
        <div className={tarjeta}>
          <CheckCircle2 className="mb-4 h-12 w-12 text-green-600" strokeWidth={1.5} />
          <h2 className="mb-3 font-lato text-2xl font-bold text-slate-900">Recibimos tu solicitud</h2>
          <p className="mb-2 font-lato text-base leading-relaxed text-slate-700">
            Te enviamos una confirmación a <strong>{correo.trim().toLowerCase()}</strong>.
          </p>
          <p className="mb-6 font-lato text-base leading-relaxed text-slate-700">
            Contabilidad revisa el RUT y, cuando apruebe el cambio, te avisa a ese correo. Desde ahí podrás entrar al
            portal y recibir los certificados.
          </p>
          <Link href="/proveedores/certificados" className={botonSecundario}>
            Volver a los certificados <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    )
  }

  const err = (k: keyof Errores) =>
    errores[k] ? (
      <p className="mt-1.5 flex items-start gap-1.5 font-lato text-sm text-red-700">
        <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
        {errores[k]}
      </p>
    ) : null

  const conError = (k: keyof Errores) => (errores[k] ? " border-red-500" : "")

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 md:py-14">
      <form onSubmit={enviar} noValidate className="space-y-6">
        <div className="absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden" aria-hidden="true">
          <label htmlFor="website">No llenar este campo</label>
          <input id="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </div>

        <p className={cajaInfo}>
          <Mail className="mt-0.5 h-4 w-4 flex-none text-blue-700" />
          <span>
            Usa este formulario si el correo que MEISA tiene registrado ya no existe o no tienes acceso a él. Necesitas el
            RUT en PDF, expedido hace menos de un año.
          </span>
        </p>

        {/* 1. Empresa */}
        <fieldset className={tarjeta}>
          <legend className="sr-only">Empresa</legend>
          <TituloSeccion n={1} texto="Empresa" />
          <div className="grid gap-5 sm:grid-cols-5">
            <div id="campo-nit" className="sm:col-span-2">
              <label htmlFor="nit" className={etiqueta}>
                NIT
              </label>
              <input
                id="nit"
                inputMode="numeric"
                placeholder="Ej.: 900420488"
                value={nit}
                onChange={(e) => setNit(e.target.value.replace(/[^\d.\- ]/g, "").slice(0, 20))}
                className={campo + conError("nit")}
              />
              <p className={ayuda}>Sin dígito de verificación.</p>
              {err("nit")}
            </div>
            <div id="campo-razonSocial" className="sm:col-span-3">
              <label htmlFor="razonSocial" className={etiqueta}>
                Razón social
              </label>
              <input
                id="razonSocial"
                autoComplete="organization"
                placeholder="Como aparece en el RUT"
                value={razonSocial}
                onChange={(e) => setRazonSocial(e.target.value.slice(0, 200))}
                className={campo + conError("razonSocial")}
              />
              {err("razonSocial")}
            </div>
          </div>
        </fieldset>

        {/* 2. Quién pide el cambio */}
        <fieldset className={tarjeta}>
          <legend className="sr-only">Quién pide el cambio</legend>
          <TituloSeccion n={2} texto="Quién pide el cambio" />
          <div className="grid gap-5 sm:grid-cols-2">
            <div id="campo-nombre" className="sm:col-span-2">
              <label htmlFor="nombre" className={etiqueta}>
                Nombre completo
              </label>
              <input
                id="nombre"
                autoComplete="name"
                value={nombre}
                onChange={(e) => setNombre(e.target.value.slice(0, 120))}
                className={campo + conError("nombre")}
              />
              {err("nombre")}
            </div>
            <div>
              <label htmlFor="cargo" className={etiqueta}>
                Cargo <span className="font-normal text-slate-500">(opcional)</span>
              </label>
              <input
                id="cargo"
                autoComplete="organization-title"
                placeholder="Ej.: contador, gerente"
                value={cargo}
                onChange={(e) => setCargo(e.target.value.slice(0, 120))}
                className={campo}
              />
            </div>
            <div id="campo-telefono">
              <label htmlFor="telefono" className={etiqueta}>
                Teléfono
              </label>
              <input
                id="telefono"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="Ej.: 310 000 0000"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value.replace(/[^\d+ ]/g, "").slice(0, 20))}
                className={campo + conError("telefono")}
              />
              {err("telefono")}
            </div>
          </div>
        </fieldset>

        {/* 3. Correo nuevo */}
        <fieldset className={tarjeta}>
          <legend className="sr-only">Correo nuevo</legend>
          <TituloSeccion n={3} texto="Correo nuevo" />
          <div id="campo-correo">
            <label htmlFor="correo" className={etiqueta}>
              Correo donde quieres recibir los certificados
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="correo"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="contabilidad@tuempresa.com"
                value={correo}
                onChange={(e) => setCorreo(e.target.value.slice(0, 160))}
                className={campo + conError("correo") + " sm:flex-1"}
              />
              <button
                type="button"
                onClick={enviarCodigo}
                disabled={enviandoCodigo || (codigoPedido && espera > 0)}
                className={`${botonSecundario} sm:min-h-[50px] sm:flex-none`}
              >
                {enviandoCodigo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                {codigoPedido ? (espera > 0 ? `Reenviar en ${espera} s` : "Reenviar código") : "Enviar código"}
              </button>
            </div>
            <p className={ayuda}>Te enviamos un código para comprobar que el correo funciona.</p>
            {err("correo")}
          </div>

          {codigoPedido && (
            <div id="campo-codigo" className="mt-5 border-t border-slate-200 pt-5">
              <label htmlFor="codigoCorreo" className={etiqueta}>
                Código que llegó a {correoVerificado}
              </label>
              <input
                id="codigoCorreo"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                maxLength={6}
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className={`${campo + conError("codigo")} max-w-[220px] text-center font-mono text-2xl tracking-[0.4em]`}
              />
              <p className={ayuda}>Vence en 30 minutos. Revisa también la carpeta de spam.</p>
              {err("codigo")}
            </div>
          )}
          {!codigoPedido && errores.codigo && <div id="campo-codigo">{err("codigo")}</div>}
        </fieldset>

        {/* 4. RUT */}
        <fieldset className={tarjeta}>
          <legend className="sr-only">RUT</legend>
          <TituloSeccion n={4} texto="RUT" />
          <div id="campo-rut">
            <input
              ref={archivoRef}
              id="rut"
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              onChange={(e) => {
                elegirArchivo(e.target.files?.[0] ?? null)
                e.target.value = ""
              }}
            />
            {rut ? (
              <div className="flex items-center gap-3 border border-slate-300 bg-slate-50 px-4 py-3">
                <FileUp className="h-5 w-5 flex-none text-blue-700" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-lato text-sm font-bold text-slate-900">{rut.name}</p>
                  <p className="font-lato text-xs text-slate-500">{tamano(rut.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setRut(null)}
                  className="p-2 text-slate-500 hover:text-red-600"
                  aria-label="Quitar el archivo"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <label
                htmlFor="rut"
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed px-4 py-8 text-center transition-colors hover:border-blue-700 hover:bg-blue-50/40 ${
                  errores.rut ? "border-red-400" : "border-slate-300"
                }`}
              >
                <FileUp className="h-8 w-8 text-slate-400" />
                <span className="font-lato text-base font-bold text-slate-800">Adjuntar el RUT</span>
                <span className="font-lato text-sm text-slate-500">PDF de máximo 5 MB, expedido hace menos de un año</span>
              </label>
            )}
            <p className={ayuda}>
              El correo nuevo debe aparecer en el RUT. Si no aparece, la solicitud puede tardar más.
            </p>
            {err("rut")}
          </div>
        </fieldset>

        <div id="campo-acepto">
          <label className="flex cursor-pointer items-start gap-3 font-lato text-sm leading-relaxed text-slate-700">
            <input
              type="checkbox"
              checked={acepto}
              onChange={(e) => setAcepto(e.target.checked)}
              className="mt-1 h-5 w-5 flex-none accent-blue-700"
            />
            <span>
              Autorizo a MEISA a tratar estos datos y el RUT solo para actualizar el correo de envío de certificados,
              según la{" "}
              <Link href="/politica-datos" className={enlace} target="_blank">
                política de tratamiento de datos
              </Link>
              .
            </span>
          </label>
          {err("acepto")}
        </div>

        {errorGeneral && (
          <p className={cajaError} role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
            {errorGeneral}
          </p>
        )}

        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/proveedores/certificados" className={enlace}>
            Volver a los certificados
          </Link>
          <button type="submit" disabled={enviando} className={botonPrimario}>
            {enviando ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
            Enviar solicitud
          </button>
        </div>
      </form>
    </div>
  )
}

function TituloSeccion({ n, texto }: { n: number; texto: string }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="flex h-7 w-7 flex-none items-center justify-center bg-slate-900 font-lato text-sm font-bold text-white">
        {n}
      </span>
      <h2 className="font-lato text-lg font-bold text-slate-900">{texto}</h2>
    </div>
  )
}
