/**
 * Recibe los avisos del Worker, los anota en una planilla y te envía un correo.
 *
 * Instalación:
 * 1. Crea una Google Sheet nueva → Extensiones → Apps Script → pega este archivo.
 * 2. Configuración del proyecto → Propiedades del script → agrega TOKEN (una clave larga inventada por ti).
 * 3. Implementar → Nueva implementación → Aplicación web. Ejecutar como: yo. Acceso: cualquier usuario.
 * 4. En Cloudflare guarda como secretos NOTIFY_URL (la URL /exec) y NOTIFY_TOKEN (la misma clave).
 */
function doPost(e) {
  var cuerpo = JSON.parse(e.postData.contents);
  var token = PropertiesService.getScriptProperties().getProperty("TOKEN");
  if (!token || cuerpo.token !== token) return ContentService.createTextOutput("no");

  var d = cuerpo.datos || {};
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var hoja = libro.getSheetByName("Avisos") || libro.insertSheet("Avisos");
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(["Fecha", "Tipo", "Nombre", "Correo", "Teléfono", "Objetivo", "Plan", "Monto"]);
  }
  hoja.appendRow([new Date(), cuerpo.tipo, d.nombre, d.email || d.email_pagador, d.telefono, d.objetivo, d.plan, d.monto].map(seguro));

  var asuntos = {
    interesado_nuevo: "Nuevo interesado en la web",
    ficha_recibida: "Nueva ficha de ingreso: revisa tu panel",
    pago_aprobado: "Pago recibido",
    seguimiento_pendiente: "Interesado sin pago: escríbele"
  };
  var lineas = Object.keys(d).map(function (k) { return k + ": " + d[k]; });
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), asuntos[cuerpo.tipo] || cuerpo.tipo, lineas.join("\n"));

  return ContentService.createTextOutput("ok");
}

// Evita que un texto escrito por un visitante se ejecute como fórmula en la planilla
function seguro(v) {
  if (v === undefined || v === null) return "";
  return typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : v;
}
