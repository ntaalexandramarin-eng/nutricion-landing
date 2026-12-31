// Recibe la ficha del paciente y la convierte al formato del Panel de Pacientes ({ base, visit }).
// Todo se valida contra la definición de campos: lo que no calza con ella se descarta.
import { BLOQUES, DIAS, COMIDAS } from "../public/ficha-campos.js";

const valor = (o) => (Array.isArray(o) ? o[0] : o);
const texto = (o) => (Array.isArray(o) ? o[1] : o);
const opcionesDe = (c) => (c.tipo === "grupos" ? c.grupos.flatMap((g) => g.opciones) : c.opciones || []);

function limpiar(campo, v) {
  if (campo.tipo === "check") return v === true;
  if (campo.tipo === "multi" || campo.tipo === "grupos") {
    const validas = opcionesDe(campo).map(valor);
    const lista = Array.isArray(v) ? [...new Set(v.filter((x) => validas.includes(x)))] : [];
    return campo.maximo ? lista.slice(0, campo.maximo) : lista;
  }
  const s = typeof v === "string" ? v.trim() : "";
  if (campo.tipo === "select") return campo.opciones.map(valor).includes(s) ? s : "";
  if (campo.tipo === "time") return /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : "";
  if (campo.tipo === "date") return /^(19|20)\d\d-\d\d-\d\d$/.test(s) ? s : "";
  if (campo.tipo === "number") return /^\d{1,3}$/.test(s) && Number(s) <= campo.maxv ? s : "";
  return s.slice(0, campo.max || 200);
}

export function leerRespuestas(body) {
  const r = {};
  for (const bloque of BLOQUES) for (const c of bloque.campos) r[c.id] = limpiar(c, body[c.id]);
  return r;
}

const unir = (...partes) => partes.filter(Boolean).join("\n");
const dato = (etiqueta, v) => (v && v.length ? `${etiqueta}: ${Array.isArray(v) ? v.join(", ") : v}` : "");
const comoObjeto = (lista) => Object.fromEntries(lista.map((x) => [x, true]));

export function aPanel(r) {
  const base = {
    dp_nombre: r.nombre,
    dp_email: r.email.toLowerCase(),
    dp_sexo: r.sexo,
    dp_fecha_nac: r.fecha_nac,
    dp_ocupacion: r.ocupacion,
    ant_diagnosticos: unir(r.diagnosticos, dato("Medicamentos", r.medicamentos)),
    ant_familiares: r.familiares,
    ant_cirugias: r.cirugias,
    int_sin_nada: r.sin_nada && !r.alergias.length && !r.intolerancias.length,
    int_alergias: r.alergias,
    int_intolerancias: r.intolerancias,
    int_reacciones: r.reacciones,
    int_detalle: r.alergia_detalle,
    pref_no_gustan: r.no_gustan,
    pref_favoritos: r.favoritos,
    pref_frecuentes: r.frecuentes,
  };
  const visit = {
    f: {
      motivo: unir(r.motivo, dato("Meta a 3 meses", r.meta_3m)),
      obj_otro: r.obj_otro,
      signo_otro: r.signo_otro,
      sue_dormir: r.dormir,
      sue_despertar: r.despertar,
      sue_descanso: r.descanso,
      sue_fatiga: r.fatiga,
      estres_estrategias: r.estres_estr,
      conocimiento: r.conocimiento,
      obs_alimentacion: unir(
        r.sin_suplementos ? "Suplementos: no consume" : dato("Suplementos", [...r.suplementos, r.supl_otro].filter(Boolean)),
        dato("Detalle de suplementos", r.supl_detalle),
        dato("Otras estrategias para el estrés", r.estres_otro),
        dato("Vasos de agua al día", r.agua),
        dato("Comidas fuera de casa por semana", r.fuera),
        dato("Alcohol", r.alcohol),
        dato("Café, té o mate", r.cafe),
        dato("Compra y cocina", r.cocina),
        dato("Molestias digestivas", r.digestion),
      ),
      acuerdos_consulta: "",
    },
    signs: comoObjeto(r.signos),
    activity: DIAS.map((dia, i) => ({ dia, items: [{ tipo: r[`act_${i}_tipo`], horario: r[`act_${i}_hora`], duracion: r[`act_${i}_min`] }] })),
    bristol: r.bristol ? Number(r.bristol) : null,
    // Grupo y porción quedan vacíos: la estimación la hace la nutricionista
    r24: COMIDAS.map((tiempo, i) => ({
      tiempo,
      noAplica: r[`com_${i}_na`] && !r[`com_${i}_txt`],
      rows: [{ hora: r[`com_${i}_hora`], alimento: r[`com_${i}_txt`], grupo: "", porcion: "" }],
    })),
    freq: {},
    stress: r.estres ? Number(r.estres) : null,
    objetivos: comoObjeto(r.objetivos),
    barreras: {},
    nivel: null,
    metas: {},
  };
  return { base, visit };
}

// Lista legible "pregunta / respuesta" que el panel muestra junto a la ficha
export function listaRespuestas(r) {
  const salida = [];
  for (const bloque of BLOQUES) {
    for (const c of bloque.campos) {
      const v = r[c.id];
      if (!v || (Array.isArray(v) && !v.length)) continue;
      const nombres = new Map(opcionesDe(c).map((o) => [valor(o), texto(o)]));
      const a = v === true ? "Sí" : (Array.isArray(v) ? v.map((x) => nombres.get(x) || x).join(", ") : nombres.get(v) || v);
      salida.push({ q: c.panel || c.label, a, destino: bloque.titulo, aplicado: true });
    }
  }
  return salida;
}
