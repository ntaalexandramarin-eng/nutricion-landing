// Worker de automatización de la landing.
// Rutas: POST /api/lead · POST /api/ficha · POST /api/checkout · POST /api/webhooks/mercadopago · GET /api/health
// Cron: reintenta avisos pendientes y marca interesados sin pago para seguimiento.
//
// Secretos (panel de Cloudflare → Settings → Variables and Secrets):
//   MP_ACCESS_TOKEN, MP_WEBHOOK_SECRET   Mercado Pago
//   NOTIFY_URL, NOTIFY_TOKEN             Google Apps Script (correo + planilla)

import { leerRespuestas, aPanel, listaRespuestas } from "./ficha.js";

const PLANES = {
  consulta: { titulo: "Consulta nutricional", precio: "PRECIO_CONSULTA" },
  mensual: { titulo: "Plan nutricional 1 mes", precio: "PRECIO_MENSUAL" },
  trimestral: { titulo: "Proceso nutricional 3 meses", precio: "PRECIO_TRIMESTRAL" },
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const ruta = url.pathname;
    try {
      if (ruta === "/api/health") return json({ ok: true, pagos: Boolean(env.MP_ACCESS_TOKEN), avisos: Boolean(env.NOTIFY_URL) });
      if (ruta === "/api/webhooks/mercadopago" && request.method === "POST") return await webhookMercadoPago(request, env, ctx);
      if (request.method === "POST" && (ruta === "/api/lead" || ruta === "/api/checkout" || ruta === "/api/ficha")) {
        // Solo se aceptan envíos hechos desde la propia página
        if (request.headers.get("origin") !== url.origin) return json({ error: "origen_no_permitido" }, 403);
        const body = await leerJson(request, ruta === "/api/ficha" ? 40000 : 5000);
        if (body && ruta === "/api/ficha") return await crearFicha(body, env, ctx);
        if (!body) return json({ error: "datos_invalidos" }, 400);
        return ruta === "/api/lead" ? await crearLead(body, env, ctx) : await crearPago(body, url.origin, env);
      }
      if (ruta.startsWith("/api/")) return json({ error: "no_encontrado" }, 404);
      return env.ASSETS.fetch(request);
    } catch (err) {
      console.error(ruta, err && err.message);
      return json({ error: "error_interno" }, 500);
    }
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(tareasProgramadas(env));
  },
};

async function leerJson(request, maximo) {
  const texto = await request.text();
  if (texto.length > maximo) return null;
  try {
    const data = JSON.parse(texto);
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}

const limpio = (v, max) => String(v ?? "").trim().slice(0, max);

async function crearLead(body, env, ctx) {
  if (body.sitio_web) return json({ ok: true }); // trampa antispam: un humano no ve este campo
  const lead = {
    id: crypto.randomUUID(),
    nombre: limpio(body.nombre, 80),
    email: limpio(body.email, 120).toLowerCase(),
    telefono: limpio(body.telefono, 30),
    objetivo: limpio(body.objetivo, 60),
    entrenamiento: limpio(body.entrenamiento, 60),
    modalidad: limpio(body.modalidad, 30),
    mensaje: limpio(body.mensaje, 600),
  };
  if (!lead.nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) || body.consentimiento !== true) {
    return json({ error: "faltan_datos" }, 400);
  }
  const reciente = await env.DB.prepare("SELECT COUNT(*) AS n FROM leads WHERE email = ? AND creado > datetime('now','-1 hour')").bind(lead.email).first();
  if (reciente && reciente.n >= 3) return json({ error: "demasiados_envios" }, 429);

  await env.DB.prepare(
    "INSERT INTO leads (id,nombre,email,telefono,objetivo,entrenamiento,modalidad,mensaje,consentimiento) VALUES (?,?,?,?,?,?,?,?,datetime('now'))"
  ).bind(lead.id, lead.nombre, lead.email, lead.telefono, lead.objetivo, lead.entrenamiento, lead.modalidad, lead.mensaje).run();

  // El aviso no incluye el mensaje libre: puede traer datos de salud y queda solo en la base
  await avisar(env, ctx, "interesado_nuevo", {
    nombre: lead.nombre, email: lead.email, telefono: lead.telefono, objetivo: lead.objetivo, modalidad: lead.modalidad,
  });
  return json({ ok: true, ref: lead.id });
}

