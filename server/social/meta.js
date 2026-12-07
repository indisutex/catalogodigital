// Meta (Instagram + Facebook) por la API oficial Graph. Una sola autorización trae las páginas y sus cuentas de Instagram.
import { env, urlPublica, versionMeta, json, dormir } from './base.js';

const G = () => `https://graph.facebook.com/${versionMeta()}`;
export const PERMISOS_META = ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'instagram_basic', 'instagram_content_publish', 'business_management'];
export const redirectMeta = () => `${urlPublica()}/api/social/callback/meta`;

export function urlAutorizacionMeta(state) {
  const p = new URLSearchParams({ client_id: env('META_APP_ID'), redirect_uri: redirectMeta(), state, scope: PERMISOS_META.join(','), response_type: 'code' });
  return `https://www.facebook.com/${versionMeta()}/dialog/oauth?${p}`;
}

async function graf(ruta, { metodo = 'GET', params = {} } = {}) {
  const url = new URL(`${G()}/${ruta}`);
  let init = { method: metodo };
  if (metodo === 'GET') for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  else init = { method: metodo, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(Object.entries(params).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])) };
  const r = await fetch(url, init);
  const d = await json(r);
  if (!r.ok || d.error) throw new Error(`Meta: ${(d.error && d.error.message) || r.status}`);
  return d;
}

// code → token largo → páginas (token de página que no vence) + cuentas de Instagram vinculadas
export async function intercambiarCodigoMeta(code) {
  const corto = await graf('oauth/access_token', { params: { client_id: env('META_APP_ID'), client_secret: env('META_APP_SECRET'), redirect_uri: redirectMeta(), code } });
  const largo = await graf('oauth/access_token', { params: { grant_type: 'fb_exchange_token', client_id: env('META_APP_ID'), client_secret: env('META_APP_SECRET'), fb_exchange_token: corto.access_token } });
  const paginas = await graf('me/accounts', { params: { fields: 'id,name,access_token,picture{url},instagram_business_account{id,username,profile_picture_url}', limit: 100, access_token: largo.access_token } });
  const cuentas = [];
  for (const pg of paginas.data || []) {
    cuentas.push({ plataforma: 'facebook', ref: pg.id, nombre: pg.name, usuario: null, foto: pg.picture?.data?.url || null, token: pg.access_token });
    const ig = pg.instagram_business_account;
    if (ig && ig.id) cuentas.push({ plataforma: 'instagram', ref: ig.id, nombre: ig.username ? `@${ig.username}` : `Instagram de ${pg.name}`, usuario: ig.username || null, foto: ig.profile_picture_url || null, token: pg.access_token });
  }
  return cuentas;
}

// ── Facebook ──
async function publicarFacebook(pagina, token, { texto, medios }) {
  const imgs = medios.filter(m => m.tipo === 'imagen');
  const vid = medios.find(m => m.tipo === 'video');
  if (vid) {
    const d = await graf(`${pagina}/videos`, { metodo: 'POST', params: { file_url: vid.url, description: texto || '', access_token: token } });
    return { id: d.id };
  }
  if (imgs.length === 1) {
    const d = await graf(`${pagina}/photos`, { metodo: 'POST', params: { url: imgs[0].url, caption: texto || '', access_token: token } });
    return { id: d.post_id || d.id };
  }
  if (imgs.length > 1) {
    const ids = [];
    for (const m of imgs.slice(0, 10)) {
      const f = await graf(`${pagina}/photos`, { metodo: 'POST', params: { url: m.url, published: 'false', access_token: token } });
      ids.push({ media_fbid: f.id });
    }
    const d = await graf(`${pagina}/feed`, { metodo: 'POST', params: { message: texto || '', attached_media: ids, access_token: token } });
    return { id: d.id };
  }
  const d = await graf(`${pagina}/feed`, { metodo: 'POST', params: { message: texto || '', access_token: token } });
  return { id: d.id };
}

// ── Instagram (contenedor → esperar → publicar) ──
async function esperarContenedor(id, token, intentos = 40) {
  for (let i = 0; i < intentos; i++) {
    const d = await graf(id, { params: { fields: 'status_code,status', access_token: token } });
    if (d.status_code === 'FINISHED') return;
    if (d.status_code === 'ERROR' || d.status_code === 'EXPIRED') throw new Error(`Instagram no pudo procesar el archivo (${d.status || d.status_code}).`);
    await dormir(3000);
  }
  throw new Error('Instagram tardó demasiado en procesar el archivo.');
}
async function publicarInstagram(ig, token, { texto, medios }) {
  if (!medios.length) throw new Error('Instagram necesita una imagen o un video.');
  let contenedor;
  const vid = medios.find(m => m.tipo === 'video');
  if (vid) {
    const d = await graf(`${ig}/media`, { metodo: 'POST', params: { media_type: 'REELS', video_url: vid.url, caption: texto || '', access_token: token } });
    contenedor = d.id;
  } else if (medios.length === 1) {
    const d = await graf(`${ig}/media`, { metodo: 'POST', params: { image_url: medios[0].url, caption: texto || '', access_token: token } });
    contenedor = d.id;
  } else {
    const hijos = [];
    for (const m of medios.slice(0, 10)) {
      const h = await graf(`${ig}/media`, { metodo: 'POST', params: { image_url: m.url, is_carousel_item: 'true', access_token: token } });
      hijos.push(h.id);
    }
    for (const h of hijos) await esperarContenedor(h, token);
    const d = await graf(`${ig}/media`, { metodo: 'POST', params: { media_type: 'CAROUSEL', children: hijos.join(','), caption: texto || '', access_token: token } });
    contenedor = d.id;
  }
  await esperarContenedor(contenedor, token);
  const pub = await graf(`${ig}/media_publish`, { metodo: 'POST', params: { creation_id: contenedor, access_token: token } });
  return { id: pub.id };
}

export async function publicarMeta(cuenta, token, post) {
  return cuenta.plataforma === 'facebook'
    ? publicarFacebook(cuenta.proveedor_ref, token, post)
    : publicarInstagram(cuenta.proveedor_ref, token, post);
}
