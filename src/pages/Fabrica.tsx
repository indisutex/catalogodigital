import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useEscalaPortal } from '../lib/escalaPortal';
import { Link } from 'react-router-dom';
import { LogosMarcas, LOGOS_CSS } from '../components/LogosMarcas';
import {
  TALLAS, SUPERIORES, INFERIORES, CUERPO, type Talla, type Superior, type Inferior,
  maniqui, prendasSobreManiqui, lineasMedida, medidasPrenda, medidasCuerpo,
  piezasDePrenda, acomodar, dibujarHoja, dpiSeguro, svgContornos, cargarImagen, rellenarPlantilla,
  type OpcionesEstampado
} from '../lib/fabrica';

type VisorT = import('../lib/fabrica3d').Visor3D;
const ProduccionFabrica = lazy(() => import('../components/ProduccionFabrica'));
const FichaCosto = lazy(() => import('../components/FichaCosto'));

const COLORES = ['#ffffff', '#fce7f3', '#fde68a', '#bfdbfe', '#bbf7d0', '#e9d5ff', '#fecaca', '#111827'];

function descargar(blob: Blob, nombre: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const aBlob = (c: HTMLCanvasElement) => new Promise<Blob>((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error('No se pudo crear la imagen'))), 'image/png'));

function leerArchivo(f: File): Promise<string> {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(new Error('No se pudo leer el archivo')); r.readAsDataURL(f); });
}

