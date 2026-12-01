import type { Metadata } from "next"
import { CabeceraPortal } from "@/components/proveedores/CabeceraPortal"
import { PortalCertificados } from "@/components/proveedores/PortalCertificados"

// Página estática: no consulta Neon. Los datos los trae el navegador desde
// /api/proveedores/certificados/* (que habla con produccion-reportes).
export const revalidate = 3600

export const metadata: Metadata = {
  alternates: { canonical: "/proveedores/certificados" },
  title: { absolute: "Certificados de retención para proveedores | MEISA" },
  description:
    "Descarga los certificados de retención en la fuente, timbre, IVA e ICA que MEISA expidió a tu empresa. Entra con el NIT y un código que llega a tu correo.",
}

export default function CertificadosProveedoresPage() {
  return (
    <div className="min-h-screen bg-stone-50 text-slate-950">
      <CabeceraPortal
        antetitulo="Proveedores"
        titulo="Certificados de retención"
        bajada="Descarga los certificados de retención en la fuente, timbre, IVA e ICA que MEISA expidió a tu empresa. Entra con el NIT y un código que te llega al correo registrado."
      />
      <PortalCertificados />
    </div>
  )
}
