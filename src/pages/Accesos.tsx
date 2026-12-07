// Pantalla de accesos: un solo lugar con los botones para entrar a cada parte del sistema.
import { useEffect } from 'react';
import { useEscalaPortal } from '../lib/escalaPortal';
import { LogosMarcas } from '../components/LogosMarcas';

interface Acceso { titulo: string; texto: string; ruta: string; icono: string; color: string; etiqueta?: string }
interface Grupo { nombre: string; items: Acceso[] }

const I = {
  bolsa: <path d="M6 7h12l-1 13H7L6 7Zm3 0a3 3 0 0 1 6 0" />,
  caja: <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12v9M12 12 4 7.5" />,
  chat: <path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />,
  mega: <path d="M4 10v4h3l7 4V6L7 10H4Zm12-1.5a4 4 0 0 1 0 7" />,
  tuerca: <><circle cx="12" cy="12" r="3" /><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1M7.7 16.3l-2.1 2.1" /></>,
  grafico: <path d="M4 20V10m6 10V4m6 16v-7m4 7H3" />,
  tijera: <path d="M6 6a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm0 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm2 -.5L20 5M8 12.5 20 19" />,
  tienda: <path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3" />
};

const GRUPOS: Grupo[] = [
  { nombre: 'Operación diaria', items: [
    { titulo: 'Vendedor', texto: 'Carga pedidos de WhatsApp, lee chats con IA y comparte la ficha.', ruta: '/vender', icono: 'bolsa', color: '#ec4899' },
    { titulo: 'Bodega', texto: 'Ventas entrantes, alistamiento, conteo y envíos.', ruta: '/bodega', icono: 'caja', color: '#6366f1' }
  ] },
  { nombre: 'Crecimiento', items: [
    { titulo: 'Marketing', texto: 'Publica en Instagram, TikTok y Facebook desde un solo lugar.', ruta: '/marketing', icono: 'mega', color: '#f59e0b', etiqueta: 'Nuevo' },
    { titulo: 'Fábrica', texto: 'Prueba diseños sobre la prenda, mira medidas y prepara la plantilla para calandra.', ruta: '/fabrica', icono: 'tijera', color: '#8b5cf6', etiqueta: 'Nuevo' }
  ] },
  { nombre: 'Gestión', items: [
    { titulo: 'Administrador', texto: 'Productos, precios, pedidos y panel de asesores.', ruta: '/admin', icono: 'tuerca', color: '#64748b' },
    { titulo: 'Reportes', texto: 'Informe ejecutivo y de asesoras.', ruta: '/reporte', icono: 'grafico', color: '#22c55e' },
    { titulo: 'Catálogo', texto: 'El catálogo digital que ven los clientes.', ruta: '/', icono: 'tienda', color: '#a855f7' }
  ] }
];

