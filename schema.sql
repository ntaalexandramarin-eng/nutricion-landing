-- Base de datos D1 "nutricion-db" (ya creada y aplicada el 14-12-2026).
CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, creado TEXT NOT NULL DEFAULT (datetime('now')), nombre TEXT NOT NULL, email TEXT NOT NULL, telefono TEXT, objetivo TEXT, entrenamiento TEXT, modalidad TEXT, mensaje TEXT, consentimiento TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'nuevo', seguimiento_en TEXT);
CREATE TABLE IF NOT EXISTS pagos (id TEXT PRIMARY KEY, creado TEXT NOT NULL DEFAULT (datetime('now')), lead_id TEXT, plan TEXT NOT NULL, monto INTEGER NOT NULL, estado TEXT NOT NULL DEFAULT 'pendiente', mp_payment_id TEXT, actualizado TEXT);
CREATE TABLE IF NOT EXISTS avisos (id INTEGER PRIMARY KEY AUTOINCREMENT, creado TEXT NOT NULL DEFAULT (datetime('now')), tipo TEXT NOT NULL, datos TEXT NOT NULL, enviado INTEGER NOT NULL DEFAULT 0, intentos INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email, creado);
CREATE INDEX IF NOT EXISTS idx_avisos_pend ON avisos(enviado, intentos);

-- Fichas de paciente recibidas por el formulario. Al incorporarlas en el panel se borra la columna datos.
CREATE TABLE IF NOT EXISTS fichas (
  id TEXT PRIMARY KEY,
  creado TEXT NOT NULL DEFAULT (datetime('now')),
  nombre TEXT NOT NULL,
  rut TEXT,
  email TEXT NOT NULL,
  telefono TEXT,
  datos TEXT,
  estado TEXT NOT NULL DEFAULT 'pendiente',
  paciente_uid TEXT,
  importado TEXT
);
CREATE INDEX IF NOT EXISTS idx_fichas_estado ON fichas (estado, creado);
