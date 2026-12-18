// Marketing · Redes sociales: centraliza la creación, programación y cola de publicaciones
// para Instagram, TikTok y Facebook, por marca. Las llaves de las redes NUNCA se guardan aquí:
// la publicación real se activa cuando se conecta el proveedor en el servidor.
import InvitarCatalogo from '../components/InvitarCatalogo';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useEscalaPortal } from '../lib/escalaPortal';
import { LogosMarcas } from '../components/LogosMarcas';
import { supabase } from '../lib/supabase';
import { estiloLigero } from '../lib/estiloPortal';

type Plataforma = 'instagram' | 'facebook' | 'tiktok';
type EstadoPost = 'borrador' | 'programado' | 'publicando' | 'publicado' | 'error' | 'cancelado';
interface Marca { id: string; nombre: string; color: string; logo?: string }
interface Cuenta { id: string; tenant_id: string; plataforma: Plataforma; nombre: string; usuario: string | null; estado: 'pendiente' | 'conectada' | 'error'; activa: boolean }
interface Medio { url: string; tipo: 'imagen' | 'video'; nombre: string }
interface Post { id: string; tenant_id: string; titulo: string | null; texto: string | null; medios: Medio[]; cuentas: string[]; programado_para: string | null; estado: EstadoPost; created_at: string }

const MARCAS_BASE: Marca[] = [
  { id: 'lovely', nombre: 'Lovely', color: '#ec4899' },
  { id: 'lucerito', nombre: 'Pijamas Lucerito', color: '#8b5cf6' },
  { id: 'saramantha', nombre: 'Saramantha', color: '#f97316' },
  { id: 'sublimados_majestic', nombre: 'Sublimados Majestic', color: '#0ea5e9' }
];
const OCULTAS = ['indisutex', 'mamamia'];

const RED: Record<Plataforma, { nombre: string; sigla: string; fondo: string; limite: number }> = {
  instagram: { nombre: 'Instagram', sigla: 'IG', fondo: 'linear-gradient(135deg,#f58529,#dd2a7b 55%,#8134af)', limite: 2200 },
  tiktok: { nombre: 'TikTok', sigla: 'TT', fondo: 'linear-gradient(135deg,#111827,#25f4ee 140%)', limite: 2200 },
  facebook: { nombre: 'Facebook', sigla: 'FB', fondo: 'linear-gradient(135deg,#1877f2,#0b5bd3)', limite: 63000 }
};

const ESTADOS: Record<EstadoPost, { t: string; bg: string; fg: string }> = {
  borrador: { t: 'Borrador', bg: '#f1f5f9', fg: '#475569' },
  programado: { t: 'En cola', bg: '#e0e7ff', fg: '#3730a3' },
  publicando: { t: 'Publicando', bg: '#fef3c7', fg: '#92400e' },
  publicado: { t: 'Publicado', bg: '#dcfce7', fg: '#166534' },
  error: { t: 'Con error', bg: '#fee2e2', fg: '#991b1b' },
  cancelado: { t: 'Cancelado', bg: '#f1f5f9', fg: '#64748b' }
};

const Sigla = ({ p, s = 30 }: { p: Plataforma; s?: number }) => (
  <span className="mk-sig" style={{ background: RED[p].fondo, width: s, height: s, fontSize: s * 0.38 }} title={RED[p].nombre}>{RED[p].sigla}</span>
);

const fmtFecha = (iso: string | null) => iso ? new Date(iso).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Sin fecha';
const aLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

