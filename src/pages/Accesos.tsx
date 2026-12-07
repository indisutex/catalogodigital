// Pantalla de accesos: un solo lugar con los botones para entrar a cada parte del sistema.
import { useEffect } from 'react';

interface Acceso { titulo: string; texto: string; ruta: string; icono: string; color: string; etiqueta?: string }
interface Grupo { nombre: string; items: Acceso[] }

const I = {
  bolsa: <path d="M6 7h12l-1 13H7L6 7Zm3 0a3 3 0 0 1 6 0" />,
  caja: <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12v9M12 12 4 7.5" />,
  chat: <path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />,
  mega: <path d="M4 10v4h3l7 4V6L7 10H4Zm12-1.5a4 4 0 0 1 0 7" />,
  tuerca: <><circle cx="12" cy="12" r="3" /><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1M7.7 16.3l-2.1 2.1" /></>,
  grafico: <path d="M4 20V10m6 10V4m6 16v-7m4 7H3" />,
  tienda: <path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3" />
};

const GRUPOS: Grupo[] = [
  { nombre: 'Operación diaria', items: [
    { titulo: 'Vendedor', texto: 'Carga pedidos de WhatsApp, lee chats con IA y comparte la ficha.', ruta: '/vender', icono: 'bolsa', color: '#ec4899' },
    { titulo: 'Bodega', texto: 'Ventas entrantes, alistamiento, conteo y envíos.', ruta: '/bodega', icono: 'caja', color: '#6366f1' },
    { titulo: 'Asesores', texto: 'Pedidos, clientes, material de apoyo y ranking.', ruta: '/admin', icono: 'chat', color: '#06b6d4' }
  ] },
  { nombre: 'Crecimiento', items: [
    { titulo: 'Marketing', texto: 'Publica en Instagram, TikTok y Facebook desde un solo lugar.', ruta: '/marketing', icono: 'mega', color: '#f59e0b', etiqueta: 'Nuevo' }
  ] },
  { nombre: 'Gestión', items: [
    { titulo: 'Administrador', texto: 'Productos, precios, configuración y pedidos de cada marca.', ruta: '/admin', icono: 'tuerca', color: '#94a3b8' },
    { titulo: 'Reportes', texto: 'Informe ejecutivo y de asesoras.', ruta: '/reporte', icono: 'grafico', color: '#22c55e' },
    { titulo: 'Catálogo', texto: 'El catálogo digital que ven los clientes.', ruta: '/', icono: 'tienda', color: '#a855f7' }
  ] }
];

const CSS = `
.ac-wrap { min-height:100dvh; background:radial-gradient(1200px 600px at 10% -10%,#4338ca55,transparent),radial-gradient(900px 500px at 100% 0,#db277744,transparent),#0b1020; padding:clamp(1.2rem,4vw,3rem) clamp(1rem,4vw,2.5rem) 3rem; font-family:'Poppins',system-ui,sans-serif; color:#fff; box-sizing:border-box; }
.ac-wrap *, .ac-wrap *::before, .ac-wrap *::after { box-sizing:border-box; }
.ac-in { max-width:1040px; margin:0 auto; }
.ac-head { margin-bottom:2rem; }
.ac-kick { display:inline-block; font-size:.75rem; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:#a5b4fc; }
.ac-wrap h1 { color:#fff !important; -webkit-text-fill-color:#fff; background:none; font-size:clamp(1.9rem,6vw,3rem); line-height:1.1; margin:.4rem 0 .5rem; font-weight:800; letter-spacing:-.02em; }
.ac-sub { color:#94a3b8; margin:0; font-size:1.02rem; }
.ac-g { margin-bottom:2rem; }
.ac-gn { font-size:.78rem; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:#64748b; margin:0 0 .8rem .2rem; }
.ac-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(290px,1fr)); gap:1rem; }
.ac-card { position:relative; display:flex; align-items:flex-start; gap:1rem; padding:1.15rem 1.2rem; border-radius:22px; text-decoration:none; color:#fff; background:linear-gradient(180deg,#ffffff14,#ffffff08); border:1px solid #ffffff1f; backdrop-filter:blur(10px); transition:transform .18s,border-color .18s,background .18s,box-shadow .18s; min-height:104px; }
.ac-card:hover, .ac-card:focus-visible { transform:translateY(-3px); border-color:color-mix(in srgb,var(--c) 70%,#fff0); background:linear-gradient(180deg,#ffffff1f,#ffffff0d); box-shadow:0 14px 34px -14px var(--c); outline:none; }
.ac-ico { flex:none; width:52px; height:52px; border-radius:16px; display:flex; align-items:center; justify-content:center; background:color-mix(in srgb,var(--c) 22%,#0b1020); color:var(--c); border:1px solid color-mix(in srgb,var(--c) 40%,#0000); }
.ac-ico svg { width:26px; height:26px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.ac-tx { flex:1; min-width:0; }
.ac-tx b { display:block; font-size:1.15rem; font-weight:700; margin-bottom:.2rem; }
.ac-tx span { color:#94a3b8; font-size:.88rem; line-height:1.4; display:block; }
.ac-arr { align-self:center; color:#64748b; font-size:1.3rem; transition:transform .18s,color .18s; }
.ac-card:hover .ac-arr { transform:translateX(4px); color:var(--c); }
.ac-tag { position:absolute; top:.7rem; right:.8rem; background:var(--c); color:#0b1020; font-size:.68rem; font-weight:800; border-radius:999px; padding:.12rem .55rem; }
.ac-pie { color:#64748b; font-size:.85rem; margin-top:1rem; }
@media (max-width:560px) { .ac-grid { grid-template-columns:1fr; } .ac-card { min-height:0; } }
`;

export default function Accesos() {
  useEffect(() => { document.title = 'Accesos'; }, []);
  return (
    <div className="ac-wrap">
      <style>{CSS}</style>
      <div className="ac-in">
        <header className="ac-head">
          <span className="ac-kick">Central de operaciones</span>
          <h1>¿A dónde quieres entrar?</h1>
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
