(function () {
  var c = window.SITE_CONFIG || {};
  var links = {
    formulario: c.formularioUrl,
    calendario: c.calendarioUrl,
    instagram: c.instagram,
    email: c.email ? "mailto:" + c.email : "",
    whatsapp: c.whatsapp ? "https://wa.me/" + c.whatsapp + "?text=" + encodeURIComponent("Hola Alexandra, quiero información sobre tus planes de nutrición.") : ""
  };

  document.querySelectorAll("[data-link]").forEach(function (a) {
    var url = links[a.dataset.link];
    if (url) a.href = url;
  });

  document.querySelectorAll("[data-pay]").forEach(function (a) {
    var url = (c.pagos || {})[a.dataset.pay];
    if (url) a.href = url;
  });

  // Calendario incrustado
  var cal = document.getElementById("cal");
  if (cal && c.calendarioIncrustado && c.calendarioUrl && c.calendarioUrl.indexOf("REEMPLAZAR") === -1) {
    var src = c.calendarioUrl;
    if (src.indexOf("calendly.com") !== -1) {
      src += (src.indexOf("?") === -1 ? "?" : "&") + "hide_gdpr_banner=1&primary_color=6a4c93";
    }
    var f = document.createElement("iframe");
    f.src = src;
    f.title = "Agenda tu consulta";
    f.loading = "lazy";
    cal.appendChild(f);
  } else if (cal) {
    cal.classList.add("cal-empty");
    cal.textContent = "Aquí aparecerá tu calendario de agendamiento al configurar el link en config.js.";
  }

  document.getElementById("y").textContent = new Date().getFullYear();
})();
