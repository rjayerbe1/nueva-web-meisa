import type { Metadata } from "next"
import Link from "next/link"
import { DocumentoLegal, enlaceLegal, Lista, Numeral } from "@/components/legal/DocumentoLegal"

export const metadata: Metadata = {
  title: "Términos y condiciones de uso",
  description: "Condiciones de acceso y uso de meisa.com.co, sitio de Metálicas e Ingeniería S.A.S. (MEISA).",
  alternates: { canonical: "/terminos-y-condiciones" },
}

export default function TerminosPage() {
  return (
    <DocumentoLegal
      titulo="Términos y condiciones de uso"
      intro="Estos términos regulan el acceso y uso de meisa.com.co, sitio de Metálicas e Ingeniería S.A.S. (MEISA)."
    >
      <Numeral titulo="1. Titular del sitio">
        <Lista>
          <li>Razón social: Metálicas e Ingeniería S.A.S. (MEISA)</li>
          <li>NIT: 817000639-1</li>
          <li>Domicilio: Vía Panamericana 6 Sur – 195, Jamundí, Valle del Cauca, Colombia</li>
          <li>Teléfono: (602) 312 0050 al 53</li>
          <li>
            Correo:{" "}
            <a href="mailto:contacto@meisa.com.co" className={enlaceLegal}>
              contacto@meisa.com.co
            </a>
          </li>
        </Lista>
      </Numeral>

      <Numeral titulo="2. Aceptación">
        <p>
          Al navegar en el sitio, usted acepta estos términos. Si no está de acuerdo, le pedimos no utilizarlo. El envío
          de formularios con datos personales requiere, además, su autorización expresa.
        </p>
      </Numeral>

      <Numeral titulo="3. Finalidad del sitio">
        <p>
          El sitio presenta la trayectoria, los servicios y los proyectos de MEISA. También permite solicitar
          cotizaciones, enviar hojas de vida y, en el caso de los proveedores, descargar certificados tributarios.
        </p>
      </Numeral>

      <Numeral titulo="4. Uso permitido">
        <p>Usted puede consultar el sitio y compartir sus enlaces con fines lícitos. No está permitido:</p>
        <Lista>
          <li>Suministrar información falsa o suplantar a otra persona o empresa.</li>
          <li>Intentar acceder sin autorización a sistemas, cuentas o documentos.</li>
          <li>Introducir código malicioso o afectar la disponibilidad del sitio.</li>
          <li>
            Extraer contenido o datos de forma masiva o automatizada sin autorización escrita. Se exceptúa la indexación
            de los buscadores.
          </li>
          <li>Usar los formularios para enviar publicidad no solicitada.</li>
        </Lista>
      </Numeral>

      <Numeral titulo="5. Información técnica">
        <p>
          Las guías, comparativos, pesos por metro cuadrado y demás contenidos técnicos son informativos. No reemplazan
          el diseño, el cálculo ni el concepto de un profesional habilitado para un proyecto específico.
        </p>
      </Numeral>

      <Numeral titulo="6. Precios de referencia y cotizaciones">
        <p>
          Los precios publicados son rangos orientativos del mercado y no constituyen una cotización ni una oferta
          comercial. El valor de cada proyecto depende de sus planos, especificaciones, ubicación y alcance.
        </p>
        <p>
          El envío de un formulario tampoco genera un contrato. MEISA solo queda obligada por las cotizaciones formales
          que emita por escrito, en las condiciones y durante la vigencia que estas indiquen, y por los contratos que
          suscriba.
        </p>
      </Numeral>

      <Numeral titulo="7. Propiedad intelectual">
        <p>
          La marca MEISA, el logotipo, los textos, las fotografías, los videos, los planos, los modelos y el diseño del
          sitio pertenecen a MEISA o se usan con autorización de sus titulares. Las marcas y los nombres de clientes
          pertenecen a sus respectivos dueños.
        </p>
        <p>
          Su reproducción, modificación o uso comercial requiere autorización previa y escrita. Puede citar fragmentos
          breves si menciona la fuente e incluye el enlace al sitio.
        </p>
      </Numeral>

      <Numeral titulo="8. Archivos e información que usted envía">
        <p>
          Usted declara que tiene derecho a compartir los planos, hojas de vida y demás documentos que envíe. Conserva su
          propiedad, y MEISA los usará para atender la solicitud correspondiente.
        </p>
        <p>
          Si un documento es confidencial, indíquelo antes de enviarlo para acordar las condiciones de manejo.
        </p>
      </Numeral>

      <Numeral titulo="9. Portales con acceso restringido">
        <p>
          Algunos servicios, como la descarga de certificados para proveedores, exigen identificación o un código enviado
          al correo registrado. El usuario debe proteger sus datos de acceso e informar cualquier uso no autorizado.
        </p>
        <p>
          MEISA puede suspender un acceso cuando detecte un riesgo de seguridad o un uso contrario a estos términos.
        </p>
      </Numeral>

      <Numeral titulo="10. Asistente virtual">
        <p>
          Las respuestas del asistente del sitio son orientativas. No constituyen una cotización, un concepto técnico ni
          un compromiso contractual. Le recomendamos no incluir datos sensibles o confidenciales en la conversación.
        </p>
      </Numeral>

      <Numeral titulo="11. Enlaces y servicios de terceros">
        <p>
          El sitio incluye enlaces o contenidos de servicios como WhatsApp, Google Maps, LinkedIn, Instagram, Facebook, X
          y YouTube. Cada servicio se rige por sus propias condiciones y políticas de privacidad, que MEISA no controla.
        </p>
      </Numeral>

      <Numeral titulo="12. Disponibilidad y responsabilidad">
        <p>
          MEISA procura mantener el sitio disponible y su información actualizada, pero no garantiza un funcionamiento
          ininterrumpido ni libre de errores. Puede modificar, suspender o retirar contenidos.
        </p>
        <p>
          En la medida en que la ley lo permita, MEISA no responderá por daños derivados del uso indebido del sitio, de
          fallas ajenas a su control o de decisiones tomadas únicamente con base en su contenido informativo. Nada de lo
          anterior limita los derechos que la ley reconoce a los consumidores ni la responsabilidad que legalmente no
          pueda excluirse.
        </p>
      </Numeral>

      <Numeral titulo="13. Datos personales y cookies">
        <p>
          Los datos personales se tratan según la{" "}
          <Link href="/politica-datos" className={enlaceLegal}>
            Política de Tratamiento de Datos
          </Link>
          . El uso de cookies se explica en la{" "}
          <Link href="/politica-cookies" className={enlaceLegal}>
            Política de cookies
          </Link>
          .
        </p>
      </Numeral>

      <Numeral titulo="14. Cambios">
        <p>
          MEISA puede actualizar estos términos. La versión vigente será la publicada en el sitio, con su fecha de
          entrada en vigor. Los cambios no se aplicarán de forma retroactiva.
        </p>
      </Numeral>

      <Numeral titulo="15. Ley aplicable y controversias">
        <p>
          Estos términos se rigen por las leyes de la República de Colombia. Las partes buscarán primero una solución
          directa. Si no la alcanzan, podrán acudir a las autoridades y jueces competentes en Colombia.
        </p>
      </Numeral>

      <Numeral titulo="16. Contacto">
        <p>
          Para consultas sobre estos términos, escriba a{" "}
          <a href="mailto:juridica@meisa.com.co" className={enlaceLegal}>
            juridica@meisa.com.co
          </a>
          .
        </p>
      </Numeral>
    </DocumentoLegal>
  )
}
