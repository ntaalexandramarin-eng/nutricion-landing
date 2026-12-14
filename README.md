# Landing page · Alexandra Marín — Nutricionista Deportiva y Funcional

Sitio estático (HTML + CSS + JS, sin dependencias). Se publica gratis con **GitHub Pages**.

## Estructura
| Archivo | Para qué |
|---|---|
| `index.html` | Textos de la página (sobre mí, servicio, casos de éxito, planes y precios) |
| `config.js` | **Todos los links**: formulario, calendario, pagos, WhatsApp, Instagram, correo |
| `styles.css` | Colores y diseño (paleta morado / lila / verde) |
| `main.js` | Conecta los links de `config.js` con los botones |
| `img/` | Fotos: `alexandra.jpg`, `alexandra-2.jpg`, `caso-1.jpg`, `caso-2.jpg`, `caso-3.jpg` |

## Cómo cambiar los links
Edita `config.js` (en GitHub: abre el archivo → ícono del lápiz → guarda con "Commit changes").

- **Formulario precalificatorio**: link de Google Forms, Tally o Typeform.
- **Calendario**: link de Calendly o de una "página de reservas" de Google Calendar. Con `calendarioIncrustado: true` se muestra dentro de la página.
- **Pagos**: un link de pago por plan. Sirve cualquier pasarela que genere links de pago: Mercado Pago, Flow, Webpay (Transbank), Stripe.

## Publicar con GitHub Pages
1. En el repositorio: **Settings → Pages**.
2. En *Build and deployment*, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)` y guarda.
3. En 1–2 minutos la página queda en `https://<tu-usuario>.github.io/<nombre-del-repo>/`.
4. (Opcional) En la misma pantalla puedes conectar tu propio dominio.

## Pendiente de completar
- Fotos en `img/`
- Títulos y certificaciones en "Sobre mí"
- Testimonios reales (con autorización de cada paciente)
- Precios de cada plan
