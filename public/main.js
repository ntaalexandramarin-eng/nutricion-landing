(function () {
  var c = window.SITE_CONFIG || {};
  // Los links sin completar (REEMPLAZAR o 000000) se ignoran para no mandar a nadie a una página rota
  var listo = function (u) { return Boolean(u) && u.indexOf("REEMPLAZAR") === -1; };

  var links = {
    calendario: c.calendarioUrl,
    instagram: c.instagram,
    email: listo(c.email) ? "mailto:" + c.email : "",
    whatsapp: c.whatsapp && c.whatsapp.indexOf("00000000") === -1
      ? "https://wa.me/" + c.whatsapp + "?text=" + encodeURIComponent("Hola Alexandra, quiero información sobre tus planes de nutrición.")
      : ""
  };
  document.querySelectorAll("[data-link]").forEach(function (a) {
    var url = links[a.dataset.link];
    if (listo(url)) a.href = url;
  });

  function guardar(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function leer(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }

  function enviar(ruta, datos) {
    return fetch(ruta, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(datos) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, status: r.status, data: j }; }); });
  }

  // Formulario precalificatorio
  var form = document.getElementById("form-lead");
  if (form) {
    var estado = document.getElementById("form-estado");
    var boton = form.querySelector("button");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var datos = Object.fromEntries(new FormData(form));
      datos.consentimiento = form.consentimiento.checked;
      boton.disabled = true;
      estado.textContent = "Enviando…";
      enviar("/api/lead", datos).then(function (r) {
        if (!r.ok) throw new Error(r.data.error);
        if (r.data.ref) guardar("ref", r.data.ref);
        form.reset();
        estado.textContent = "Recibí tu evaluación. Ahora elige tu plan.";
        document.getElementById("planes").scrollIntoView();
      }).catch(function () {
        estado.textContent = "No se pudo enviar. Revisa tu correo y vuelve a intentarlo, o escríbeme por WhatsApp.";
      }).then(function () { boton.disabled = false; });
    });
  }

  // Botones de pago: el Worker crea el cobro; si aún no está configurado, se usa el link de config.js
  var aviso = document.getElementById("pago-estado");
  document.querySelectorAll("[data-pay]").forEach(function (a) {
    var plan = a.dataset.pay;
    var respaldo = (c.pagos || {})[plan];
    if (listo(respaldo)) a.href = respaldo;
    a.addEventListener("click", function (e) {
      e.preventDefault();
      aviso.textContent = "Abriendo el pago…";
      var falla = function () {
        if (listo(respaldo)) { location.href = respaldo; return; }
        aviso.textContent = "El pago en línea todavía no está disponible. Escríbeme por WhatsApp para reservar.";
      };
      enviar("/api/checkout", { plan: plan, ref: leer("ref") }).then(function (r) {
        if (r.ok && r.data.url) location.href = r.data.url; else falla();
      }).catch(falla);
    });
  });

  // Calendario incrustado
  var cal = document.getElementById("cal");
  if (cal && c.calendarioIncrustado && listo(c.calendarioUrl)) {
    var f = document.createElement("iframe");
    f.src = c.calendarioUrl;
    f.title = "Agenda tu consulta";
    f.loading = "lazy";
    cal.appendChild(f);
  } else if (cal) {
    cal.classList.add("cal-empty");
    cal.textContent = "El calendario de reservas estará disponible pronto.";
  }

  // Paciente que vuelve: el navegador recuerda (solo un "sí") que ya completó la ficha o entró a su control
  try {
    if (localStorage.getItem("paciente") === "1" && document.getElementById("inicio")) {
      var aviso2 = document.createElement("div");
      aviso2.className = "volver";
      aviso2.appendChild(document.createTextNode("¿Vienes a tu control de seguimiento?"));
      var ir = document.createElement("a");
      ir.href = "control";
      ir.textContent = "Ir directo a mi control";
      aviso2.appendChild(ir);
      document.body.insertBefore(aviso2, document.body.firstChild);
    }
  } catch (e) {}

  var y = document.getElementById("y");
  if (y) y.textContent = new Date().getFullYear();
})();