const CSS = `
.ac-wrap { min-height:100dvh; background:radial-gradient(900px 480px at 0% -10%,#fbcfe8aa,transparent),radial-gradient(900px 480px at 100% 0,#c7d2feaa,transparent),#f8fafc; padding:clamp(1.2rem,4vw,3rem) clamp(1rem,4vw,2.5rem) 3rem; font-family:'Poppins',system-ui,sans-serif; color:#0f172a; box-sizing:border-box; }
.ac-wrap *, .ac-wrap *::before, .ac-wrap *::after { box-sizing:border-box; }
.ac-in { max-width:1040px; margin:0 auto; }
.ac-head { margin-bottom:2rem; }
.ac-titulo { display:flex; align-items:center; justify-content:space-between; gap:1.2rem 2rem; flex-wrap:wrap; }
.ac-kick { display:inline-block; font-size:.7rem; font-weight:600; letter-spacing:.14em; text-transform:uppercase; color:#db2777; background:#fce7f3; padding:.25rem .7rem; border-radius:999px; }
.ac-wrap h1 { color:#0f172a !important; -webkit-text-fill-color:#0f172a; background:none; font-size:clamp(1.4rem,3.6vw,1.9rem); line-height:1.2; margin:.7rem 0 .3rem; font-weight:600; letter-spacing:-.01em; }
.ac-sub { color:#64748b; margin:0; font-size:.92rem; font-weight:400; }
.ac-g { margin-bottom:1.8rem; }
.ac-gn { font-size:.74rem; font-weight:600; letter-spacing:.12em; text-transform:uppercase; color:#94a3b8; margin:0 0 .8rem .2rem; }
.ac-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(290px,1fr)); gap:1rem; }
.ac-card { position:relative; display:flex; align-items:center; gap:1rem; padding:1.15rem 1.2rem; border-radius:22px; text-decoration:none; color:#0f172a; background:#fff; border:1px solid #e8edf5; box-shadow:0 1px 2px rgba(15,23,42,.04),0 8px 24px -14px rgba(15,23,42,.18); transition:transform .18s,box-shadow .18s,border-color .18s; min-height:104px; }
.ac-card:hover, .ac-card:focus-visible { transform:translateY(-3px); border-color:color-mix(in srgb,var(--c) 45%,#fff); box-shadow:0 14px 30px -14px color-mix(in srgb,var(--c) 60%,#0000); outline:none; }
.ac-ico { flex:none; width:56px; height:56px; border-radius:18px; display:flex; align-items:center; justify-content:center; background:color-mix(in srgb,var(--c) 14%,#fff); color:var(--c); }
.ac-ico svg { width:28px; height:28px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.ac-tx { flex:1; min-width:0; }
.ac-tx b { display:block; font-size:1rem; font-weight:600; margin-bottom:.15rem; }
.ac-tx span { color:#64748b; font-size:.82rem; font-weight:400; line-height:1.45; display:block; }
.ac-arr { flex:none; width:34px; height:34px; border-radius:50%; display:flex; align-items:center; justify-content:center; background:color-mix(in srgb,var(--c) 12%,#fff); color:var(--c); font-size:1.1rem; transition:transform .18s; }
.ac-card:hover .ac-arr { transform:translateX(4px); }
.ac-tag { position:absolute; top:.65rem; right:.75rem; background:var(--c); color:#fff; font-size:.64rem; font-weight:600; border-radius:999px; padding:.12rem .55rem; }
.ac-pie { color:#94a3b8; font-size:.85rem; margin-top:1rem; }
@media (max-width:560px) { .ac-grid { grid-template-columns:1fr; } .ac-card { min-height:0; } }
`;

export default function Accesos() {
  useEscalaPortal(0.9);
  useEffect(() => { document.title = 'Accesos'; }, []);
  return (
    <div className="ac-wrap">
      <style>{CSS}</style>
      <div className="ac-in">
        <header className="ac-head">
          <span className="ac-kick">Central de operaciones</span>
          <div className="ac-titulo">
            <h1>¿A dónde quieres entrar?</h1>
            <LogosMarcas tamano={56} />
          </div>
          <p className="ac-sub">Todos los accesos de tus marcas en un solo lugar.</p>
        </header>
        {GRUPOS.map(g => (
          <section className="ac-g" key={g.nombre}>
            <h2 className="ac-gn">{g.nombre}</h2>
            <div className="ac-grid">
              {g.items.map(a => (
                <a key={a.titulo} className="ac-card" style={{ ['--c' as string]: a.color } as React.CSSProperties} href={a.ruta}>
                  {a.etiqueta && <span className="ac-tag">{a.etiqueta}</span>}
                  <span className="ac-ico" aria-hidden="true"><svg viewBox="0 0 24 24">{I[a.icono as keyof typeof I]}</svg></span>
                  <span className="ac-tx"><b>{a.titulo}</b><span>{a.texto}</span></span>
                  <span className="ac-arr" aria-hidden="true">→</span>
                </a>
              ))}
            </div>
          </section>
        ))}
        <p className="ac-pie">Cada sección te pedirá su clave o PIN al entrar.</p>
      </div>
    </div>
  );
}
