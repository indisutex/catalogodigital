// TikTok por la API oficial (Login Kit + Content Posting API). Los videos se envían por subida directa en partes.
import { env, urlPublica, json, dormir } from './base.js';

const API = 'https://open.tiktokapis.com';
export const redirectTiktok = () => `${urlPublica()}/api/social/callback/tiktok`;

export function urlAutorizacionTiktok(state) {
  const p = new URLSearchParams({ client_key: env('TIKTOK_CLIENT_KEY'), scope: 'user.info.basic,video.publish', response_type: 'code', redirect_uri: redirectTiktok(), state });
  return `https://www.tiktok.com/v2/auth/authorize/?${p}`;
}

async function pedirToken(campos) {
  const r = await fetch(`${API}/v2/oauth/token/`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_key: env('TIKTOK_CLIENT_KEY'), client_secret: env('TIKTOK_CLIENT_SECRET'), ...campos }) });
  const d = await json(r);
  if (!r.ok || d.error || !d.access_token) throw new Error(`TikTok: ${d.error_description || d.error || r.status}`);
  const ahora = Date.now();
  return { token: d.access_token, refresh: d.refresh_token, expira: new Date(ahora + (d.expires_in || 86400) * 1000).toISOString(), refreshExpira: new Date(ahora + (d.refresh_expires_in || 31536000) * 1000).toISOString(), openId: d.open_id };
}

export async function intercambiarCodigoTiktok(code) {
  const t = await pedirToken({ code, grant_type: 'authorization_code', redirect_uri: redirectTiktok() });
  let nombre = 'Cuenta de TikTok', usuario = null, foto = null;
  try {
    const r = await fetch(`${API}/v2/user/info/?fields=open_id,display_name,avatar_url,username`, { headers: { Authorization: `Bearer ${t.token}` } });
    const d = await json(r);
    const u = d.data && d.data.user;
    if (u) { nombre = u.display_name || nombre; usuario = u.username || null; foto = u.avatar_url || null; }
  } catch { /* el perfil es opcional */ }
  return [{ plataforma: 'tiktok', ref: t.openId, nombre, usuario, foto, token: t.token, refresh: t.refresh, expira: t.expira, refreshExpira: t.refreshExpira }];
}

export const refrescarTiktok = refresh => pedirToken({ grant_type: 'refresh_token', refresh_token: refresh });

async function api(ruta, token, cuerpo) {
  const r = await fetch(`${API}${ruta}`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify(cuerpo || {}) });
  const d = await json(r);
  if (!r.ok || (d.error && d.error.code && d.error.code !== 'ok')) throw new Error(`TikTok: ${(d.error && d.error.message) || r.status}`);
  return d.data || {};
}

const TROZO = 10 * 1024 * 1024;

export async function publicarTiktok(_cuenta, token, { texto, medios }) {
  const vid = medios.find(m => m.tipo === 'video');
  if (!vid) throw new Error('TikTok necesita un video.');
  const origen = await fetch(vid.url);
  if (!origen.ok) throw new Error('No se pudo leer el video para enviarlo a TikTok.');
  const datos = Buffer.from(await origen.arrayBuffer());
  const total = datos.length;

  // La privacidad permitida depende de si la app ya fue auditada por TikTok.
  const creador = await api('/v2/post/publish/creator_info/query/', token);
  const opciones = creador.privacy_level_options || ['SELF_ONLY'];
  const privacidad = ['PUBLIC_TO_EVERYONE', 'FOLLOWER_OF_CREATOR', 'MUTUAL_FOLLOW_FRIENDS', 'SELF_ONLY'].find(p => opciones.includes(p)) || 'SELF_ONLY';

  const trozo = total <= TROZO ? total : TROZO;
  const nTrozos = Math.max(1, Math.floor(total / trozo));
  const ini = await api('/v2/post/publish/video/init/', token, {
    post_info: { title: String(texto || '').slice(0, 2200), privacy_level: privacidad, disable_duet: false, disable_comment: false, disable_stitch: false },
    source_info: { source: 'FILE_UPLOAD', video_size: total, chunk_size: trozo, total_chunk_count: nTrozos }
  });

  for (let i = 0; i < nTrozos; i++) {
    const desde = i * trozo;
    const hasta = i === nTrozos - 1 ? total : desde + trozo;
    const r = await fetch(ini.upload_url, { method: 'PUT', headers: { 'Content-Type': vid.url.toLowerCase().includes('.mov') ? 'video/quicktime' : 'video/mp4', 'Content-Range': `bytes ${desde}-${hasta - 1}/${total}` }, body: datos.subarray(desde, hasta) });
    if (!r.ok && r.status !== 206) throw new Error(`TikTok rechazó la subida del video (${r.status}).`);
  }

  for (let i = 0; i < 40; i++) {
    const est = await api('/v2/post/publish/status/fetch/', token, { publish_id: ini.publish_id });
    if (est.status === 'PUBLISH_COMPLETE') return { id: (est.publicaly_available_post_id || [])[0] || ini.publish_id, privado: privacidad === 'SELF_ONLY' };
    if (est.status === 'FAILED') throw new Error(`TikTok no pudo publicar el video (${est.fail_reason || 'sin detalle'}).`);
    await dormir(3000);
  }
  throw new Error('TikTok tardó demasiado en procesar el video.');
}
