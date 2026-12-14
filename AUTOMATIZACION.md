# Automatización en Cloudflare

Estado al 14-12-2026: la base de datos `nutricion-db` está creada en Cloudflare. El worker está escrito y probado en local, **todavía no desplegado**.

## Rutas de automatización

| Cuándo | Qué pasa solo |
|---|---|
| Alguien envía el formulario | Se guarda en D1 → aviso a tu correo y fila en una planilla |
| Elige un plan | El worker crea el cobro en Mercado Pago con el precio del servidor → la persona paga |
| Mercado Pago confirma | Se valida la firma, se verifica el pago, se marca "pagado" → aviso "Pago recibido" |
| Termina de pagar | `gracias.html` la lleva a agendar |
| 24 horas sin pago | Aviso "Interesado sin pago: escríbele" (una sola vez) |
| Falla un aviso | Se reintenta cada 30 minutos, hasta 5 veces |

## Qué ofrece Cloudflare para tu caso

| Servicio | Para qué | Costo | Cuándo |
|---|---|---|---|
| Workers + Static Assets | La página y las rutas | Gratis hasta 100.000 solicitudes diarias | Ahora |
| D1 | Interesados y pagos | Gratis con límites diarios | Ahora |
| Cron Triggers | Seguimientos y reintentos | Gratis (5 por cuenta) | Ahora |
| Workers Builds | Publica solo cada vez que subes cambios a GitHub | Plan gratis disponible | Ahora |
| Web Analytics | Visitas, para saber si vende | Gratis | Al publicar |
| Turnstile | Frenar spam en el formulario | Gratis | Si llega spam |
| Dominio + Email Routing | Correo tipo hola@tudominio | El dominio se paga; el enrutamiento es gratis | Recomendado |
| Email Sending (beta) | Correos automáticos al paciente | Plan Workers de pago (US$5/mes) y dominio | Fase 2 |
| Workflows / Queues | Secuencias de varios días | Hay plan gratis | Fase 2 |
| R2 | Guardar archivos (pautas, exámenes) | Requiere activarlo en el panel | No por ahora: datos de salud |

## Cómo activarlo

1. **GitHub Desktop:** *Push origin*.
2. **Cloudflare:** *Workers & Pages → Create → Import a repository* → `nutricion-landing`. Nombre del worker: `nutricion-landing`. Sin comando de build; comando de despliegue `npx wrangler deploy`.
3. **Planilla y correos:** sigue las instrucciones de `integraciones/apps-script.gs`.
4. **Mercado Pago:** crea una aplicación en Mercado Pago Developers. En Webhooks, evento *Pagos*, URL `https://<tu-worker>/api/webhooks/mercadopago`.
5. **Secretos** en Cloudflare (*Settings → Variables and Secrets*, tipo Secret): `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`, `NOTIFY_URL`, `NOTIFY_TOKEN`. No los escribas en el código ni los compartas por chat: el repositorio es público.
6. **Precios:** complétalos en `wrangler.jsonc` (`PRECIO_*`, solo números).
7. **Calendario:** en Google Calendar crea una "programación de citas" y pega el link en `public/config.js`.
8. **Prueba** con las credenciales de prueba de Mercado Pago antes de usar las reales.

## Antes de recibir datos reales
- Completa `public/privacidad.html` y revísalo con asesoría legal. En Chile la Ley 21.719 de datos personales rige desde diciembre de 2026 y trata los datos de salud como sensibles.
- El formulario pide solo lo necesario y el texto libre no se envía por correo.

## Fase 2
Crear la tarjeta del paciente en Trello al pagar, correo de bienvenida al paciente, recordatorio de control y encuesta para pedir testimonios (con autorización).

## Ficha de ingreso por bloques

- Página: `/ficha` (no aparece en el buscador ni en el menú; envía el enlace a cada paciente).
- `POST /api/ficha` valida las respuestas contra `public/ficha-campos.js`, las convierte al formato del Panel de Pacientes y las guarda en la tabla `fichas` de D1. No hay ruta pública para leerlas.
- El Panel de Pacientes (artefacto de claude.ai) las lee con el conector «Cloudflare Developer Platform», en la sección «Formularios». Al incorporarlas borra las respuestas de D1.
- Si el paciente no tiene ficha de ingreso, quedan como borrador. Si ya la tiene, se guardan aparte y la ficha no cambia.
- Pendiente: revisión legal del consentimiento (datos de salud, Ley 21.719; la base está en Estados Unidos).
