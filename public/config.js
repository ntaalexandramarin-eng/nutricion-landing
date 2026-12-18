/* =========================================================
   CONFIGURACIÓN PÚBLICA — links que cualquiera puede ver.
   Nunca pongas claves secretas en este archivo.
   ========================================================= */
window.SITE_CONFIG = {
  // Calendario de reservas. Google Calendar (citas): "https://calendar.app.google/XXXX"
  // o Calendly: "https://calendly.com/tu-usuario/primera-consulta"
  calendarioUrl: "https://calendly.com/nta-alexandramarin/30min",
  calendarioIncrustado: true,

  // Respaldo: links de pago fijos, usados solo si el Worker aún no tiene Mercado Pago configurado
  // Precio fijo en cada link (regular). Si cambias un precio en la página, cámbialo también en Mercado Pago.
  pagos: {
    consulta: "https://mpago.li/2AmARAn",         // Control de ingreso $45.000
    trimestral: "https://mpago.li/2SCLA8h",       // Plan 3 meses $105.000
    seguimiento: "https://mpago.la/1f7tTqh",      // Control de seguimiento $35.000
    ingresoOnline: "https://mpago.la/1ThS8yj",    // Control de ingreso online $35.000
    controlOnline: "https://mpago.la/1gEcLJ5",    // Control de seguimiento online $25.000
    antropometria: "https://mpago.la/1LJxqcY"     // Evaluación antropométrica $30.000
  },

  // Contacto
  whatsapp: "56975366611",           // solo números, con código de país
  instagram: "https://instagram.com/nutri.alemarin",
  email: "nta.alexandramarin@gmail.com"
};