const CSS = `
.mk { min-height:100dvh; background:#f1f5f9; font-family:'Poppins',system-ui,sans-serif; color:#0f172a; box-sizing:border-box; }
.mk *, .mk *::before, .mk *::after { box-sizing:border-box; }
.mk-top { background:linear-gradient(135deg,#0f172a,#312e81); color:#fff; padding:1rem clamp(1rem,3vw,2rem) 0; }
.mk-top-in { max-width:1200px; margin:0 auto; }
.mk-row { display:flex; align-items:center; justify-content:space-between; gap:.8rem; flex-wrap:wrap; }
.mk-top h1 { margin:0; font-size:clamp(1.2rem,3.4vw,1.7rem); color:#fff !important; -webkit-text-fill-color:#fff; background:none; }
.mk-top a, .mk-link { color:#c7d2fe; text-decoration:none; font-size:.9rem; font-weight:600; background:none; border:0; cursor:pointer; font-family:inherit; }
.mk-tabs { display:flex; gap:.4rem; margin-top:.9rem; overflow-x:auto; }
.mk-tab { border:0; background:transparent; color:#c7d2fe; padding:.7rem 1.1rem; border-radius:14px 14px 0 0; font:inherit; font-weight:600; cursor:pointer; white-space:nowrap; min-height:44px; }
.mk-tab.on { background:#f1f5f9; color:#0f172a; }
.mk-body { max-width:1200px; margin:0 auto; padding:1.2rem clamp(1rem,3vw,2rem) 6rem; }
.mk-card { background:#fff; border-radius:20px; padding:1.2rem; box-shadow:0 1px 3px rgba(15,23,42,.08); }
.mk-lbl { display:block; font-size:.72rem; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:#64748b; margin:1.1rem 0 .45rem; }
.mk-lbl:first-child { margin-top:0; }
.mk-in, .mk-ta, .mk-sel { width:100%; border:1.5px solid #e2e8f0; border-radius:14px; padding:.75rem .9rem; font:inherit; font-size:1rem; background:#fff; min-height:48px; }
.mk-ta { min-height:150px; resize:vertical; line-height:1.45; }
.mk-in:focus, .mk-ta:focus, .mk-sel:focus { outline:2px solid #6366f1; border-color:transparent; }
.mk-btn { border:0; border-radius:14px; padding:.8rem 1.2rem; font:inherit; font-weight:700; cursor:pointer; min-height:48px; background:#4f46e5; color:#fff; }
.mk-btn.sec { background:#e2e8f0; color:#0f172a; }
.mk-btn.peligro { background:#fee2e2; color:#991b1b; }
.mk-btn:disabled { opacity:.45; cursor:not-allowed; }
.mk-chips { display:flex; flex-wrap:wrap; gap:.5rem; }
.mk-chip { display:flex; align-items:center; gap:.5rem; border:2px solid #e2e8f0; background:#fff; border-radius:999px; padding:.35rem .9rem .35rem .4rem; font:inherit; font-weight:600; cursor:pointer; min-height:44px; }
.mk-chip.on { border-color:#4f46e5; background:#eef2ff; }
.mk-marca { padding:.5rem 1rem; }
.mk-sig { display:inline-flex; align-items:center; justify-content:center; border-radius:50%; color:#fff; font-weight:800; flex:none; }
.mk-grid { display:grid; grid-template-columns:minmax(0,1.3fr) minmax(0,1fr); gap:1.2rem; align-items:start; }
.mk h2 { color:#0f172a !important; -webkit-text-fill-color:#0f172a; background:none; }
.mk-sub { color:#64748b; font-size:.9rem; margin:.2rem 0 0; }
.mk-aviso { background:#fffbeb; border:1px solid #fde68a; color:#78350f; border-radius:16px; padding:.9rem 1rem; font-size:.9rem; line-height:1.45; margin-bottom:1.1rem; }
.mk-med { display:flex; gap:.6rem; flex-wrap:wrap; }
.mk-thumb { position:relative; width:92px; height:92px; border-radius:14px; background:#e2e8f0 center/cover no-repeat; overflow:hidden; }
.mk-thumb video { width:100%; height:100%; object-fit:cover; }
.mk-thumb button { position:absolute; top:4px; right:4px; width:26px; height:26px; border-radius:50%; border:0; background:rgba(15,23,42,.75); color:#fff; cursor:pointer; }
.mk-add { width:92px; height:92px; border-radius:14px; border:2px dashed #cbd5e1; background:#f8fafc; color:#64748b; font-weight:700; cursor:pointer; font:inherit; font-size:.8rem; }
.mk-cnt { font-size:.8rem; color:#64748b; text-align:right; margin-top:.3rem; }
.mk-cnt.mal { color:#dc2626; font-weight:700; }
.mk-prev { background:#0f172a; border-radius:30px; padding:.9rem; max-width:340px; margin:0 auto; }
.mk-prev-in { background:#fff; border-radius:22px; overflow:hidden; }
.mk-prev-h { display:flex; align-items:center; gap:.5rem; padding:.6rem .8rem; font-weight:700; font-size:.9rem; }
.mk-prev-m { aspect-ratio:1; background:#e2e8f0 center/cover no-repeat; display:flex; align-items:center; justify-content:center; color:#94a3b8; font-size:.85rem; }
.mk-prev-m video { width:100%; height:100%; object-fit:cover; }
.mk-prev-t { padding:.7rem .8rem .9rem; font-size:.88rem; line-height:1.4; white-space:pre-wrap; word-break:break-word; }
.mk-err { color:#b91c1c; font-size:.85rem; margin:.4rem 0 0; }
.mk-lista { display:grid; gap:.9rem; }
.mk-post { display:flex; gap:1rem; background:#fff; border-radius:20px; padding:1rem; box-shadow:0 1px 3px rgba(15,23,42,.08); }
.mk-post .mk-thumb { width:96px; height:96px; flex:none; }
.mk-est { display:inline-block; border-radius:999px; padding:.15rem .65rem; font-size:.75rem; font-weight:700; }
.mk-acc { display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:.9rem; }
.mk-cu { display:flex; align-items:center; gap:.8rem; background:#fff; border-radius:18px; padding:.9rem 1rem; box-shadow:0 1px 3px rgba(15,23,42,.08); }
.mk-form { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:.7rem; align-items:end; }
.mk { background:radial-gradient(900px 480px at 0% -10%,#fbcfe8aa,transparent),radial-gradient(900px 480px at 100% 0,#c7d2feaa,transparent),#f8fafc; background-attachment:fixed; }
.mk-top { background:rgba(255,255,255,.92); backdrop-filter:blur(12px); color:#0f172a; border-bottom:1px solid #e8edf5; padding-bottom:.7rem; position:sticky; top:0; z-index:20; }
.mk-top h1 { color:#0f172a !important; -webkit-text-fill-color:#0f172a; }
.mk-top a, .mk-link { color:#4f46e5; }
.mk-tabs { margin-top:.7rem; }
.mk-tab { color:#475569; background:#f1f5f9; border-radius:999px; padding:.55rem 1.1rem; }
.mk-tab.on { background:#0f172a; color:#fff; }
.mk-login { background:radial-gradient(900px 480px at 0% -10%,#fbcfe8aa,transparent),radial-gradient(900px 480px at 100% 0,#c7d2feaa,transparent),#f8fafc; }
.mk-pk { display:inline-block; font-size:.7rem; font-weight:600; letter-spacing:.14em; text-transform:uppercase; color:#db2777; background:#fce7f3; padding:.25rem .7rem; border-radius:999px; }
.mk-toast { position:fixed; left:50%; transform:translateX(-50%); bottom:1.2rem; background:#0f172a; color:#fff; padding:.8rem 1.2rem; border-radius:14px; z-index:50; max-width:92vw; font-weight:600; }
.mk-pie { position:sticky; bottom:0; background:#fff; border-top:1px solid #e2e8f0; padding:.8rem 0 0; margin-top:1.1rem; display:flex; gap:.6rem; flex-wrap:wrap; }
.mk-pie .mk-btn { flex:1 1 140px; }
.mk-login { min-height:100dvh; display:flex; align-items:center; justify-content:center; padding:1rem; background:linear-gradient(160deg,#0f172a,#312e81); font-family:'Poppins',system-ui,sans-serif; }
@media (max-width:860px) { .mk-grid { grid-template-columns:1fr; } .mk-post { flex-direction:column; } .mk-post .mk-thumb { width:100%; height:180px; } }
`+estiloLigero('.mk', 15);