// Ficha de paciente: queda en la base hasta que se incorpora desde el Panel de Pacientes.
// No hay ninguna ruta pública para leerla.
async function crearFicha(body, env, ctx) {
  if (body.sitio_web) return json({ ok: true });
  const r = leerRespuestas(body);
  r.email = r.email.toLowerCase();
  if (!r.nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email) || !r.telefono || !r.fecha_nac || !r.motivo || body.consentimiento !== true) {
    return json({ error: "faltan_datos" }, 400);
  }
  const reciente = await env.DB.prepare("SELECT COUNT(*) AS n FROM fichas WHERE email = ? AND creado > datetime('now','-24 hours')").bind(r.email).first();
  if (reciente && reciente.n >= 3) return json({ error: "demasiados_envios" }, 429);

  const datos = { ...aPanel(r), respuestas: listaRespuestas(r) };
  await env.DB.prepare("INSERT INTO fichas (id,nombre,rut,email,telefono,datos) VALUES (?,?,?,?,?,?)")
    .bind(crypto.randomUUID(), r.nombre, r.rut, r.email, r.telefono, JSON.stringify(datos)).run();

  // El aviso no lleva ningún dato de salud
  await avisar(env, ctx, "ficha_recibida", { nombre: r.nombre, email: r.email, telefono: r.telefono });
  return json({ ok: true });
}

async function crearPago(body, origen, env) {
  const plan = PLANES[body.plan];
  if (!plan) return json({ error: "plan_invalido" }, 400);
  // El precio siempre sale del servidor, nunca del navegador
  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Santiago" });
  const enPromo = env.PROMO_HASTA && hoy <= env.PROMO_HASTA && env[`${plan.precio}_PROMO`];
  const monto = Number(enPromo || env[plan.precio]);
  if (!env.MP_ACCESS_TOKEN || !Number.isInteger(monto) || monto <= 0) return json({ error: "pagos_no_configurados" }, 503);

  const id = crypto.randomUUID();
  const leadId = /^[0-9a-f-]{36}$/.test(body.ref || "") ? body.ref : null;
  await env.DB.prepare("INSERT INTO pagos (id,lead_id,plan,monto) VALUES (?,?,?,?)").bind(id, leadId, body.plan, monto).run();

  const res = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: { authorization: `Bearer ${env.MP_ACCESS_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({
      items: [{ title: plan.titulo, quantity: 1, unit_price: monto, currency_id: "CLP" }],
      external_reference: id,
      // El plan de 3 meses admite hasta 3 cuotas
      ...(body.plan === "trimestral" && { payment_methods: { installments: 3 } }),
      notification_url: `${origen}/api/webhooks/mercadopago?source_news=webhooks`,
      back_urls: {
        success: `${origen}/gracias.html`,
        pending: `${origen}/gracias.html`,
        failure: `${origen}/#planes`,
      },
      auto_return: "approved",
    }),
  });
  if (!res.ok) {
    console.error("mercadopago preferencia", res.status);
    return json({ error: "pasarela_no_disponible" }, 502);
  }
  const pref = await res.json();
  return json({ url: pref.init_point });
}

