// Clases compartidas del portal de proveedores (cuerpo claro, como las páginas de vacantes).
export const tarjeta = "border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
export const etiqueta = "mb-2 block font-lato text-sm font-bold text-slate-800"
export const ayuda = "mt-1.5 font-lato text-sm text-slate-500"
export const campo =
  "w-full border border-slate-300 bg-white px-4 py-3 font-lato text-base text-slate-900 placeholder-slate-400 transition-colors focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 disabled:bg-slate-100"
export const botonPrimario =
  "inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-red-600 px-6 py-3 font-lato text-base font-bold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
export const botonSecundario =
  "inline-flex min-h-[44px] items-center justify-center gap-2 border border-slate-300 bg-white px-4 py-2.5 font-lato text-sm font-bold text-slate-800 transition-colors hover:border-blue-700 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
export const enlace = "font-lato text-sm font-bold text-blue-700 underline-offset-4 hover:underline"
export const cajaError = "flex items-start gap-2 border-l-4 border-red-600 bg-red-50 px-4 py-3 font-lato text-sm text-red-800"
export const cajaInfo = "flex items-start gap-2 border-l-4 border-blue-700 bg-blue-50 px-4 py-3 font-lato text-sm text-slate-800"

export type ErrorApi = { error?: { codigo?: string; mensaje?: string } }

export async function leerError(res: Response): Promise<{ codigo: string; mensaje: string }> {
  try {
    const j = (await res.json()) as ErrorApi
    return {
      codigo: j.error?.codigo || "interno",
      mensaje: j.error?.mensaje || "Algo salió mal. Intenta de nuevo.",
    }
  } catch {
    return { codigo: "interno", mensaje: "Algo salió mal. Intenta de nuevo." }
  }
}