export default function Fabrica() {
  useEscalaPortal(0.9);
  const [tab, setTab] = useState<'probador' | 'calandra' | 'ficha' | 'produccion'>('probador');
  const [sup, setSup] = useState<Superior>('camiseta_corta');
  const [inf, setInf] = useState<Inferior>('short');
  const [talla, setTalla] = useState<Talla>('M');
  const [fondo, setFondo] = useState('#ffffff');
  const [diseno, setDiseno] = useState<string>('');
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [tamano, setTamano] = useState(20);
  const [modo, setModo] = useState<'repetir' | 'ajustar'>('repetir');
  const [rotar, setRotar] = useState(false);
  const [espejoImg, setEspejoImg] = useState(false);
  const [verMedidas, setVerMedidas] = useState(true);
  const [error, setError] = useState('');
  const [vista3d, setVista3d] = useState(true);
  const [tono, setTono] = useState<'clara' | 'media' | 'oscura'>('media');
  const [girar, setGirar] = useState(false);
  const [fallo3d, setFallo3d] = useState('');
  const [conModelo, setConModelo] = useState(false);
  const [aplicarTodo, setAplicarTodo] = useState(false);
  const [ver3d, setVer3d] = useState(0);
  const contRef = useRef<HTMLDivElement>(null);
  const visorRef = useRef<VisorT | null>(null);
  const [foto, setFoto] = useState('');
  const [fx, setFx] = useState(0);
  const [fy, setFy] = useState(0);
  const [fe, setFe] = useState(100);

  // Calandra
  const [ancho, setAncho] = useState(160);
  const [dpi, setDpi] = useState(100);
  const [espejo, setEspejo] = useState(true);
  const [contorno, setContorno] = useState(true);
  const [etiquetas, setEtiquetas] = useState(true);
  const [cant, setCant] = useState<Record<string, number>>({ M: 1 });
  const [trabajando, setTrabajando] = useState(false);
  const prevRef = useRef<HTMLCanvasElement>(null);

  // Plantilla propia
  const [propia, setPropia] = useState<HTMLImageElement | null>(null);
  const [propiaAncho, setPropiaAncho] = useState(100);
  const propiaPrev = useRef<HTMLCanvasElement>(null);

  const subirDiseno = async (f?: File | null) => {
    if (!f) return;
    setError('');
    try {
      if (!f.type.startsWith('image/')) throw new Error('Sube una imagen (PNG, JPG o WEBP)');
      if (f.size > 25 * 1024 * 1024) throw new Error('La imagen pesa más de 25 MB');
      const url = await leerArchivo(f);
      const im = await cargarImagen(url);
      setDiseno(url); setImg(im);
    } catch (e: any) { setError(e.message || 'No se pudo cargar el diseño'); }
  };
  const subirFoto = async (f?: File | null) => {
    if (!f) return;
    setError('');
    try {
      if (!f.type.startsWith('image/')) throw new Error('Sube una foto (JPG, PNG o WEBP)');
      if (f.size > 25 * 1024 * 1024) throw new Error('La foto pesa más de 25 MB');
      setFoto(await leerArchivo(f)); setFx(0); setFy(0); setFe(100);
    } catch (e: any) { setError(e.message || 'No se pudo cargar la foto'); }
  };
  const subirPropia = async (f?: File | null) => {
    if (!f) return;
    setError('');
    try {
      if (!f.type.startsWith('image/')) throw new Error('La plantilla debe ser una imagen (PNG, JPG, WEBP). Si es PDF/AI, expórtala como PNG.');
      const im = await cargarImagen(await leerArchivo(f));
      setPropia(im);
    } catch (e: any) { setError(e.message || 'No se pudo cargar la plantilla'); }
  };

  const opciones: OpcionesEstampado = useMemo(() => ({ imagen: img, tamanoCm: tamano, modo, rotar, espejoImg, fondo }), [img, tamano, modo, rotar, espejoImg, fondo]);

  // ───── Visor 3D ─────
  const usa3d = tab === 'probador' && vista3d && !foto;
  useEffect(() => {
    if (!usa3d || !contRef.current) return;
    let vivo = true;
    setFallo3d('');
    import('../lib/fabrica3d').then(m => {
      if (!vivo || !contRef.current) return;
      try { visorRef.current = new m.Visor3D(contRef.current); visorRef.current.alFallar = msg => { setFallo3d('El visor 3D falló en este equipo (' + msg + '). Usa la vista Ilustrado.'); setVista3d(false); }; } catch (e) { setFallo3d('Tu navegador no pudo abrir el visor 3D.'); setVista3d(false); }
    }).catch(() => { setFallo3d('No se pudo cargar el visor 3D.'); setVista3d(false); });
    return () => { vivo = false; visorRef.current?.dispose(); visorRef.current = null; setConModelo(false); };
  }, [usa3d]);
  useEffect(() => {
    if (!usa3d) return;
    const t = window.setTimeout(() => {
      try { visorRef.current?.configurarModelo(aplicarTodo); visorRef.current?.actualizar({ talla, sup, inf, op: opciones, medidas: verMedidas, tono, girar }); }
      catch (e) { console.error(e); setFallo3d('El visor 3D falló en este equipo (' + (e instanceof Error ? e.message : 'error') + '). Usa la vista Ilustrado.'); setVista3d(false); }
    }, 60);
    return () => window.clearTimeout(t);
  }, [usa3d, talla, sup, inf, opciones, verMedidas, tono, girar, aplicarTodo, ver3d]);

  const subirGLB = async (f?: File | null) => {
    if (!f || !visorRef.current) return;
    setFallo3d('');
    try {
      const ext = (f.name.match(/\.(glb|obj|fbx)$/i)?.[1] || '').toLowerCase();
      if (!ext) throw new Error('Sube un archivo .glb, .obj o .fbx.');
      if (f.size > 80 * 1024 * 1024) throw new Error('El modelo pesa más de 80 MB');
      await visorRef.current.cargarModelo(await f.arrayBuffer(), ext);
      setConModelo(true); setVer3d(n => n + 1);
    } catch (e) { setFallo3d(e instanceof Error ? e.message : 'No se pudo abrir el modelo 3D'); }
  };

  // ───── Probador ─────
  const mn = useMemo(() => maniqui(talla), [talla]);
  const prendas = useMemo(() => prendasSobreManiqui(sup, inf, talla), [sup, inf, talla]);
  const lineas = useMemo(() => lineasMedida(talla), [talla]);
  const medidas = useMemo(() => medidasPrenda(sup, inf, talla), [sup, inf, talla]);
  const cuerpo = medidasCuerpo(talla);
  const rel = img ? img.naturalHeight / img.naturalWidth : 1;
  const pw = rotar ? tamano * rel : tamano;
  const ph = rotar ? tamano : tamano * rel;

  // ───── Calandra ─────
  const items = useMemo(() => {
    const out: { pieza: ReturnType<typeof piezasDePrenda>[number]['pieza']; cantidad: number }[] = [];
    for (const t of TALLAS) {
      const n = cant[t] || 0;
      if (n > 0) for (const p of piezasDePrenda(sup, inf, t)) out.push({ pieza: p.pieza, cantidad: p.cantidad * n });
    }
    return out;
  }, [cant, sup, inf]);
  const hoja = useMemo(() => acomodar(items, ancho), [items, ancho]);
  const dpiReal = dpiSeguro(hoja.ancho, hoja.alto, dpi);

  useEffect(() => {
    if (tab !== 'calandra' || !prevRef.current || hoja.piezas === 0) return;
    const peso = dibujarHoja(hoja, opciones, Math.min(dpiReal, 40), { espejo, contorno, etiquetas, fondoHoja: '#ffffff' });
    const c = prevRef.current;
    c.width = peso.width; c.height = peso.height;
    c.getContext('2d')?.drawImage(peso, 0, 0);
  }, [tab, hoja, opciones, espejo, contorno, etiquetas, dpiReal]);

  useEffect(() => {
    if (tab !== 'calandra' || !propia || !propiaPrev.current) return;
    const c = rellenarPlantilla(propia, opciones, propiaAncho, false);
    const p = propiaPrev.current;
    const k = Math.min(1, 900 / c.width);
    p.width = Math.round(c.width * k); p.height = Math.round(c.height * k);
    p.getContext('2d')?.drawImage(c, 0, 0, p.width, p.height);
  }, [tab, propia, propiaAncho, opciones]);

  const bajarPng = async () => {
    setTrabajando(true); setError('');
    try {
      await new Promise(r => setTimeout(r, 30));
      const c = dibujarHoja(hoja, opciones, dpiReal, { espejo, contorno, etiquetas, fondoHoja: '#ffffff' });
      descargar(await aBlob(c), `calandra_${talla}_${Math.round(hoja.ancho)}x${Math.round(hoja.alto)}cm_${dpiReal}dpi.png`);
    } catch (e: any) { setError(e.message || 'No se pudo crear el archivo'); }
    setTrabajando(false);
  };
  const bajarSvg = () => descargar(new Blob([svgContornos(hoja)], { type: 'image/svg+xml' }), 'contornos_corte.svg');
  const bajarPropia = async () => {
    if (!propia) return;
    setTrabajando(true); setError('');
    try {
      await new Promise(r => setTimeout(r, 30));
      descargar(await aBlob(rellenarPlantilla(propia, opciones, propiaAncho, espejo)), `plantilla_calandra${espejo ? '_espejo' : ''}.png`);
    } catch (e: any) { setError(e.message || 'No se pudo crear el archivo'); }
    setTrabajando(false);
  };

  const idPat = 'estampado';
  const relleno = (id: string) => `url(#${id})`;

  return (
    <div className="fb-root">
      <style>{LOGOS_CSS}{CSS}</style>
      <header className="fb-top">
        <Link to="/accesos" className="fb-back">← Accesos</Link>
        <div className="fb-brand"><LogosMarcas tamano={34} /></div>
      </header>
      <main className="fb-main">
        <div className="fb-hero">
          <span className="fb-kicker">Fábrica</span>
          <h1>Prueba tu diseño y prepáralo para la calandra</h1>
          <p>Sube el estampado, míralo puesto sobre la prenda, revisa las medidas y descarga la plantilla lista para imprimir.</p>
        </div>

        <div className="fb-tabs">
          <button className={tab === 'probador' ? 'on' : ''} onClick={() => setTab('probador')}>Probador</button>
          <button className={tab === 'calandra' ? 'on' : ''} onClick={() => setTab('calandra')}>Plantilla para calandra</button>
          <button className={tab === 'ficha' ? 'on' : ''} onClick={() => setTab('ficha')}>Ficha y costo</button>
          <button className={tab === 'produccion' ? 'on' : ''} onClick={() => setTab('produccion')}>Producción</button>
        </div>

        {error && <div className="fb-error" role="alert">{error}</div>}

        {tab === 'produccion' ? <Suspense fallback={<p className="fb-nota">Cargando…</p>}><ProduccionFabrica /></Suspense> : tab === 'ficha' ? <Suspense fallback={<p className="fb-nota">Cargando…</p>}><FichaCosto /></Suspense> : (
        <section className="fb-grid">
          <aside className="fb-card fb-panel">
            <h3>1 · Diseño</h3>
            <label className="fb-subir">
              <input type="file" accept="image/*" onChange={e => { subirDiseno(e.target.files?.[0]); e.target.value = ''; }} />
              {diseno ? <img src={diseno} alt="Diseño" /> : <span>Subir diseño o estampado</span>}
            </label>
            {diseno && <button className="fb-link" onClick={() => { setDiseno(''); setImg(null); }}>Quitar diseño</button>}

            <h3>2 · Modelo</h3>
            <label className="fb-btn sec fb-file">
              <input type="file" accept="image/*" onChange={e => { subirFoto(e.target.files?.[0]); e.target.value = ''; }} />
              {foto ? 'Cambiar foto de modelo' : 'Usar foto de mi modelo'}
            </label>
            {foto && (
              <>
                <label>Mover ← →<input type="range" min={-40} max={40} value={fx} onChange={e => setFx(Number(e.target.value))} /></label>
                <label>Mover ↑ ↓<input type="range" min={-40} max={40} value={fy} onChange={e => setFy(Number(e.target.value))} /></label>
                <label>Tamaño de la prenda: <b>{fe}%</b><input type="range" min={50} max={160} value={fe} onChange={e => setFe(Number(e.target.value))} /></label>
                <button className="fb-link" onClick={() => setFoto('')}>Volver al maniquí</button>
              </>
            )}

            <h3>3 · Prenda</h3>
            <label>Parte de arriba
              <select value={sup} onChange={e => setSup(e.target.value as Superior)}>
                {SUPERIORES.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
            </label>
            <label>Parte de abajo
              <select value={inf} onChange={e => setInf(e.target.value as Inferior)}>
                {INFERIORES.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
            </label>
            <div className="fb-tallas" role="group" aria-label="Talla">
              {TALLAS.map(t => <button key={t} className={talla === t ? 'on' : ''} onClick={() => setTalla(t)}>{t}</button>)}
            </div>

            <h3>4 · Estampado</h3>
            <div className="fb-seg">
              <button className={modo === 'repetir' ? 'on' : ''} onClick={() => setModo('repetir')}>Repetir</button>
              <button className={modo === 'ajustar' ? 'on' : ''} onClick={() => setModo('ajustar')}>Ajustar a la pieza</button>
            </div>
            {modo === 'repetir' && (
              <label>Tamaño del dibujo: <b>{tamano} cm</b>
                <input type="range" min={3} max={80} value={tamano} onChange={e => setTamano(Number(e.target.value))} />
              </label>
            )}
            <div className="fb-checks">
              <label><input type="checkbox" checked={rotar} onChange={e => setRotar(e.target.checked)} /> Girar 90°</label>
              <label><input type="checkbox" checked={espejoImg} onChange={e => setEspejoImg(e.target.checked)} /> Voltear dibujo</label>
            </div>
            <div className="fb-colores" aria-label="Color de tela">
              {COLORES.map(c => <button key={c} style={{ background: c }} className={fondo === c ? 'on' : ''} onClick={() => setFondo(c)} aria-label={`Color ${c}`} />)}
            </div>
          </aside>

          {tab === 'probador' ? (
            <>
              <div className="fb-card fb-escena">
                {!foto && (
                  <div className="fb-vistas">
                    <div className="fb-seg" style={{ margin: 0 }}>
                      <button className={vista3d ? 'on' : ''} onClick={() => setVista3d(true)}>3D</button>
                      <button className={!vista3d ? 'on' : ''} onClick={() => setVista3d(false)}>Ilustrado</button>
                    </div>
                    {usa3d && (
                      <>
                        <div className="fb-tonos" aria-label="Tono de piel">
                          {(['clara', 'media', 'oscura'] as const).map(t => <button key={t} className={tono === t ? 'on' : ''} onClick={() => setTono(t)} style={{ background: t === 'clara' ? '#f0c8aa' : t === 'media' ? '#d9a47f' : '#8a5a3c' }} aria-label={`Piel ${t}`} />)}
                        </div>
                        <label className="fb-sw"><input type="checkbox" checked={girar} onChange={e => setGirar(e.target.checked)} /> Girar solo</label>
                        <button className="fb-link" onClick={() => visorRef.current?.vistaFrontal()}>Vista de frente</button>
                        <label className="fb-link" style={{ cursor: 'pointer' }}>
                          <input type="file" accept=".glb,.obj,.fbx" style={{ display: 'none' }} onChange={e => { subirGLB(e.target.files?.[0]); e.target.value = ''; }} />
                          {conModelo ? 'Cambiar modelo 3D' : 'Cargar modelo 3D (.glb .obj .fbx)'}
                        </label>
                        {conModelo && (
                          <>
                            <label className="fb-link"><input type="checkbox" checked={aplicarTodo} onChange={e => setAplicarTodo(e.target.checked)} /> Estampar todo</label>
                            <button className="fb-link" onClick={() => { visorRef.current?.quitarModelo(); setConModelo(false); setVer3d(n => n + 1); }}>Quitar modelo</button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                )}
                {fallo3d && <div className="fb-error">{fallo3d}</div>}
                {usa3d ? <div ref={contRef} className="fb-3d" /> : <svg viewBox="-44 -4 88 176" role="img" aria-label="Maniquí con la prenda">
                  <defs>
                    <pattern id={idPat} patternUnits={modo === 'repetir' ? 'userSpaceOnUse' : 'objectBoundingBox'} patternContentUnits={modo === 'repetir' ? 'userSpaceOnUse' : 'objectBoundingBox'} width={modo === 'repetir' ? pw : 1} height={modo === 'repetir' ? ph : 1} x={0} y={0}>
                      <rect width={modo === 'repetir' ? pw : 1} height={modo === 'repetir' ? ph : 1} fill={fondo} />
                      {diseno && (
                        <g transform={modo === 'repetir' ? '' : undefined}>
                          <image href={diseno} width={modo === 'repetir' ? pw : 1} height={modo === 'repetir' ? ph : 1} preserveAspectRatio={modo === 'repetir' ? 'none' : 'xMidYMid slice'}
                            transform={`${espejoImg ? `translate(${modo === 'repetir' ? pw : 1} 0) scale(-1 1)` : ''}`} />
                        </g>
                      )}
                    </pattern>
                    <linearGradient id="sombra" x1="0" x2="1">
                      <stop offset="0" stopColor="#000" stopOpacity=".22" />
                      <stop offset=".25" stopColor="#000" stopOpacity="0" />
                      <stop offset=".7" stopColor="#fff" stopOpacity=".08" />
                      <stop offset="1" stopColor="#000" stopOpacity=".24" />
                    </linearGradient>
                    <linearGradient id="piel" x1="0" x2="1"><stop offset="0" stopColor="#e9b99a" /><stop offset=".5" stopColor="#f3cdb2" /><stop offset="1" stopColor="#e2ac8a" /></linearGradient>
                    <radialGradient id="suelo"><stop offset="0" stopColor="#000" stopOpacity=".16" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
                  </defs>
                  {foto ? <image href={foto} x="-44" y="-4" width="88" height="176" preserveAspectRatio="xMidYMid meet" /> : <ellipse cx="0" cy="168" rx="26" ry="3" fill="url(#suelo)" />}
                  {!foto && <g>
                  <path d={mn.cabello} fill="#3b2418" />
                  <path d={mn.brazoD} fill="url(#piel)" /><path d={mn.brazoI} fill="url(#piel)" />
                  <path d={mn.piernaD} fill="url(#piel)" /><path d={mn.piernaI} fill="url(#piel)" />
                  <path d={mn.torso} fill="url(#piel)" />
                  <path d={mn.cuello} fill="url(#piel)" />
                  <ellipse cx="0" cy="13" rx="9.2" ry="11.6" fill="url(#piel)" />
                  <path d={mn.cabelloFrente} fill="#3b2418" />
                  <circle cx="-3.4" cy="12" r=".9" fill="#3b2418" /><circle cx="3.4" cy="12" r=".9" fill="#3b2418" />
                  <path d="M-2.6,18.4Q0,20.2 2.6,18.4" stroke="#b4574a" strokeWidth=".8" fill="none" strokeLinecap="round" />
                  </g>}
                  <g transform={foto ? `translate(${fx} ${fy + 84 * (1 - fe / 100)}) scale(${fe / 100})` : undefined}>
                  {prendas.map(p => (
                    <g key={p.id} style={foto ? { mixBlendMode: 'multiply' } : undefined} opacity={foto ? 0.92 : 1}>
                      <path d={p.d} fill={relleno(idPat)} />
                      <path d={p.d} fill="url(#sombra)" />
                      <path d={p.d} fill="none" stroke="rgba(15,23,42,.35)" strokeWidth=".35" strokeLinejoin="round" />
                    </g>
                  ))}
                  {verMedidas && lineas.map(l => (
                    <g key={l.etiqueta} className="fb-linea">
                      <line x1={-l.x - 3} x2={l.x + 3} y1={l.y} y2={l.y} stroke="#db2777" strokeWidth=".35" strokeDasharray="1.2 .9" />
                      <text x={l.x + 4} y={l.y + 1} fontSize="3.2" fill="#be185d">{l.etiqueta}</text>
                    </g>
                  ))}
                  </g>
                  {verMedidas && !foto && (
                    <g>
                      <line x1="-40" x2="-40" y1="0" y2="168" stroke="#4f46e5" strokeWidth=".3" />
                      <line x1="-41.2" x2="-38.8" y1="0" y2="0" stroke="#4f46e5" strokeWidth=".3" />
                      <line x1="-41.2" x2="-38.8" y1="168" y2="168" stroke="#4f46e5" strokeWidth=".3" />
                      <text x="-38" y="84" fontSize="3.2" fill="#4338ca" transform="rotate(-90 -38 84)" textAnchor="middle">{CUERPO[talla].altura} cm</text>
                    </g>
                  )}
                </svg>}
                {usa3d && <p className="fb-nota" style={{ margin: '8px 0 0', textAlign: 'center' }}>Arrastra para girar · rueda o pellizca para acercar · dos dedos para mover</p>}
                <div className="fb-escena-pie">
                  <label className="fb-sw"><input type="checkbox" checked={verMedidas} onChange={e => setVerMedidas(e.target.checked)} /> Mostrar medidas</label>
                  <span>Maniquí talla <b>{talla}</b> · ilustración de referencia</span>
                </div>
              </div>

              <aside className="fb-card fb-medidas">
                <h3>Medidas — talla {talla}</h3>
                <table>
                  <tbody>
                    <tr><th colSpan={2}>Cuerpo</th></tr>
                    <tr><td>Busto</td><td>{cuerpo.busto} cm</td></tr>
                    <tr><td>Cintura</td><td>{cuerpo.cintura} cm</td></tr>
                    <tr><td>Cadera</td><td>{cuerpo.cadera} cm</td></tr>
                    <tr><td>Estatura</td><td>{cuerpo.altura} cm</td></tr>
                    {medidas.length > 0 && <tr><th colSpan={2}>Prenda (plano)</th></tr>}
                    {medidas.map(m => <tr key={m.etiqueta}><td>{m.etiqueta}</td><td>{m.valor}</td></tr>)}
                  </tbody>
                </table>
                <p className="fb-nota">Medidas base de referencia. Ajusta según tu patrón real.</p>
              </aside>
            </>
          ) : (
            <div className="fb-card fb-calandra">
              <h3>Plantilla generada a escala real</h3>
              <div className="fb-fila">
                <label>Ancho del papel (cm)
                  <input type="number" min={30} max={320} value={ancho} onChange={e => setAncho(Math.max(30, Math.min(320, Number(e.target.value) || 160)))} />
                </label>
                <label>Resolución (DPI)
                  <select value={dpi} onChange={e => setDpi(Number(e.target.value))}>
                    {[50, 72, 100, 150, 200, 300].map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </label>
              </div>
              <div className="fb-cants">
                {TALLAS.map(t => (
                  <label key={t}>{t}
                    <input type="number" min={0} max={99} value={cant[t] || 0} onChange={e => setCant({ ...cant, [t]: Math.max(0, Math.min(99, Number(e.target.value) || 0)) })} />
                  </label>
                ))}
              </div>
              <div className="fb-checks">
                <label><input type="checkbox" checked={espejo} onChange={e => setEspejo(e.target.checked)} /> Espejo (para sublimación)</label>
                <label><input type="checkbox" checked={contorno} onChange={e => setContorno(e.target.checked)} /> Línea de corte</label>
                <label><input type="checkbox" checked={etiquetas} onChange={e => setEtiquetas(e.target.checked)} /> Etiquetas de talla</label>
              </div>
              {hoja.piezas === 0 ? <p className="fb-nota">Elige la cantidad de cada talla (y una prenda) para generar la hoja.</p> : (
                <>
                  <div className="fb-hoja"><canvas ref={prevRef} aria-label="Vista previa de la hoja" /></div>
                  <p className="fb-nota">{hoja.piezas} piezas · hoja de {hoja.ancho} × {hoja.alto.toFixed(0)} cm · {dpiReal} DPI{dpiReal !== dpi ? ' (reducido por tamaño)' : ''}</p>
                  <div className="fb-acciones">
                    <button className="fb-btn" disabled={trabajando} onClick={bajarPng}>{trabajando ? 'Creando…' : 'Descargar PNG para calandra'}</button>
                    <button className="fb-btn sec" onClick={bajarSvg}>Descargar contornos de corte (SVG)</button>
                  </div>
                </>
              )}

              <h3 style={{ marginTop: 26 }}>¿Tienes tu propia plantilla?</h3>
              <p className="fb-nota">Sube tu patrón como imagen (siluetas sobre fondo blanco o transparente). El diseño se aplicará dentro de las formas.</p>
              <div className="fb-fila">
                <label className="fb-btn sec fb-file">
                  <input type="file" accept="image/*" onChange={e => { subirPropia(e.target.files?.[0]); e.target.value = ''; }} />
                  Subir plantilla
                </label>
                <label>Ancho real de la imagen (cm)
                  <input type="number" min={10} max={400} value={propiaAncho} onChange={e => setPropiaAncho(Math.max(10, Number(e.target.value) || 100))} />
                </label>
              </div>
              {propia && (
                <>
                  <div className="fb-hoja"><canvas ref={propiaPrev} aria-label="Plantilla propia con el diseño" /></div>
                  <div className="fb-acciones">
                    <button className="fb-btn" disabled={trabajando} onClick={bajarPropia}>{trabajando ? 'Creando…' : 'Descargar plantilla con diseño'}</button>
                  </div>
                </>
              )}
            </div>
          )}
        </section>
        )}
      </main>
    </div>
  );
}

const CSS = `
.fb-root{min-height:100vh;background:radial-gradient(900px 480px at 0% -10%,#fbcfe8aa,transparent),radial-gradient(900px 480px at 100% 0,#c7d2feaa,transparent),#f8fafc;color:#0f172a;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
.fb-root *{box-sizing:border-box}
.fb-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 18px;background:rgba(255,255,255,.82);backdrop-filter:blur(10px);border-bottom:1px solid #e8edf5}
.fb-back{color:#475569;text-decoration:none;font-weight:500;font-size:.9rem}
.fb-main{max-width:1180px;margin:0 auto;padding:22px 16px 60px}
.fb-hero{margin-bottom:16px}
.fb-kicker{display:inline-block;background:#fce7f3;color:#db2777;font-weight:600;font-size:.7rem;padding:4px 11px;border-radius:99px;letter-spacing:.04em;text-transform:uppercase}
.fb-root h3{color:#334155!important;font-family:inherit}
.fb-root h1{font-size:clamp(1.4rem,3.6vw,1.9rem);font-weight:600;margin:10px 0 6px;color:#0f172a!important}
.fb-hero p{margin:0;color:#64748b;font-weight:400;font-size:.95rem;max-width:620px}
.fb-tabs{display:flex;gap:6px;margin:16px 0;flex-wrap:wrap}
.fb-tabs button,.fb-tallas button,.fb-seg button{border:1px solid #e2e8f0;background:#fff;color:#334155;padding:8px 14px;border-radius:99px;font-weight:500;cursor:pointer;font-size:.85rem}
.fb-tabs button.on,.fb-tallas button.on,.fb-seg button.on{background:#0f172a;color:#fff;border-color:#0f172a}
.fb-error{background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;border-radius:14px;padding:10px 14px;margin-bottom:12px;font-size:.88rem}
.fb-grid{display:grid;grid-template-columns:320px 1fr 280px;gap:16px;align-items:start}
.fb-card{background:#fff;border:1px solid #e8edf5;border-radius:22px;box-shadow:0 8px 30px rgba(15,23,42,.05);padding:18px}
.fb-panel h3,.fb-medidas h3,.fb-calandra h3{font-size:.8rem;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em;margin:16px 0 8px}
.fb-panel h3:first-child{margin-top:0}
.fb-panel label,.fb-calandra label{display:block;font-size:.82rem;color:#475569;margin:8px 0;font-weight:500}
.fb-panel select,.fb-calandra select,.fb-calandra input[type=number]{display:block;width:100%;margin-top:4px;padding:9px 10px;border:1px solid #e2e8f0;border-radius:12px;background:#fff;font-size:.9rem;color:#0f172a}
.fb-panel input[type=range]{width:100%;margin-top:6px}
.fb-subir{display:flex!important;align-items:center;justify-content:center;min-height:110px;border:2px dashed #cbd5e1;border-radius:16px;cursor:pointer;color:#64748b;text-align:center;overflow:hidden;background:#f8fafc}
.fb-subir input{display:none}
.fb-subir img{max-width:100%;max-height:150px;object-fit:contain}
.fb-link{background:none;border:0;color:#db2777;font-size:.8rem;cursor:pointer;padding:4px 0}
.fb-tallas,.fb-seg{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.fb-checks{display:flex;flex-wrap:wrap;gap:4px 14px;margin:6px 0}
.fb-checks label{display:flex!important;align-items:center;gap:6px;margin:4px 0!important}
.fb-colores{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.fb-colores button{width:26px;height:26px;border-radius:50%;border:2px solid #e2e8f0;cursor:pointer}
.fb-colores button.on{border-color:#db2777;box-shadow:0 0 0 2px #fce7f3}
.fb-escena svg{width:100%;max-height:78vh;display:block;margin:0 auto;background:linear-gradient(#fdf2f8,#f1f5f9);border-radius:16px}
.fb-escena-pie{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;font-size:.8rem;color:#64748b;flex-wrap:wrap}
.fb-sw{display:flex;align-items:center;gap:6px}
.fb-medidas table{width:100%;border-collapse:collapse;font-size:.88rem}
.fb-medidas th{text-align:left;font-size:.72rem;text-transform:uppercase;letter-spacing:.05em;color:#db2777;font-weight:600;padding:12px 0 4px}
.fb-medidas td{padding:6px 0;border-bottom:1px solid #f1f5f9;color:#334155}
.fb-medidas td:last-child{text-align:right;font-weight:600;color:#0f172a}
.fb-nota{color:#64748b;font-size:.8rem;margin:10px 0}
.fb-calandra{grid-column:2 / span 2}
.fb-fila{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end}
.fb-fila>label{flex:1;min-width:150px}
.fb-cants{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:8px 0}
.fb-hoja{overflow:auto;border:1px solid #e8edf5;border-radius:14px;background:repeating-conic-gradient(#f1f5f9 0 25%,#fff 0 50%) 0 0/16px 16px;max-height:60vh;margin-top:10px}
.fb-hoja canvas{display:block;max-width:100%;height:auto}
.fb-acciones{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.fb-btn{border:0;background:#0f172a;color:#fff;border-radius:99px;padding:11px 20px;font-weight:500;cursor:pointer;font-size:.88rem}
.fb-btn.sec{background:#fff;color:#0f172a;border:1px solid #cbd5e1}
.fb-btn:disabled{opacity:.6;cursor:wait}
.fb-file{display:inline-block!important;text-align:center;margin:0!important;flex:0 0 auto!important;min-width:0!important;cursor:pointer}
.fb-file input{display:none}
.fb-3d{width:100%;height:min(78vh,720px);min-height:420px;border-radius:16px;background:radial-gradient(520px 360px at 50% 30%,#fff,#fdf2f8 60%,#eef2ff);overflow:hidden;cursor:grab}
.fb-3d:active{cursor:grabbing}
.fb-vistas{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:10px}
.fb-tonos{display:flex;gap:6px}
.fb-tonos button{width:22px;height:22px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #cbd5e1;cursor:pointer}
.fb-tonos button.on{box-shadow:0 0 0 2px #db2777}
@media(max-width:980px){.fb-grid{grid-template-columns:1fr}.fb-calandra{grid-column:auto}.fb-escena svg{max-height:70vh}}
`;
