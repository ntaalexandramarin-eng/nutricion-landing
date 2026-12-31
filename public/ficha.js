import { BLOQUES } from "./ficha-campos.js";

const $ = (id) => document.getElementById(id);
const form = $("ficha");

function nodo(tag, props = {}, ...hijos) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...hijos);
  return n;
}

function opcion(campo, o, tipo) {
  const [v, t] = Array.isArray(o) ? o : [o, o];
  return nodo("label", { className: "ficha-op" }, nodo("input", { type: tipo, name: campo.id, value: v }), " " + t);
}

function control(c) {
  if (c.tipo === "check") return nodo("label", { className: "ficha-op" }, nodo("input", { type: "checkbox", name: c.id }), " " + c.label);
  if (c.tipo === "multi") {
    return nodo("fieldset", {}, nodo("legend", { textContent: c.label }),
      nodo("div", { className: "ficha-opciones" }, ...c.opciones.map((o) => opcion(c, o, "checkbox"))));
  }
  if (c.tipo === "grupos") {
    return nodo("div", { className: "ficha-grupos" }, ...c.grupos.map((g) => nodo("details", {}, nodo("summary", { textContent: g.titulo }),
      nodo("div", { className: "ficha-opciones" }, ...g.opciones.map((o) => opcion(c, o, "checkbox"))))));
  }
  let campo;
  if (c.tipo === "textarea") campo = nodo("textarea", { rows: 3, maxLength: c.max });
  else if (c.tipo === "select") {
    campo = nodo("select", {}, nodo("option", { value: "", textContent: "Elegir" }),
      ...c.opciones.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return nodo("option", { value: v, textContent: t }); }));
  } else {
    campo = nodo("input", { type: c.tipo });
    if (c.max) campo.maxLength = c.max;
    if (c.tipo === "number") { campo.min = c.min; campo.max = c.maxv; campo.inputMode = "numeric"; }
    if (c.auto) campo.autocomplete = c.auto;
  }
  campo.name = c.id;
  if (c.req) campo.required = true;
  return nodo("label", { className: c.fila ? "ficha-fila" : "" }, c.label + (c.req ? " *" : ""), campo);
}

const secciones = BLOQUES.map((b) => {
  const s = nodo("section", { hidden: true }, nodo("h2", { textContent: b.titulo }));
  if (b.intro) s.append(nodo("p", { textContent: b.intro }));
  if (b.imagen) {
    s.append(nodo("a", { href: b.imagen.src, target: "_blank", rel: "noopener", title: "Ver más grande" },
      nodo("img", { className: "ficha-img", src: b.imagen.src, alt: b.imagen.alt, loading: "lazy" })));
    s.append(nodo("p", { className: "ficha-nota", textContent: "Toca la imagen para verla más grande." }));
  }
  s.append(...b.campos.map(control));
  return s;
});
$("bloques").append(...secciones);

// Máximo de opciones en los bloques que lo piden
for (const c of BLOQUES.flatMap((b) => b.campos).filter((c) => c.maximo)) {
  form.addEventListener("change", (e) => {
    if (e.target.name === c.id && form.querySelectorAll(`[name="${c.id}"]:checked`).length > c.maximo) {
      e.target.checked = false;
      $("estado").textContent = `Puedes elegir hasta ${c.maximo}.`;
    }
  });
}

let actual = 0;
function mostrar(i) {
  actual = i;
  secciones.forEach((s, n) => (s.hidden = n !== i));
  const ultimo = i === secciones.length - 1;
  $("cierre").hidden = !ultimo;
  $("enviar").hidden = !ultimo;
  $("siguiente").hidden = ultimo;
  $("atras").hidden = i === 0;
  $("paso").textContent = `Bloque ${i + 1} de ${secciones.length}: ${BLOQUES[i].titulo}`;
  $("avance").value = (i + 1) / secciones.length;
  $("estado").textContent = "";
}

// Revisa solo los campos obligatorios y con formato del bloque visible
function bloqueValido(i) {
  const malo = [...secciones[i].querySelectorAll("input, select, textarea")].find((el) => !el.checkValidity());
  if (!malo) return true;
  mostrar(i);
  $("estado").textContent = "Revisa el campo marcado antes de continuar.";
  malo.focus();
  malo.reportValidity();
  return false;
}

function irA(i) {
  mostrar(i);
  form.scrollIntoView({ block: "start" });
}

$("siguiente").addEventListener("click", () => bloqueValido(actual) && irA(actual + 1));
$("atras").addEventListener("click", () => irA(actual - 1));
form.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.tagName === "INPUT") e.preventDefault();
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  for (let i = 0; i < secciones.length; i++) if (!bloqueValido(i)) return;
  if (!$("consentimiento").checked) {
    $("estado").textContent = "Para enviar, marca la autorización.";
    return;
  }
  const datos = { consentimiento: true, sitio_web: form.elements.sitio_web.value };
  for (const c of BLOQUES.flatMap((b) => b.campos)) {
    if (c.tipo === "multi" || c.tipo === "grupos") datos[c.id] = [...form.querySelectorAll(`[name="${c.id}"]:checked`)].map((x) => x.value);
    else if (c.tipo === "check") datos[c.id] = form.elements[c.id].checked;
    else datos[c.id] = form.elements[c.id].value;
  }
  $("enviar").disabled = true;
  $("estado").textContent = "Enviando…";
  try {
    const res = await fetch("/api/ficha", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(datos) });
    if (!res.ok) throw new Error(String(res.status));
    try { localStorage.setItem("paciente", "1"); } catch (e) {}
    form.replaceChildren(nodo("h2", { textContent: "Recibí tu ficha" }), nodo("p", { textContent: "La revisaré antes de tu consulta. Ya puedes cerrar esta página." }));
  } catch (err) {
    $("enviar").disabled = false;
    $("estado").textContent = err.message === "429" ? "Ya recibí varias fichas con este correo hoy." : "No se pudo enviar. Tus respuestas siguen aquí: inténtalo de nuevo.";
  }
});

mostrar(0);