export default function Marketing() {
  useEscalaPortal(0.88);
  const [auth, setAuth] = useState(() => { try { return localStorage.getItem('mk_auth') === 'true'; } catch { return false; } });
  const [pin, setPin] = useState('');
  const [pinErr, setPinErr] = useState('');
  const [tab, setTab] = useState<'publicar' | 'cola' | 'cuentas' | 'invitar'>('publicar');
  const [marcas, setMarcas] = useState<Marca[]>(MARCAS_BASE);
  const [marca, setMarca] = useState<string>(MARCAS_BASE[0].id);
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [toast, setToast] = useState('');
  const [redes, setRedes] = useState<{ activo: boolean; meta: boolean; tiktok: boolean }>({ activo: false, meta: false, tiktok: false });
  const [cargando, setCargando] = useState(false);

  // compositor
  const [editId, setEditId] = useState<string | null>(null);
  const [texto, setTexto] = useState('');
  const [medios, setMedios] = useState<Medio[]>([]);
  const [sel, setSel] = useState<string[]>([]);
  const [modo, setModo] = useState<'ahora' | 'programar'>('ahora');
  const [fecha, setFecha] = useState(() => aLocalInput(new Date(Date.now() + 3600000)));
  const [subiendo, setSubiendo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [vistaRed, setVistaRed] = useState<Plataforma>('instagram');
  const [filtro, setFiltro] = useState<'todos' | EstadoPost>('todos');
  const archivo = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const avisar = (m: string) => { setToast(m); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(''), 3500); };
  const marcaAct = marcas.find(m => m.id === marca) || marcas[0];

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setPinErr('');
    const { data } = await supabase.from('bodega_ajustes').select('pin_admin').eq('id', 1).maybeSingle();
    const pinAdmin = (typeof data?.pin_admin === 'string' && data.pin_admin.trim()) || '0000';
    if (pin.trim() === pinAdmin) {
      try { localStorage.setItem('mk_auth', 'true'); } catch { /* sin almacenamiento */ }
      // Sesión firmada del servidor: la necesitan conectar cuentas y publicar. Si el servidor no tiene redes configuradas, se sigue sin ella.
      try {
        const rs = await fetch('/api/social/sesion', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin: pin.trim() }) });
        const js = await rs.json();
        if (js && js.ok && js.token) sessionStorage.setItem('mk_token', js.token);
      } catch { /* sin servidor de redes */ }
      setAuth(true);
    }
    else setPinErr('PIN incorrecto');
  }

  async function cargar() {
    setCargando(true);
    const [cfg, cu, po] = await Promise.all([
      supabase.from('configuracion').select('tenant_id,nombre_negocio,color_primario,logo_url'),
      supabase.from('social_cuentas').select('*').order('created_at'),
      supabase.from('social_posts').select('*').order('created_at', { ascending: false }).limit(300)
    ]);
    const mapa = new Map<string, Marca>(MARCAS_BASE.map(m => [m.id, m]));
    for (const c of (cfg.data as { tenant_id: string; nombre_negocio?: string; color_primario?: string; logo_url?: string }[]) || []) {
      if (OCULTAS.includes(c.tenant_id)) continue;
      const b = mapa.get(c.tenant_id);
      mapa.set(c.tenant_id, { id: c.tenant_id, nombre: c.nombre_negocio || b?.nombre || c.tenant_id, color: c.color_primario || b?.color || '#4f46e5', logo: c.logo_url || b?.logo });
    }
    setMarcas([...mapa.values()]);
    setCuentas((cu.data as Cuenta[]) || []);
    setPosts(((po.data as Post[]) || []).map(p => ({ ...p, medios: Array.isArray(p.medios) ? p.medios : [], cuentas: Array.isArray(p.cuentas) ? p.cuentas : [] })));
    setCargando(false);
  }
  useEffect(() => { if (auth) cargar(); }, [auth]);
  useEffect(() => {
    if (!auth) return;
    fetch('/api/social/estado').then(r => r.json()).then(j => setRedes({ activo: !!j.activo, meta: !!j.meta, tiktok: !!j.tiktok })).catch(() => { /* sin servidor */ });
    // Al volver de Meta o TikTok, avisamos cómo salió la conexión
    const q = new URLSearchParams(window.location.search);
    if (q.get('conectado')) { avisar(`Conexión lista: ${q.get('n') || 1} cuenta(s) agregada(s).`); setTab('cuentas'); }
    else if (q.get('error')) { avisar(`No se pudo conectar: ${q.get('error')}`); setTab('cuentas'); }
    if (q.get('conectado') || q.get('error')) window.history.replaceState({}, '', '/marketing');
  }, [auth]);
  useEffect(() => { document.title = 'Marketing · Redes'; }, []);

  const cuentasMarca = useMemo(() => cuentas.filter(c => c.tenant_id === marca && c.activa), [cuentas, marca]);
  const selObj = cuentasMarca.filter(c => sel.includes(c.id));
  const plataformasSel = [...new Set(selObj.map(c => c.plataforma))];
  const limite = plataformasSel.length ? Math.min(...plataformasSel.map(p => RED[p].limite)) : 2200;
  const hayVideo = medios.some(m => m.tipo === 'video');

  const problemas: string[] = [];
  if (!selObj.length) problemas.push('Elige al menos una cuenta donde publicar.');
  if (plataformasSel.includes('instagram') && !medios.length) problemas.push('Instagram necesita al menos una imagen o video.');
  if (plataformasSel.includes('tiktok') && !hayVideo) problemas.push('TikTok necesita un video.');
  if (texto.length > limite) problemas.push(`El texto pasa el límite de ${limite.toLocaleString('es-CO')} caracteres.`);
  if (!texto.trim() && !medios.length) problemas.push('Escribe un texto o sube una imagen o video.');
  if (modo === 'programar' && (!fecha || new Date(fecha).getTime() < Date.now() - 60000)) problemas.push('Elige una fecha futura.');

  async function subir(files: FileList | null) {
    if (!files || !files.length) return;
    setSubiendo(true);
    const nuevos: Medio[] = [];
    for (const f of Array.from(files)) {
      if (f.size > 50 * 1024 * 1024) { avisar(`"${f.name}" pesa más de 50 MB.`); continue; }
      const limpio = f.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const ruta = `marketing/${marca}/${Date.now()}_${limpio}`;
      const { error } = await supabase.storage.from('archivos').upload(ruta, f, { contentType: f.type || undefined });
      if (error) { avisar(`No se pudo subir "${f.name}".`); continue; }
      const { data } = supabase.storage.from('archivos').getPublicUrl(ruta);
      nuevos.push({ url: data.publicUrl, tipo: f.type.startsWith('video') ? 'video' : 'imagen', nombre: f.name });
    }
    setMedios(m => [...m, ...nuevos]);
    setSubiendo(false);
    if (archivo.current) archivo.current.value = '';
  }

  function limpiar() { setEditId(null); setTexto(''); setMedios([]); setSel([]); setModo('ahora'); setFecha(aLocalInput(new Date(Date.now() + 3600000))); }

  async function guardar(estado: 'borrador' | 'programado') {
    if (estado === 'programado' && problemas.length) { avisar(problemas[0]); return; }
    setGuardando(true);
    const fila = {
      tenant_id: marca, texto: texto.trim(), medios, cuentas: sel, estado,
      programado_para: estado === 'programado' ? (modo === 'ahora' ? new Date().toISOString() : new Date(fecha).toISOString()) : null,
      titulo: texto.trim().split('\n')[0].slice(0, 80) || null, updated_at: new Date().toISOString()
    };
    const r = editId ? await supabase.from('social_posts').update(fila).eq('id', editId) : await supabase.from('social_posts').insert(fila);
    setGuardando(false);
    if (r.error) { avisar('No se pudo guardar. Intenta de nuevo.'); return; }
    if (estado === 'programado' && modo === 'ahora') {
      const token = sessionStorage.getItem('mk_token');
      if (token) fetch('/api/social/procesar', { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).then(() => cargar()).catch(() => { /* el vigilante lo hará */ });
    }
    avisar(estado === 'borrador' ? 'Borrador guardado.' : modo === 'ahora' ? 'Publicación enviada a la cola.' : 'Publicación programada.');
    limpiar();
    cargar();
    if (estado === 'programado') setTab('cola');
  }

  function editar(p: Post) {
    setMarca(p.tenant_id); setEditId(p.id); setTexto(p.texto || ''); setMedios(p.medios); setSel(p.cuentas);
    if (p.programado_para) { setModo('programar'); setFecha(aLocalInput(new Date(p.programado_para))); } else setModo('ahora');
    setTab('publicar');
  }
  async function cambiarEstado(p: Post, estado: EstadoPost) { await supabase.from('social_posts').update({ estado, updated_at: new Date().toISOString() }).eq('id', p.id); cargar(); }
  async function borrarPost(p: Post) { if (!window.confirm('¿Eliminar esta publicación?')) return; await supabase.from('social_posts').delete().eq('id', p.id); cargar(); }

  // cuentas
  async function conectar(red: 'meta' | 'tiktok') {
    const token = sessionStorage.getItem('mk_token');
    if (!token) { try { localStorage.removeItem('mk_auth'); } catch { /* sin almacenamiento */ } setPinErr('Ingresa el PIN otra vez para conectar cuentas.'); setAuth(false); return; }
    try {
      const rs = await fetch('/api/social/conectar', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ red, tenant: marca }) });
      const js = await rs.json();
      if (rs.status === 401) { sessionStorage.removeItem('mk_token'); try { localStorage.removeItem('mk_auth'); } catch { /* sin almacenamiento */ } setPinErr('Sesión vencida. Ingresa el PIN otra vez.'); setAuth(false); return; }
      if (!js.ok || !js.url) { avisar(js.error || 'No se pudo iniciar la conexión.'); return; }
      window.location.href = js.url;
    } catch { avisar('No hay conexión con el servidor.'); }
  }
  const [nc, setNc] = useState<{ plataforma: Plataforma; nombre: string; usuario: string }>({ plataforma: 'instagram', nombre: '', usuario: '' });
  async function agregarCuenta(e: React.FormEvent) {
    e.preventDefault();
    if (!nc.nombre.trim()) return;
    const { error } = await supabase.from('social_cuentas').insert({ tenant_id: marca, plataforma: nc.plataforma, nombre: nc.nombre.trim(), usuario: nc.usuario.trim().replace(/^@/, '') || null });
    if (error) { avisar('No se pudo agregar la cuenta.'); return; }
    setNc({ ...nc, nombre: '', usuario: '' });
    avisar('Cuenta agregada. Queda pendiente de conexión.');
    cargar();
  }
  async function alternarCuenta(c: Cuenta) { await supabase.from('social_cuentas').update({ activa: !c.activa }).eq('id', c.id); cargar(); }
  async function quitarCuenta(c: Cuenta) { if (!window.confirm(`¿Quitar la cuenta ${c.nombre}?`)) return; await supabase.from('social_cuentas').delete().eq('id', c.id); cargar(); }

  if (!auth) {
    return (
      <div className="mk-login">
        <style>{CSS}</style>
        <form onSubmit={entrar} className="mk-card" style={{ width: '100%', maxWidth: 380, textAlign: 'center', padding: '2rem 1.5rem', borderRadius: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}><LogosMarcas tamano={44} /></div>
          <span className="mk-pk">Marketing</span>
          <h1 style={{ margin: '.6rem 0 .2rem', fontSize: '1.4rem', fontWeight: 600 }}>Redes sociales</h1>
          <p className="mk-sub" style={{ marginBottom: '1.2rem' }}>Ingresa el PIN de administrador</p>
          <input className="mk-in" type="password" inputMode="numeric" autoFocus value={pin} onChange={e => setPin(e.target.value)} placeholder="••••" style={{ textAlign: 'center', letterSpacing: '.4em', fontSize: '1.7rem', minHeight: 64 }} />
          {pinErr && <p className="mk-err">{pinErr}</p>}
          <button className="mk-btn" style={{ width: '100%', marginTop: '1rem' }} type="submit">Entrar</button>
          <p style={{ marginTop: '1rem' }}><a className="mk-link" style={{ color: '#4f46e5' }} href="/accesos">← Volver a accesos</a></p>
        </form>
      </div>
    );
  }

  const postsMarca = posts.filter(p => p.tenant_id === marca);
  const postsVista = postsMarca.filter(p => filtro === 'todos' || p.estado === filtro);
  const nombreCuenta = (id: string) => cuentas.find(c => c.id === id);
  const sinConectar = cuentas.filter(c => c.estado !== 'conectada').length;
  const medioPrev = medios[0];

  const selectorMarca = (
    <div className="mk-chips">
      {marcas.map(m => (
        <button key={m.id} className={`mk-chip mk-marca ${m.id === marca ? 'on' : ''}`} onClick={() => { setMarca(m.id); setSel([]); }} style={m.id === marca ? { borderColor: m.color, background: m.color + '18' } : undefined}>
          {m.logo ? <img src={m.logo} alt="" style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }} /> : <span style={{ width: 14, height: 14, borderRadius: '50%', background: m.color }} />}
          {m.nombre}
        </button>
      ))}
    </div>
  );

  return (
    <div className="mk">
      <style>{CSS}</style>
      <div className="mk-top"><div className="mk-top-in">
        <div className="mk-row">
          <h1>📣 Marketing · Redes sociales</h1>
          <span><a href="/accesos">← Accesos</a> &nbsp;·&nbsp; <button className="mk-link" onClick={() => { try { localStorage.removeItem('mk_auth'); } catch { /* sin almacenamiento */ } setAuth(false); }}>Salir</button></span>
        </div>
        <div className="mk-tabs">
          <button className={`mk-tab ${tab === 'publicar' ? 'on' : ''}`} onClick={() => setTab('publicar')}>✍️ Publicar</button>
          <button className={`mk-tab ${tab === 'cola' ? 'on' : ''}`} onClick={() => setTab('cola')}>🗓️ Cola y calendario ({postsMarca.filter(p => p.estado === 'programado').length})</button>
          <button className={`mk-tab ${tab === 'cuentas' ? 'on' : ''}`} onClick={() => setTab('cuentas')}>🔗 Cuentas</button>
          <button className={`mk-tab ${tab === 'invitar' ? 'on' : ''}`} onClick={() => setTab('invitar')}>📣 Invitar</button>
        </div>
      </div></div>

      <div className="mk-body">
        <div style={{ marginBottom: '1rem' }}>{selectorMarca}</div>

        {sinConectar > 0 && (
          <div className="mk-aviso">
            <b>{redes.meta || redes.tiktok ? 'Hay cuentas por conectar.' : 'Conexión con las redes pendiente.'}</b>{' '}
            {redes.meta || redes.tiktok
              ? 'Entra a la pestaña Cuentas y usa los botones de Meta o TikTok para conectarlas con el permiso oficial.'
              : 'Puedes preparar y programar publicaciones desde ya. Salen a las redes cuando se configuren las conexiones oficiales de Meta y TikTok en el servidor.'}
          </div>
        )}

        {tab === 'publicar' && (
          <div className="mk-grid">
            <div className="mk-card">
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{editId ? 'Editar publicación' : 'Nueva publicación'} · {marcaAct.nombre}</h2>
              <span className="mk-lbl">¿Dónde publicar?</span>
              {cuentasMarca.length === 0 ? (
                <p className="mk-sub">Esta marca no tiene cuentas. <button className="mk-link" style={{ color: '#4f46e5' }} onClick={() => setTab('cuentas')}>Agregar una cuenta →</button></p>
              ) : (
                <div className="mk-chips">
                  {cuentasMarca.map(c => (
                    <button key={c.id} className={`mk-chip ${sel.includes(c.id) ? 'on' : ''}`} onClick={() => setSel(s => s.includes(c.id) ? s.filter(x => x !== c.id) : [...s, c.id])}>
                      <Sigla p={c.plataforma} s={30} />{c.nombre}
                    </button>
                  ))}
                </div>
              )}

              <span className="mk-lbl">Imágenes o video</span>
              <div className="mk-med">
                {medios.map((m, i) => (
                  <div key={m.url} className="mk-thumb" style={m.tipo === 'imagen' ? { backgroundImage: `url("${m.url}")` } : undefined}>
                    {m.tipo === 'video' && <video src={m.url} muted />}
                    <button onClick={() => setMedios(x => x.filter((_, j) => j !== i))} aria-label="Quitar">✕</button>
                  </div>
                ))}
                <button className="mk-add" onClick={() => archivo.current?.click()} disabled={subiendo}>{subiendo ? 'Subiendo…' : '+ Subir'}</button>
                <input ref={archivo} type="file" accept="image/*,video/*" multiple hidden onChange={e => subir(e.target.files)} />
              </div>

              <span className="mk-lbl">Texto de la publicación</span>
              <textarea className="mk-ta" value={texto} onChange={e => setTexto(e.target.value)} placeholder="Escribe el texto, los emojis y los #hashtags…" />
              <div className={`mk-cnt ${texto.length > limite ? 'mal' : ''}`}>{texto.length.toLocaleString('es-CO')} / {limite.toLocaleString('es-CO')}</div>

              <span className="mk-lbl">¿Cuándo?</span>
              <div className="mk-chips">
                <button className={`mk-chip mk-marca ${modo === 'ahora' ? 'on' : ''}`} onClick={() => setModo('ahora')}>Lo antes posible</button>
                <button className={`mk-chip mk-marca ${modo === 'programar' ? 'on' : ''}`} onClick={() => setModo('programar')}>Programar</button>
              </div>
              {modo === 'programar' && <input className="mk-in" type="datetime-local" value={fecha} onChange={e => setFecha(e.target.value)} style={{ marginTop: '.6rem', maxWidth: 280 }} />}

              {problemas.length > 0 && (texto.trim() !== '' || medios.length > 0 || sel.length > 0) && <div style={{ marginTop: '.8rem' }}>{problemas.map(p => <p className="mk-err" key={p}>• {p}</p>)}</div>}

              <div className="mk-pie">
                <button className="mk-btn sec" disabled={guardando || (!texto.trim() && !medios.length)} onClick={() => guardar('borrador')}>Guardar borrador</button>
                <button className="mk-btn" disabled={guardando || subiendo || problemas.length > 0} onClick={() => guardar('programado')}>{modo === 'ahora' ? 'Enviar a la cola' : 'Programar'}</button>
                {editId && <button className="mk-btn sec" onClick={limpiar}>Cancelar edición</button>}
              </div>
            </div>

            <div className="mk-card">
              <span className="mk-lbl">Vista previa</span>
              <div className="mk-chips" style={{ marginBottom: '.8rem' }}>
                {(Object.keys(RED) as Plataforma[]).map(p => <button key={p} className={`mk-chip ${vistaRed === p ? 'on' : ''}`} onClick={() => setVistaRed(p)}><Sigla p={p} s={26} />{RED[p].nombre}</button>)}
              </div>
              <div className="mk-prev"><div className="mk-prev-in">
                <div className="mk-prev-h"><Sigla p={vistaRed} s={30} /> {selObj.find(c => c.plataforma === vistaRed)?.usuario ? '@' + selObj.find(c => c.plataforma === vistaRed)!.usuario : marcaAct.nombre}</div>
                <div className="mk-prev-m" style={medioPrev?.tipo === 'imagen' ? { backgroundImage: `url("${medioPrev.url}")` } : undefined}>
                  {medioPrev?.tipo === 'video' ? <video src={medioPrev.url} muted controls /> : !medioPrev && 'Aquí se verá tu imagen o video'}
                </div>
                <div className="mk-prev-t">{texto || 'Aquí se verá tu texto…'}</div>
              </div></div>
            </div>
          </div>
        )}

        {tab === 'cola' && (
          <>
            <div className="mk-chips" style={{ marginBottom: '1rem' }}>
              {(['todos', 'borrador', 'programado', 'publicado', 'error', 'cancelado'] as const).map(f => (
                <button key={f} className={`mk-chip mk-marca ${filtro === f ? 'on' : ''}`} onClick={() => setFiltro(f)}>{f === 'todos' ? 'Todas' : ESTADOS[f].t} ({f === 'todos' ? postsMarca.length : postsMarca.filter(p => p.estado === f).length})</button>
              ))}
            </div>
            {cargando && <p className="mk-sub">Cargando…</p>}
            {!cargando && postsVista.length === 0 && <div className="mk-card" style={{ textAlign: 'center', padding: '2.5rem 1rem' }}><div style={{ fontSize: '2.4rem' }}>🗓️</div><b>No hay publicaciones aquí todavía</b><p className="mk-sub">Crea la primera en la pestaña Publicar.</p></div>}
            <div className="mk-lista">
              {postsVista.map(p => {
                const e = ESTADOS[p.estado]; const m = p.medios[0];
                return (
                  <div className="mk-post" key={p.id}>
                    <div className="mk-thumb" style={m?.tipo === 'imagen' ? { backgroundImage: `url("${m.url}")` } : undefined}>{m?.tipo === 'video' && <video src={m.url} muted />}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="mk-row" style={{ marginBottom: '.3rem' }}>
                        <span className="mk-est" style={{ background: e.bg, color: e.fg }}>{e.t}</span>
                        <span className="mk-sub">{p.estado === 'programado' ? '🗓️ ' + fmtFecha(p.programado_para) : fmtFecha(p.created_at)}</span>
                      </div>
                      <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 84, overflow: 'hidden' }}>{p.texto || <i style={{ color: '#94a3b8' }}>Sin texto</i>}</div>
                      <div className="mk-chips" style={{ margin: '.6rem 0' }}>{p.cuentas.map(id => { const c = nombreCuenta(id); return c ? <span key={id} style={{ display: 'flex', alignItems: 'center', gap: '.3rem', fontSize: '.8rem', color: '#475569' }}><Sigla p={c.plataforma} s={20} />{c.nombre}</span> : null; })}</div>
                      <div className="mk-chips">
                        {(p.estado === 'borrador' || p.estado === 'programado' || p.estado === 'error') && <button className="mk-btn sec" style={{ minHeight: 40, padding: '.4rem .9rem' }} onClick={() => editar(p)}>Editar</button>}
                        {p.estado === 'programado' && <button className="mk-btn sec" style={{ minHeight: 40, padding: '.4rem .9rem' }} onClick={() => cambiarEstado(p, 'cancelado')}>Cancelar</button>}
                        <button className="mk-btn peligro" style={{ minHeight: 40, padding: '.4rem .9rem' }} onClick={() => borrarPost(p)}>Eliminar</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === 'invitar' && <InvitarCatalogo tenant={marcaAct.id} nombre={marcaAct.nombre} />}

        {tab === 'cuentas' && (
          <>
            <div className="mk-card" style={{ marginBottom: '1.2rem' }}>
              <h2 style={{ margin: '0 0 .2rem', fontSize: '1.15rem' }}>Conectar cuentas a {marcaAct.nombre}</h2>
              <p className="mk-sub" style={{ marginBottom: '.9rem' }}>Inicias sesión en la red y das el permiso oficial. No guardamos tu contraseña.</p>
              <div className="mk-chips">
                <button className="mk-btn" style={{ background: '#1877f2' }} disabled={!redes.meta} onClick={() => conectar('meta')}>Conectar Instagram y Facebook</button>
                <button className="mk-btn" style={{ background: '#111827' }} disabled={!redes.tiktok} onClick={() => conectar('tiktok')}>Conectar TikTok</button>
              </div>
              {!redes.meta && !redes.tiktok && <p className="mk-sub" style={{ marginTop: '.7rem' }}>Los botones se activan cuando se configuran las apps de Meta y TikTok en el servidor (guía: <b>docs/REDES_SOCIALES.md</b>).</p>}
              <p className="mk-sub" style={{ marginTop: '.7rem' }}>Con Meta se traen todas las páginas de Facebook y sus cuentas de Instagram Business. Puedes repetir el proceso para sumar otras cuentas.</p>
            </div>
            <form className="mk-card" onSubmit={agregarCuenta} style={{ marginBottom: '1.2rem' }}>
              <h2 style={{ margin: '0 0 .2rem', fontSize: '1.15rem' }}>Registrar una cuenta a mano</h2>
              <p className="mk-sub" style={{ marginBottom: '.9rem' }}>Solo para llevar el control. Una cuenta registrada a mano no publica hasta conectarla.</p>
              <div className="mk-form">
                <div><span className="mk-lbl">Red</span>
                  <select className="mk-sel" value={nc.plataforma} onChange={e => setNc({ ...nc, plataforma: e.target.value as Plataforma })}>
                    {(Object.keys(RED) as Plataforma[]).map(p => <option key={p} value={p}>{RED[p].nombre}</option>)}
                  </select></div>
                <div><span className="mk-lbl">Nombre</span><input className="mk-in" value={nc.nombre} onChange={e => setNc({ ...nc, nombre: e.target.value })} placeholder="Ej: Lovely oficial" /></div>
                <div><span className="mk-lbl">Usuario</span><input className="mk-in" value={nc.usuario} onChange={e => setNc({ ...nc, usuario: e.target.value })} placeholder="@usuario" /></div>
                <button className="mk-btn" type="submit" disabled={!nc.nombre.trim()}>Agregar</button>
              </div>
            </form>
            <div className="mk-acc">
              {cuentas.filter(c => c.tenant_id === marca).map(c => (
                <div className="mk-cu" key={c.id} style={{ opacity: c.activa ? 1 : .55 }}>
                  <Sigla p={c.plataforma} s={44} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <b>{c.nombre}</b>
                    <div className="mk-sub">{RED[c.plataforma].nombre}{c.usuario ? ' · @' + c.usuario : ''}</div>
                    <span className="mk-est" style={{ marginTop: '.3rem', background: c.estado === 'conectada' ? '#dcfce7' : '#fef3c7', color: c.estado === 'conectada' ? '#166534' : '#92400e' }}>{c.estado === 'conectada' ? 'Conectada' : c.estado === 'error' ? 'Con error' : 'Pendiente de conexión'}</span>
                  </div>
                  <div style={{ display: 'grid', gap: '.3rem' }}>
                    <button className="mk-btn sec" style={{ minHeight: 36, padding: '.3rem .7rem', fontSize: '.8rem' }} onClick={() => alternarCuenta(c)}>{c.activa ? 'Pausar' : 'Activar'}</button>
                    <button className="mk-btn peligro" style={{ minHeight: 36, padding: '.3rem .7rem', fontSize: '.8rem' }} onClick={() => quitarCuenta(c)}>Quitar</button>
                  </div>
                </div>
              ))}
            </div>
            {cuentas.filter(c => c.tenant_id === marca).length === 0 && <p className="mk-sub">Aún no hay cuentas para esta marca.</p>}
          </>
        )}
      </div>
      {toast && <div className="mk-toast" role="status">{toast}</div>}
    </div>
  );
}
