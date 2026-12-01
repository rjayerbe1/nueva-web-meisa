import type { Metadata } from "next"
import { Suspense } from "react"
import { CabeceraPortal } from "@/components/proveedores/CabeceraPortal"
import { ActualizarCorreoForm } from "@/components/proveedores/ActualizarCorreoForm"

export const revalidate = 3600

export const metadata: Metadata = {
  title: { absolute: "Actualizar el correo de certificados | MEISA" },
  description: "Pide el cambio del correo donde MEISA envía los certificados de retención de tu empresa.",
  robots: { index: false, follow: true },
}

export default function ActualizarCorreoPage() {
  return (
    <div className="min-h-screen bg-stone-50 text-slate-950">
      <CabeceraPortal
        antetitulo="Proveedores · certificados de retención"
        titulo="Actualizar el correo"
        bajada="Pide que los certificados lleguen a otro correo. Comprobamos el correo nuevo con un código y Contabilidad revisa el RUT antes de hacer el cambio."
        volver={{ href: "/proveedores/certificados", texto: "Volver a los certificados" }}
      />
      <Suspense fallback={null}>
        <ActualizarCorreoForm />
      </Suspense>
    </div>
  )
}
