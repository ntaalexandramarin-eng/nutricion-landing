/* =========================================================
   CONFIGURACIÓN PÚBLICA — links que cualquiera puede ver.
   Nunca pongas claves secretas en este archivo.
   ========================================================= */
window.SITE_CONFIG = {
  // Calendario de reservas. Google Calendar (citas): "https://calendar.app.google/XXXX"
  // o Calendly: "https://calendly.com/tu-usuario/primera-consulta"
  calendarioUrl: "https://calendly.com/REEMPLAZAR",
  calendarioIncrustado: true,

  // Respaldo: links de pago fijos, usados solo si el Worker aún no tiene Mercado Pago configurado
  pagos: {
    consulta: "https://mpago.la/REEMPLAZAR",
    mensual: "https://mpago.la/REEMPLAZAR",
    trimestral: "https://mpago.la/REEMPLAZAR"
  },

  // Contacto
  whatsapp: "56900000000",           // solo números, con código de país
  instagram: "https://instagram.com/REEMPLAZAR",
  email: "contacto@REEMPLAZAR.cl"
};
