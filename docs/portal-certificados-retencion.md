# Portal de certificados de retención (proveedores)

Pedido de Roberto del 1-dic-2026, a través de la sesión «🧾 Certificados retención» (repo
`reportes-produccion`). Los proveedores de MEISA entran con el NIT y un código que les llega al correo,
ven sus certificados de retención (fuente, timbre, IVA, ICA) por año y los descargan. Si ya no tienen
acceso a ese correo, piden el cambio con el RUT.

Contrato con el backend: `reportes-produccion/docs/certificados-retencion/contrato-portal.md`
(función `certRetPortal`, us-east1, proyecto `produccion-reportes`).

## Qué hay en este repo

| Pieza | Archivo |
|---|---|
| Portada: NIT → código → lista por año | `app/(public)/proveedores/certificados/page.tsx` + `components/proveedores/PortalCertificados.tsx` |
| Cambio de correo (noindex) | `app/(public)/proveedores/certificados/actualizar-correo/page.tsx` + `components/proveedores/ActualizarCorreoForm.tsx` |
| Cliente del backend (clave, IP, errores, modo de prueba) | `lib/proveedores/cert-ret-portal.ts` |
| Rutas API (servidor) | `app/api/proveedores/certificados/*` |
| Enlace en el pie (grupo «Empresa») | `app/(public)/layout.tsx` |

Rutas API de la web y a qué ruta del backend van:

| Web | Backend | Nota |
|---|---|---|
| `POST acceso/codigo` | `/acceso/codigo` | limpia el NIT (puntos, espacios y lo que va después de un guion); si el DV viene pegado, el backend prueba sin el último dígito |
| `POST acceso/entrar` | `/acceso/entrar` | guarda el token en la cookie httpOnly `meisa_cert_ret` (SameSite=Strict, path `/api/proveedores/certificados`, vence con `expiraEn`) |
| `GET lista` | `/certificados` | si la sesión venció, borra la cookie y la página vuelve al paso del NIT |
| `GET pdf?id=` | `/certificados/pdf` | devuelve el PDF tal cual |
| `GET zip[?anio=]` | `/certificados/zip` | «Descargar todos» (todo o un año); el .zip lo arma el backend |
| `POST salir` | — | borra la cookie |
| `POST solicitud/codigo-correo` | `/solicitud/codigo-correo` | |
| `POST solicitud/enviar` | `/solicitud` | el navegador manda multipart; la web valida PDF (`%PDF-`) y ≤ 5 MB y lo reenvía en base64. No se guarda nada en la web |

Las páginas son estáticas (ISR) y **no tocan Neon**: todo pasa por las rutas API hacia produccion-reportes.
Cada llamada lleva `Authorization: Bearer $CERT_RET_PORTAL_API_KEY`, `X-Cliente-IP` (de
`cf-connecting-ip` / `x-forwarded-for`) y `X-Cliente-UA`.

## Variables de entorno

- `CERT_RET_PORTAL_API_KEY` — **obligatoria**, solo servidor. Sin ella el portal responde «No pudimos
  conectarnos…». La fuente es Secret Manager de `produccion-reportes`
  (secreto `CERT_RET_PORTAL_API_KEY`). Desde el 1-dic-2026 está copiada al secreto de GitHub
  `CERT_RET_PORTAL_API_KEY` del repo, y los dos workflows (`deploy-to-cloudrun.yml` y
  `deploy-to-prod.yml`) la ponen en Cloud Run con `--update-env-vars`, igual que las otras claves de la
  web. Si se rota allá: `gcloud secrets versions access latest --secret=CERT_RET_PORTAL_API_KEY
  --project=produccion-reportes | gh secret set CERT_RET_PORTAL_API_KEY` y volver a desplegar dev y prod.
- `CERT_RET_PORTAL_URL` — opcional, por defecto
  `https://us-east1-produccion-reportes.cloudfunctions.net/certRetPortal`.
- `CERT_RET_PORTAL_MOCK=1` — solo desarrollo (se ignora con `NODE_ENV=production`): datos de ejemplo.
  NIT `900420488` (o `9004204887`, con el DV pegado), código `123456` (también para el código del
  correo nuevo). Trae los cuatro tipos (fuente, timbre, IVA, ICA) y simula el .zip.

Probar en local: `CERT_RET_PORTAL_MOCK=1 CERT_RET_PORTAL_API_KEY=x npx next dev -p 3107` y abrir
`/proveedores/certificados`.

## Decisiones de diseño

- Mismo lenguaje de la web: hero oscuro compacto con foto (como las páginas de vacantes), título en Bebas,
  cuerpo claro `stone-50` con tarjetas blancas, botón principal rojo MEISA, enlaces y foco en azul MEISA.
- Celular primero: botones de ancho completo y ≥ 44 px de alto, `inputMode` numérico para NIT y código,
  `autocomplete="one-time-code"` para que el teléfono sugiera el código.
- Textos en tipo oración y tuteo, como el resto del sitio (las etiquetas de formulario NO van en
  mayúsculas sostenidas, a diferencia de contacto, para que se lean mejor).
- Cuando el NIT no tiene certificados o correo (`destino: null`) se muestra el mismo paso del código con
  el texto «Si el NIT tiene certificados y correo registrado, te llegó un código», para no revelar qué
  NIT existen.
- La lista sale en el orden del backend (año ↓; dentro del año, el anual primero y luego bimestres y
  meses por su último mes); la web solo la agrupa por año.
- En `/proveedores/*` no sale el globo «¿Dudas sobre tu proyecto?» del chat comercial (tapaba el botón
  de enviar en el celular); el botón del chat sigue.
- La portada se puede indexar y está en el sitemap (`app/sitemap.ts`, prioridad 0.3); `actualizar-correo` va con `noindex`.


## Preguntas al backend

Respondidas por la sesión «🧾 Certificados retención» el 1-dic-2026 (sección «Respuestas a las
"Preguntas al backend"» de `contrato-portal.md`). Lo que cambió en la web va en cada punto.

1. **NIT con el DV pegado y sin guion** — el backend prueba el número tal cual y, si no tiene
   certificados, sin el último dígito (`acceso/codigo` y `acceso/entrar`). La web solo limpia puntos,
   espacios y lo que va después de un guion; el texto ahora dice «Con o sin dígito de verificación».
   (El formulario de cambio de correo sigue pidiendo el NIT sin DV, porque ese NIT se guarda tal cual.)
2. **Orden de periodos** — corregido en el backend; la web ya no reordena.
3. **Zip** — ruta nueva `POST /certificados/zip { token, anio? }` → `application/zip`. La web la usa
   para «Descargar todos» (por año y todo junto) y el simulador la imita. Cuenta una descarga por
   certificado incluido.
4. **RUT de menos de un año** — el backend lo marca en `revisionRut.menosDeUnAnio` para Jimena; no lo
   rechaza solo. La web lo sigue avisando en el texto.
5. **Timbre** — sí se muestra. Los textos de la portada ya lo nombran.
6. **Correo de contacto** — `tesoreria@meisa.com.co`, como está en la web.

Pendientes que no son preguntas: poner `CERT_RET_PORTAL_API_KEY` en Cloud Run y en los workflows
cuando Roberto dé la orden de desplegar, y confirmar que el cuerpo de `/solicitud` con un RUT de 5 MB
(~6,7 MB en base64) entra sin problema la primera vez que se pruebe contra el backend real.