export async function firmaValida(request, secreto) {
  const url = new URL(request.url);
  const dataId = (url.searchParams.get("data.id") || "").toLowerCase();
  const requestId = request.headers.get("x-request-id") || "";
  const partes = Object.fromEntries(
    (request.headers.get("x-signature") || "").split(",").map((p) => p.trim().split("="))
  );
  if (!secreto || !dataId || !partes.ts || !partes.v1) return false;

  const manifiesto = `id:${dataId};${requestId ? `request-id:${requestId};` : ""}ts:${partes.ts};`;
  const enc = new TextEncoder();
  const clave = await crypto.subtle.importKey("raw", enc.encode(secreto), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const firma = await crypto.subtle.sign("HMAC", clave, enc.encode(manifiesto));
  const hex = [...new Uint8Array(firma)].map((b) => b.toString(16).padStart(2, "0")).join("");

  if (hex.length !== partes.v1.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ partes.v1.charCodeAt(i);
  return diff === 0;
}

async function webhookMercadoPago(request, env, ctx) {
  if (!(await firmaValida(request, env.MP_WEBHOOK_SECRET))) return json({ error: "firma_invalida" }, 401);
  const url = new URL(request.url);
  const tipo = url.searchParams.get("type") || "payment";
  if (tipo !== "payment") return json({ ok: true });

  // No se confía en el contenido del aviso: se consulta el pago directo a Mercado Pago
  const paymentId = url.searchParams.get("data.id");
  const res = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { authorization: `Bearer ${env.MP_ACCESS_TOKEN}` },
  });
  if (!res.ok) return json({ error: "no_verificado" }, 502); // Mercado Pago reintenta
  const pago = await res.json();

  const orden = await env.DB.prepare("SELECT id, lead_id, plan, monto FROM pagos WHERE id = ?").bind(pago.external_reference || "").first();
  if (!orden) return json({ ok: true });

  let estado = String(pago.status || "desconocido");
  if (estado === "approved" && (Number(pago.transaction_amount) < orden.monto || pago.currency_id !== "CLP")) estado = "monto_no_coincide";

  // Un pago aprobado no vuelve atrás por un aviso atrasado; solo un reembolso o contracargo lo cambia
  const cambio = await env.DB.prepare(
    "UPDATE pagos SET estado = ?1, mp_payment_id = ?2, actualizado = datetime('now') WHERE id = ?3 AND estado != ?1 AND (estado != 'approved' OR ?1 IN ('refunded','charged_back'))"
  ).bind(estado, String(pago.id), orden.id).run();

  if (cambio.meta.changes === 1 && estado === "approved") {
    let lead = null;
    if (orden.lead_id) {
      await env.DB.prepare("UPDATE leads SET estado = 'pagado' WHERE id = ?").bind(orden.lead_id).run();
      lead = await env.DB.prepare("SELECT nombre, email, telefono FROM leads WHERE id = ?").bind(orden.lead_id).first();
    }
    await avisar(env, ctx, "pago_aprobado", {
      plan: orden.plan, monto: orden.monto, mp_payment_id: String(pago.id),
      email_pagador: (pago.payer && pago.payer.email) || "", ...(lead || {}),
    });
  }
  return json({ ok: true });
}

// Cada aviso se guarda primero y luego se envía: si falla, el cron lo reintenta
async function avisar(env, ctx, tipo, datos) {
  const r = await env.DB.prepare("INSERT INTO avisos (tipo, datos) VALUES (?, ?)").bind(tipo, JSON.stringify(datos)).run();
  ctx.waitUntil(enviarAviso(env, r.meta.last_row_id, tipo, datos));
}

async function enviarAviso(env, id, tipo, datos) {
  if (!env.NOTIFY_URL) return;
  let ok = false;
  try {
    const res = await fetch(env.NOTIFY_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: env.NOTIFY_TOKEN || "", id, tipo, datos }),
    });
    ok = res.ok && (await res.text()).trim() === "ok";
  } catch (err) {
    console.error("aviso", id, err && err.message);
  }
  await env.DB.prepare("UPDATE avisos SET enviado = ?, intentos = intentos + 1 WHERE id = ?").bind(ok ? 1 : 0, id).run();
}

async function tareasProgramadas(env) {
  // 1. Interesados con más de 24 horas sin pago: un solo recordatorio para que les escribas
  const { results: frios } = await env.DB.prepare(
    "SELECT id, nombre, email, telefono, objetivo FROM leads WHERE estado = 'nuevo' AND seguimiento_en IS NULL AND creado < datetime('now','-24 hours') LIMIT 10"
  ).all();
  for (const l of frios) {
    await env.DB.prepare("INSERT INTO avisos (tipo, datos) VALUES ('seguimiento_pendiente', ?)")
      .bind(JSON.stringify({ nombre: l.nombre, email: l.email, telefono: l.telefono, objetivo: l.objetivo })).run();
    await env.DB.prepare("UPDATE leads SET seguimiento_en = datetime('now') WHERE id = ?").bind(l.id).run();
  }
  // 2. Envío y reintento de avisos pendientes (máximo 5 intentos)
  const { results: pendientes } = await env.DB.prepare(
    "SELECT id, tipo, datos FROM avisos WHERE enviado = 0 AND intentos < 5 ORDER BY id LIMIT 10"
  ).all();
  for (const a of pendientes) await enviarAviso(env, a.id, a.tipo, JSON.parse(a.datos));
}
