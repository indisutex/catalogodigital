// Pantalla de accesos: un solo lugar con los botones para entrar a cada parte del sistema.
import { useEffect } from 'react';

interface Acceso { titulo: string; texto: string; ruta: string | null; icono: string; color: string; etiqueta?: string }

const ACCESOS: Acceso[] = [
  { titulo: 'Vendedor', texto: 'Cargar pedidos de WhatsApp, leer chats con IA y compartir la ficha.', ruta: '/vender', icono: '🛍️', color: '#db2777' },
  { titulo: 'Bodega', texto: 'Ventas manuales entrantes, alistamiento, conteo y envíos.', ruta: '/bodega', icono: '📦', color: '#4f46e5' },
  { titulo: 'Asesores', texto: 'Panel de asesores: pedidos, clientes, material de apoyo y ranking.', ruta: '/admin', icono: '💬', color: '#0891b2' },
  { titulo: 'Marketing', texto: 'Campañas, material y contenido para las marcas.', ruta: null, icono: '📣', color: '#f59e0b', etiqueta: 'Próximamente' },
  { titulo: 'Administrador', texto: 'Productos, precios, configuración y pedidos de cada marca.', ruta: '/admin', icono: '⚙️', color: '#0f172a' },
  { titulo: 'Reportes', texto: 'Informe ejecutivo y de asesoras.', ruta: '/reporte', icono: '📊', color: '#16a34a' },
  { titulo: 'Catálogo', texto: 'El catálogo digital que ven los clientes.', ruta: '/', icono: '👗', color: '#7c3aed' }
];

const CSS = `
.ac-wrap { min-height:100dvh; background:linear-gradient(160deg,#0f172a,#1e1b4b 60%,#312e81); padding:clamp(1rem,4vw,2.5rem); font-family:'Poppins',system-ui,sans-serif; color:#fff; box-sizing:border-box; }
.ac-in { max-width:1000px; margin:0 auto; }
.ac-wrap h1 { color:#fff !important; -webkit-text-fill-color:#fff; background:none; font-size:clamp(1.6rem,5vw,2.4rem); margin:.4rem 0 .3rem; }
.ac-sub { color:#c7d2fe; margin:0 0 1.6rem; font-size:1rem; }
.ac-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); gap:1rem; }
.ac-card { position:relative; display:flex; flex-direction:column; gap:.5rem; background:#fff; color:#0f172a; border-radius:24px; padding:1.3rem 1.3rem 1.2rem; text-decoration:none; border:0; text-align:left; font:inherit; cursor:pointer; min-height:170px; box-shadow:0 10px 30px rgba(0,0,0,.25); transition:transform .15s; border-top:6px solid var(--c); }
.ac-card:hover, .ac-card:focus-visible { transform:translateY(-3px); outline:none; }
.ac-card.off { opacity:.75; cursor:default; }
.ac-card.off:hover { transform:none; }
.ac-ico { width:54px; height:54px; border-radius:16px; display:flex; align-items:center; justify-content:center; font-size:1.7rem; background:color-mix(in srgb, var(--c) 14%, #fff); }
.ac-card b { font-size:1.25rem; }
.ac-card span.t { color:#64748b; font-size:.9rem; line-height:1.35; }
.ac-tag { position:absolute; top:.9rem; right:.9rem; background:#fef3c7; color:#92400e; font-size:.72rem; font-weight:700; border-radius:999px; padding:.2rem .6rem; }
.ac-go { margin-top:auto; font-weight:700; color:var(--c); font-size:.95rem; }
@media (max-width:560px) { .ac-grid { grid-template-columns:1fr; } .ac-card { min-height:0; flex-direction:row; flex-wrap:wrap; align-items:center; } .ac-card span.t { flex-basis:100%; } .ac-go { margin-top:0; margin-left:auto; } }
`;

export default function Accesos() {
  useEffect(() => { document.title = 'Accesos'; }, []);
  return (
    <div className="ac-wrap">
      <style>{CSS}</style>
      <div className="ac-in">
        <h1>Accesos</h1>
        <p className="ac-sub">Elige a dónde quieres entrar.</p>
        <div className="ac-grid">
          {ACCESOS.map(a => {
            const estilo = { ['--c' as string]: a.color } as React.CSSProperties;
            const cuerpo = (
              <>
                {a.etiqueta && <span className="ac-tag">{a.etiqueta}</span>}
                <span className="ac-ico" aria-hidden="true">{a.icono}</span>
                <b>{a.titulo}</b>
                <span className="t">{a.texto}</span>
                {a.ruta && <span className="ac-go">Entrar →</span>}
              </>
            );
            return a.ruta
              ? <a key={a.titulo} className="ac-card" style={estilo} href={a.ruta}>{cuerpo}</a>
              : <div key={a.titulo} className="ac-card off" style={estilo} aria-disabled="true">{cuerpo}</div>;
          })}
        </div>
      </div>
    </div>
  );
}
