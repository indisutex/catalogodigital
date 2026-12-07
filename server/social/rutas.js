// Rutas del módulo de redes sociales (/api/social/*): sesión del panel, conexión OAuth y publicación.
import crypto from 'crypto';
import { estadoConfig, firmar, verificarFirma, rest, registrarCuenta, urlPublica } from './base.js';
import { urlAutorizacionMeta, intercambiarCodigoMeta } from './meta.js';
import { urlAutorizacionTiktok, intercambiarCodigoTiktok } from './tiktok.js';
import { revisarCola } from './publicador.js';

const intentos = new Map();
function limitarIntentos(ip) {
  const ahora = Date.now();
  const lista = (intentos.get(ip) || []).filter(t => ahora - t < 10 * 60_000);
  if (lista.length >= 8) return false;
  lista.push(ahora); intentos.set(ip, lista);
  return true;
}
const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

function exigirSesion(req, res) {
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  const s = m && verificarFirma(m[1]);
  if (!s || s.tipo !== 'marketing') { res.status(401).json({ ok: false, error: 'Sesión vencida. Entra de nuevo a Marketing.' }); return null; }
  return s;
}

export function crearRouter(express) {
  const app = express.Router();
  const json = express.json({ limit: '64kb' });

  app.get('/estado', (_req, res) => {
    const e = estadoConfig();
    res.json({ activo: e.base, meta: e.meta, tiktok: e.tiktok });
  });

  // El panel de Marketing cambia su PIN de administrador por una sesión firmada de 8 horas.
  app.post('/sesion', json, async (req, res) => {
    try {
      if (!estadoConfig().base) return res.status(503).json({ ok: false, error: 'Las redes aún no están configuradas en el servidor.' });
      if (!limitarIntentos(req.ip)) return res.status(429).json({ ok: false, error: 'Demasiados intentos. Espera unos minutos.' });
      const filas = await rest('bodega_ajustes?select=pin_admin&id=eq.1&limit=1');
      const pinAdmin = (filas && filas[0] && typeof filas[0].pin_admin === 'string' && filas[0].pin_admin.trim()) || '0000';
      if (!igual(String(req.body && req.body.pin || '').trim(), pinAdmin)) return res.status(401).json({ ok: false, error: 'PIN incorrecto.' });
      res.json({ ok: true, token: firmar({ tipo: 'marketing' }, 8 * 3600_000) });
    } catch (e) {
      console.error('Sesión de redes:', e && e.message ? e.message : e);
      res.status(500).json({ ok: false, error: 'No se pudo iniciar la sesión.' });
    }
  });

  // Devuelve la dirección de autorización de la red elegida para la marca elegida.
  app.post('/conectar', json, (req, res) => {
    if (!exigirSesion(req, res)) return;
    const { red, tenant } = req.body || {};
    const e = estadoConfig();
    if (!/^[a-z0-9_-]{2,60}$/.test(String(tenant || ''))) return res.status(400).json({ ok: false, error: 'Marca no válida.' });
    if (red === 'meta' && e.meta) return res.json({ ok: true, url: urlAutorizacionMeta(firmar({ tipo: 'oauth', red, tenant }, 15 * 60_000)) });
    if (red === 'tiktok' && e.tiktok) return res.json({ ok: true, url: urlAutorizacionTiktok(firmar({ tipo: 'oauth', red, tenant }, 15 * 60_000)) });
    res.status(503).json({ ok: false, error: 'Esa red todavía no está configurada en el servidor.' });
  });

  // La red nos devuelve al usuario aquí con un código: lo cambiamos por permisos y guardamos las cuentas.
  app.get('/callback/:red', async (req, res) => {
    const volver = q => res.redirect(`${urlPublica()}/marketing?${q}`);
    try {
      const { code, state, error, error_description: desc } = req.query;
      if (error) return volver(`error=${encodeURIComponent(String(desc || error)).slice(0, 200)}`);
      const st = verificarFirma(String(state || ''));
      if (!st || st.tipo !== 'oauth' || st.red !== req.params.red || !code) return volver('error=Enlace%20vencido.%20Intenta%20conectar%20otra%20vez.');
      const cuentas = st.red === 'meta' ? await intercambiarCodigoMeta(String(code)) : await intercambiarCodigoTiktok(String(code));
      if (!cuentas.length) return volver('error=No%20encontramos%20p%C3%A1ginas%20ni%20cuentas%20de%20Instagram%20para%20conectar.');
      for (const c of cuentas) await registrarCuenta({ tenant: st.tenant, ...c });
      volver(`conectado=${st.red}&n=${cuentas.length}`);
    } catch (e) {
      console.error('Callback de redes:', e && e.message ? e.message : e);
      volver(`error=${encodeURIComponent(String(e && e.message ? e.message : 'No se pudo conectar')).slice(0, 200)}`);
    }
  });

  // Para publicar sin esperar el minuto del vigilante (botón "Publicar ya").
  app.post('/procesar', json, async (req, res) => {
    if (!exigirSesion(req, res)) return;
    try { res.json({ ok: true, procesadas: await revisarCola() }); }
    catch (e) { res.status(500).json({ ok: false, error: 'No se pudo procesar la cola.' }); }
  });

  return app;
}
