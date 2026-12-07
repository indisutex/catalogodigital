// Publica en las redes las publicaciones que están en cola y ya les llegó la hora.
import { rest, leerToken, guardarToken, registrarCuenta } from './base.js';
import { publicarMeta } from './meta.js';
import { publicarTiktok, refrescarTiktok } from './tiktok.js';

const EXTRA_MARGEN = 5 * 60 * 1000;

async function tokenVigente(cuenta) {
  const t = await leerToken(cuenta.id);
  if (!t) throw new Error('La cuenta no tiene permisos guardados. Vuelve a conectarla.');
  if (cuenta.plataforma === 'tiktok' && t.expira && new Date(t.expira).getTime() - Date.now() < EXTRA_MARGEN) {
    if (!t.refresh || (t.refreshExpira && new Date(t.refreshExpira).getTime() < Date.now())) throw new Error('El permiso de TikTok venció. Vuelve a conectar la cuenta.');
    const n = await refrescarTiktok(t.refresh);
    await guardarToken(cuenta.id, { token: n.token, refresh: n.refresh || t.refresh, expira: n.expira, refreshExpira: n.refreshExpira });
    return n.token;
  }
  return t.token;
}

async function marcarCuenta(id, ok, detalle) {
  try { await rest(`social_cuentas?id=eq.${id}`, { metodo: 'PATCH', cuerpo: ok ? { estado: 'conectada', detalle: null } : { estado: 'error', detalle: String(detalle).slice(0, 300) }, prefer: 'return=minimal' }); } catch { /* no es crítico */ }
}

export async function publicarPost(post) {
  const ids = Array.isArray(post.cuentas) ? post.cuentas : [];
  const cuentas = ids.length ? await rest(`social_cuentas?select=*&id=in.(${ids.map(encodeURIComponent).join(',')})`) : [];
  const resultados = {};
  const contenido = { texto: post.texto || '', medios: Array.isArray(post.medios) ? post.medios : [] };
  for (const id of ids) {
    const c = cuentas.find(x => x.id === id);
    if (!c) { resultados[id] = { ok: false, error: 'La cuenta ya no existe.' }; continue; }
    if (!c.activa) { resultados[id] = { ok: false, error: 'La cuenta estaba pausada.' }; continue; }
    try {
      const token = await tokenVigente(c);
      const r = c.plataforma === 'tiktok' ? await publicarTiktok(c, token, contenido) : await publicarMeta(c, token, contenido);
      resultados[id] = { ok: true, ...r, red: c.plataforma, en: new Date().toISOString() };
      await marcarCuenta(id, true);
    } catch (e) {
      resultados[id] = { ok: false, error: String(e && e.message ? e.message : e).slice(0, 300), red: c.plataforma };
      await marcarCuenta(id, false, e && e.message ? e.message : e);
    }
  }
  const todas = Object.values(resultados);
  const estado = todas.length && todas.every(r => r.ok) ? 'publicado' : 'error';
  await rest(`social_posts?id=eq.${post.id}`, { metodo: 'PATCH', cuerpo: { estado, resultados, updated_at: new Date().toISOString() }, prefer: 'return=minimal' });
  return { estado, resultados };
}

// Toma una publicación de la cola de forma atómica (si dos vigilantes coinciden, solo uno la procesa).
async function tomar(id) {
  const filas = await rest(`social_posts?id=eq.${id}&estado=eq.programado`, { metodo: 'PATCH', cuerpo: { estado: 'publicando', updated_at: new Date().toISOString() }, prefer: 'return=representation' });
  return filas && filas[0] ? filas[0] : null;
}

let ocupado = false;
export async function revisarCola() {
  if (ocupado) return 0;
  ocupado = true;
  try {
    const ahora = new Date().toISOString();
    // Si el servidor se reinició a mitad de una publicación, no se queda "publicando" para siempre.
    const viejo = new Date(Date.now() - 20 * 60 * 1000).toISOString();
    await rest(`social_posts?estado=eq.publicando&updated_at=lt.${viejo}`, { metodo: 'PATCH', cuerpo: { estado: 'error', resultados: { _: { ok: false, error: 'Se interrumpió la publicación. Revisa en la red si salió.' } } }, prefer: 'return=minimal' });
    const pendientes = await rest(`social_posts?select=id&estado=eq.programado&programado_para=lte.${ahora}&order=programado_para.asc&limit=5`);
    let n = 0;
    for (const p of pendientes || []) {
      const post = await tomar(p.id);
      if (!post) continue;
      try { await publicarPost(post); } catch (e) {
        await rest(`social_posts?id=eq.${post.id}`, { metodo: 'PATCH', cuerpo: { estado: 'error', resultados: { _: { ok: false, error: String(e && e.message ? e.message : e).slice(0, 300) } } }, prefer: 'return=minimal' });
      }
      n++;
    }
    return n;
  } finally { ocupado = false; }
}

let temporizador = null;
export function iniciarPlanificador(cada = 60_000) {
  if (temporizador) return;
  temporizador = setInterval(() => { revisarCola().catch(e => console.error('Cola de redes:', e && e.message ? e.message : e)); }, cada);
  if (temporizador.unref) temporizador.unref();
}

export { registrarCuenta };
