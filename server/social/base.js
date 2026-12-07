// Utilidades del módulo de redes: configuración, cifrado de tokens, firmas y acceso a Supabase (service_role).
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let envArchivo = null;
function leerEnvArchivo() {
  if (envArchivo) return envArchivo;
  envArchivo = {};
  try {
    const crudo = fs.readFileSync(path.join(__dirname, '..', '..', '.env'), 'utf-8');
    for (const linea of crudo.split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(linea);
      if (m) envArchivo[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  } catch { /* sin .env */ }
  return envArchivo;
}
export const env = k => process.env[k] || '';
const supabaseUrl = () => process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || leerEnvArchivo().VITE_SUPABASE_URL || '';

export const urlPublica = () => (process.env.SOCIAL_PUBLIC_URL || 'https://pijamasalmayor.com').replace(/\/+$/, '');
export const versionMeta = () => process.env.META_GRAPH_VERSION || 'v23.0';

// Qué piezas están listas. Sin la llave de cifrado y la service_role no se conecta ni publica nada.
export function estadoConfig() {
  const base = Boolean(env('SOCIAL_ENC_KEY') && env('SUPABASE_SERVICE_ROLE_KEY') && supabaseUrl());
  return {
    base,
    meta: base && Boolean(env('META_APP_ID') && env('META_APP_SECRET')),
    tiktok: base && Boolean(env('TIKTOK_CLIENT_KEY') && env('TIKTOK_CLIENT_SECRET'))
  };
}

// ── Cifrado de tokens (AES-256-GCM) ──
const clave = () => crypto.createHash('sha256').update(env('SOCIAL_ENC_KEY')).digest();
export function cifrar(texto) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', clave(), iv);
  const datos = Buffer.concat([c.update(String(texto), 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), datos].map(b => b.toString('base64')).join('.');
}
export function descifrar(valor) {
  const [iv, tag, datos] = String(valor).split('.').map(p => Buffer.from(p, 'base64'));
  const d = crypto.createDecipheriv('aes-256-gcm', clave(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(datos), d.final()]).toString('utf8');
}

// ── Firmas (sesión del panel y "state" de OAuth) ──
const b64 = b => Buffer.from(b).toString('base64url');
export function firmar(obj, ttlMs) {
  const cuerpo = b64(JSON.stringify({ ...obj, exp: Date.now() + ttlMs }));
  const firma = crypto.createHmac('sha256', clave()).update(cuerpo).digest('base64url');
  return `${cuerpo}.${firma}`;
}
export function verificarFirma(token) {
  try {
    const [cuerpo, firma] = String(token).split('.');
    const esperada = crypto.createHmac('sha256', clave()).update(cuerpo).digest('base64url');
    const a = Buffer.from(firma || ''), b = Buffer.from(esperada);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const obj = JSON.parse(Buffer.from(cuerpo, 'base64url').toString('utf8'));
    return obj.exp > Date.now() ? obj : null;
  } catch { return null; }
}

// ── Supabase REST con service_role ──
export async function rest(ruta, { metodo = 'GET', cuerpo, prefer } = {}) {
  const url = supabaseUrl();
  const llave = env('SUPABASE_SERVICE_ROLE_KEY');
  const r = await fetch(`${url}/rest/v1/${ruta}`, {
    method: metodo,
    headers: { apikey: llave, Authorization: `Bearer ${llave}`, 'Content-Type': 'application/json', ...(prefer ? { Prefer: prefer } : {}) },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo)
  });
  const texto = await r.text();
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${texto.slice(0, 200)}`);
  return texto ? JSON.parse(texto) : null;
}

export async function guardarToken(cuentaId, { token, refresh, expira, refreshExpira }) {
  await rest('social_tokens?on_conflict=cuenta_id', {
    metodo: 'POST', prefer: 'resolution=merge-duplicates,return=minimal',
    cuerpo: { cuenta_id: cuentaId, token_cifrado: cifrar(token), refresh_cifrado: refresh ? cifrar(refresh) : null, expira: expira || null, refresh_expira: refreshExpira || null, actualizado: new Date().toISOString() }
  });
}

// Crea o actualiza la cuenta pública y guarda su token cifrado.
export async function registrarCuenta({ tenant, plataforma, ref, nombre, usuario, foto, token, refresh, expira, refreshExpira }) {
  const ya = await rest(`social_cuentas?select=id&tenant_id=eq.${encodeURIComponent(tenant)}&plataforma=eq.${plataforma}&proveedor_ref=eq.${encodeURIComponent(ref)}&limit=1`);
  const datos = { nombre, usuario: usuario || null, foto_url: foto || null, estado: 'conectada', activa: true, detalle: null, conectada_en: new Date().toISOString() };
  let id;
  if (ya && ya[0]) {
    id = ya[0].id;
    await rest(`social_cuentas?id=eq.${id}`, { metodo: 'PATCH', cuerpo: datos, prefer: 'return=minimal' });
  } else {
    const nueva = await rest('social_cuentas', { metodo: 'POST', cuerpo: { tenant_id: tenant, plataforma, proveedor_ref: ref, ...datos }, prefer: 'return=representation' });
    id = nueva[0].id;
  }
  await guardarToken(id, { token, refresh, expira, refreshExpira });
  return id;
}

export async function leerToken(cuentaId) {
  const f = await rest(`social_tokens?select=*&cuenta_id=eq.${cuentaId}&limit=1`);
  if (!f || !f[0]) return null;
  return { token: descifrar(f[0].token_cifrado), refresh: f[0].refresh_cifrado ? descifrar(f[0].refresh_cifrado) : null, expira: f[0].expira, refreshExpira: f[0].refresh_expira };
}

export const dormir = ms => new Promise(r => setTimeout(r, ms));

export async function json(r) {
  const t = await r.text();
  try { return JSON.parse(t); } catch { return { _texto: t }; }
}
