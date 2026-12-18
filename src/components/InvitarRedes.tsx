import { useState } from 'react';

// Invitación a seguir las cuentas de la marca (se ve en el catálogo de los clientes)
const CLAVE = 'invitacion_redes_cerrada';
const DIAS = 7;

export function normalizarEnlace(valor: string | undefined | null, base: string): string {
  const v = (valor || '').trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) return v;
  return base + v.replace(/^@/, '').replace(/^\/+/, '');
}

const IcoTikTok = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.8 5.8 0 0 0-.8-.1 5.7 5.7 0 1 0 5.7 5.7V9a7.3 7.3 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5z" /></svg>
);
const IcoKick = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M3 3h5v5h2.5V5.5H13V3h5v5h-2.5v2.5H13V13h2.5v2.5H18V21h-5v-2.5h-2.5V16H8v5H3z" /></svg>
);

export default function InvitarRedes({ nombre, tiktok, kick }: { nombre: string; tiktok?: string | null; kick?: string | null }) {
  const [cerrada, setCerrada] = useState(() => {
    try { const t = Number(localStorage.getItem(CLAVE) || 0); return !!t && Date.now() - t < DIAS * 86400000; } catch { return false; }
  });
  const urlTikTok = normalizarEnlace(tiktok, 'https://www.tiktok.com/@');
  const urlKick = normalizarEnlace(kick, 'https://kick.com/');
  if (cerrada || (!urlTikTok && !urlKick)) return null;
  const ambas = urlTikTok && urlKick;
  const donde = ambas ? 'TikTok y Kick' : urlTikTok ? 'TikTok' : 'Kick';

  return (
    <div className="ir-caja">
      <style>{CSS}</style>
      <button className="ir-x" aria-label="Cerrar invitación" onClick={() => { try { localStorage.setItem(CLAVE, String(Date.now())); } catch { /* ignorar */ } setCerrada(true); }}>×</button>
      <div className="ir-txt">
        <b>¡Estás cordialmente invitado!</b>
        <span>Únete a la comunidad de {nombre}: síguenos en {donde} y entérate primero de lanzamientos, ofertas y transmisiones en vivo.</span>
      </div>
      <div className="ir-btns">
        {urlTikTok && <a className="ir-b ir-tt" href={urlTikTok} target="_blank" rel="noopener noreferrer"><IcoTikTok /> Seguir en TikTok</a>}
        {urlKick && <a className="ir-b ir-kk" href={urlKick} target="_blank" rel="noopener noreferrer"><IcoKick /> Seguir en Kick</a>}
      </div>
    </div>
  );
}

const CSS = `
.ir-caja{position:relative;margin:12px 0;padding:14px 40px 14px 16px;border-radius:18px;border:1px solid #e2e8f0;background:linear-gradient(100deg,#fdf2f8,#eef2ff);display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-family:'Poppins',system-ui,sans-serif}
.ir-txt{flex:1 1 220px;min-width:0;display:flex;flex-direction:column;gap:2px}
.ir-txt b{font-size:.92rem;font-weight:600;color:#0f172a}
.ir-txt span{font-size:.78rem;font-weight:400;color:#475569;line-height:1.4}
.ir-btns{display:flex;gap:8px;flex-wrap:wrap}
.ir-b{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;font-size:.78rem;font-weight:500;text-decoration:none;white-space:nowrap}
.ir-tt{background:#0f172a;color:#fff}
.ir-kk{background:#53fc18;color:#0b1a05}
.ir-x{position:absolute;top:6px;right:8px;border:none;background:transparent;font-size:20px;line-height:1;color:#94a3b8;cursor:pointer;padding:4px 8px}
`;
