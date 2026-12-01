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
| `POST acceso/codigo` | `/acceso/codigo` | limpia el NIT (quita DV si viene con guion) |
| `POST acceso/entrar` | `/acceso/entrar` | guarda el token en la cookie httpOnly `meisa_cert_ret` (SameSite=Strict, path `/api/proveedores/certificados`, vence con `expiraEn`) |
| `GET lista` | `/certificados` | si la sesión venció, borra la cookie y la página vuelve al paso del NIT |
| `GET pdf?id=` | `/certificados/pdf` | devuelve el PDF tal cual |
| `GET zip[?anio=]` | `/certificados` + `/certificados/pdf` × N | «Descargar todos»: arma un .zip en el servidor (máx. 80, de a 3 en paralelo) |
| `POST salir` | — | borra la cookie |
| `POST solicitud/codigo-correo` | `/solicitud/codigo-correo` | |
| `POST solicitud/enviar` | `/solicitud` | el navegador manda multipart; la web valida PDF (`%PDF-`) y ≤ 5 MB y lo reenvía en base64. No se guarda nada en la web |

Las páginas son estáticas (ISR) y **no tocan Neon**: todo pasa por las rutas API hacia produccion-reportes.
Cada llamada lleva `Authorization: Bearer $CERT_RET_PORTAL_API_KEY`, `X-Cliente-IP` (de
`cf-connecting-ip` / `x-forwarded-for`) y `X-Cliente-UA`.

## Variables de entorno

- `CERT_RET_PORTAL_API_KEY` — **obligatoria**, solo servidor. Sin ella el portal responde «No pudimos
  conectarnos…». Hay que agregarla a los dos servicios de Cloud Run (`meisa-web-dev` y `meisa-web`) y a
  los workflows (`--update-env-vars` de `deploy-to-cloudrun.yml` y `deploy-to-prod.yml`) cuando Roberto
  dé la orden de desplegar. Todavía **no** está puesta.
- `CERT_RET_PORTAL_URL` — opcional, por defecto
  `https://us-east1-produccion-reportes.cloudfunctions.net/certRetPortal`.
- `CERT_RET_PORTAL_MOCK=1` — solo desarrollo (se ignora con `NODE_ENV=production`): datos de ejemplo.
  NIT `900420488`, código `123456` (también para el código del correo nuevo).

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
- La lista se ordena en la web por año ↓, mes de cierre del periodo ↓ (A = 12, B5 = 10, M03 = 3), tipo
  (fuente, timbre, IVA, ICA) y ciudad.
- En `/proveedores/*` no sale el globo «¿Dudas sobre tu proyecto?» del chat comercial (tapaba el botón
  de enviar en el celular); el botón del chat sigue.
- La portada se puede indexar (no está en el sitemap todavía); `actualizar-correo` va con `noindex`.

## Preguntas al backend

1. **NIT con DV pegado sin guion.** Si el proveedor escribe `9004204887` (con el DV al final y sin
   guion), ni la web ni `limpiarNit` del backend pueden saber que el 7 es el DV, y el NIT no se
   encuentra. ¿El backend puede probar también sin el último dígito cuando el NIT completo no existe
   (y el DV calculado coincide)? Por ahora la web pide «sin dígito de verificación».
2. **Orden de `/certificados`.** El backend ordena el periodo con `localeCompare` descendente, que mezcla
   mal anual, bimestres y meses del mismo año (`M10` > `B6` > `A`). La web lo reordena por mes de cierre,
   pero conviene corregirlo allá también.
3. **«Descargar todos».** No hay ruta zip; la web arma el .zip pidiendo los PDF uno por uno (cada uno
   suma a `descargasPortal`, así que un «descargar todos» de 10 cuenta 10 descargas). ¿Se agrega
   `POST /certificados/zip` en el backend, o se deja así? Si se deja, ¿está bien que cuente por PDF?
4. **`X-Cliente-UA`.** El backend lee esa cabecera en `/solicitud` pero el contrato no la menciona. La web
   ya la manda en todas las llamadas; agregarla al contrato.
5. **RUT «expedido hace menos de un año».** El contrato lo pide, pero el backend no lo valida (solo deja
   `revisionRut.fechaMasReciente` para Jimena). ¿Se queda como revisión manual de Jimena o el backend
   debe rechazarlo? La web solo lo avisa en el texto.
6. **Tamaño del cuerpo de `/solicitud`.** Un RUT de 5 MB viaja como ~6,7 MB de JSON en base64. Cabe en
   Cloud Functions v2 (32 MB), solo confirmar que no hay un límite de `express.json` más bajo en la
   función.
7. **Timbre.** El encargo habla de fuente, IVA e ICA, pero el backend también expide `TIM` (timbre). La
   web lo muestra si viene. ¿Debe salir en el portal?
8. **Correo de contacto.** La web muestra `tesoreria@meisa.com.co` para «falta un certificado o una
   cifra no cuadra». Confirmar que esa es la dirección (en el plan figura como «tesoreria@»).
9. **Clave compartida.** ¿Quién genera `CERT_RET_PORTAL_API_KEY` y la pone en Secret Manager de
   produccion-reportes? La web la necesita en Cloud Run de dev y prod (mismo backend para los dos: dev
   verá certificados reales, igual que pasa con la base de datos).
10. **Mensajes del backend.** Se muestran tal cual al proveedor; vienen con tuteo («Pide uno nuevo»),
    que cuadra con la web. Solo avisar si se cambian, porque la web no los traduce.
