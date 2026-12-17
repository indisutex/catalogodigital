import { useEffect, useMemo, useRef, useState } from 'react';
import { analizarImagen, detectarContorno, aMolde, cargarArchivo } from '../lib/digiflash';
import type { Analisis, Contorno, MoldeDigital } from '../lib/digiflash';
import { supabase } from '../lib/supabase';
import { TALLAS, SUPERIORES, INFERIORES, medidasPrenda, piezasDePrenda, acomodar, acomodarCompacto } from '../lib/fabrica';
import type { Talla, Superior, Inferior, Pieza } from '../lib/fabrica';

const CLAVE = 'fabrica_costos_v1';
const CLAVE_MOLDES = 'fabrica_moldes_v1';
interface Params {
  anchoRollo: number; telaMetro: number; papelMetro: number; calandraMetro: number;
  corte: number; confeccion: number; insumos: number; otrosPct: number; margenDetal: number; margenMayor: number; merma: number;
}
const VACIO: Params = { anchoRollo: 150, telaMetro: 0, papelMetro: 0, calandraMetro: 0, corte: 0, confeccion: 0, insumos: 0, otrosPct: 5, margenDetal: 100, margenMayor: 60, merma: 3 };

interface Prod { id: string; nombre: string; referencia?: string; costo?: number | null; precio_detal?: number | null; precio?: number | null; precio_por_mayor?: number | null; tenant_id?: string }
const cop = (n: number) => '$' + Math.round(n).toLocaleString('es-CO');
const num = (v: string) => { const n = Number(v.replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };

function cargar(): Params {
  try { const s = localStorage.getItem(CLAVE); if (s) return { ...VACIO, ...JSON.parse(s) }; } catch { /* sin guardado */ }
  return VACIO;
}

export default function FichaCosto() {
  const [sup, setSup] = useState<Superior>('camiseta_corta');
  const [inf, setInf] = useState<Inferior>('short');
  const [lote, setLote] = useState<Record<Talla, number>>({ XS: 0, S: 10, M: 20, L: 10, XL: 0, XXL: 0 });
  const [p, setP] = useState<Params>(cargar);
  const [nombre, setNombre] = useState('');
  const [talla, setTalla] = useState<Talla>('M');
  const [prods, setProds] = useState<Prod[]>([]);
  const [prodId, setProdId] = useState('');
  const [aviso, setAviso] = useState('');

  // ── Moldes propios (foto) ──
  const [moldes, setMoldes] = useState<MoldeDigital[]>(() => { try { return JSON.parse(localStorage.getItem(CLAVE_MOLDES) || '[]'); } catch { return []; } });
  useEffect(() => { try { localStorage.setItem(CLAVE_MOLDES, JSON.stringify(moldes)); } catch { /* ignorar */ } }, [moldes]);
  const [an, setAn] = useState<Analisis | null>(null);
  const [umbral, setUmbral] = useState(128);
  const [invertir, setInvertir] = useState(false);
  const [anchoCm, setAnchoCm] = useState('');
  const [nomMolde, setNomMolde] = useState('');
  const [cantMolde, setCantMolde] = useState('1');
  const [errMolde, setErrMolde] = useState('');
  const vista = useRef<HTMLCanvasElement>(null);
  const contorno: Contorno | null = useMemo(() => (an ? detectarContorno(an, umbral, invertir) : null), [an, umbral, invertir]);

  const subirFoto = async (f?: File | null) => {
    if (!f) return;
    setErrMolde('');
    try {
      const a = analizarImagen(await cargarArchivo(f));
      setAn(a); setUmbral(a.otsu); setInvertir(false);
    } catch (e) { setErrMolde(e instanceof Error ? e.message : 'No se pudo leer la foto'); }
  };
  useEffect(() => {
    const cv = vista.current; if (!cv || !an) return;
    cv.width = an.ancho; cv.height = an.alto;
    const ctx = cv.getContext('2d')!;
    ctx.drawImage(an.canvas, 0, 0);
    if (contorno) {
      ctx.beginPath();
      contorno.puntos.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
      ctx.closePath();
      ctx.fillStyle = 'rgba(236,72,153,0.22)'; ctx.fill();
      ctx.lineWidth = Math.max(2, an.ancho / 300); ctx.strokeStyle = '#be185d'; ctx.stroke();
    }
  }, [an, contorno]);
  const agregarMolde = () => {
    if (!contorno) { setErrMolde('No se detectó el molde. Prueba cambiar el umbral o "Invertir".'); return; }
    const cm = Number(anchoCm.replace(',', '.'));
    if (!(cm > 3 && cm < 300)) { setErrMolde('Escribe cuántos centímetros de ancho mide el molde en la foto (entre 3 y 300).'); return; }
    setMoldes(l => [...l, aMolde(contorno, cm, nomMolde.trim(), Number(cantMolde) || 1)]);
    setAn(null); setNomMolde(''); setAnchoCm(''); setErrMolde('');
  };

  useEffect(() => {
    supabase.from('productos').select('id,nombre,referencia,costo,precio_detal,precio,precio_por_mayor,tenant_id').order('nombre').limit(2000)
      .then(({ data }) => setProds((data as Prod[]) || []), () => { /* sin conexión */ });
  }, []);
  const prod = prods.find(x => x.id === prodId);

  useEffect(() => { try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch { /* ignorar */ } }, [p]);
  const set = (k: keyof Params) => (e: React.ChangeEvent<HTMLInputElement>) => setP(o => ({ ...o, [k]: num(e.target.value) }));

  const calc = useMemo(() => {
    const items: { pieza: Pieza; cantidad: number }[] = [];
    let prendas = 0;
    for (const t of TALLAS) {
      const q = lote[t] || 0;
      if (!q) continue;
      prendas += q;
      for (const it of piezasDePrenda(sup, inf, t)) items.push({ pieza: it.pieza, cantidad: it.cantidad * q });
    }
    for (const m of moldes) items.push({ pieza: { id: m.id, nombre: m.nombre, d: m.d, w: m.w, h: m.h, talla: 'M' }, cantidad: m.cantidad * (prendas || 0) });
    if (!prendas || !items.length) return null;
    const ancho = Math.max(p.anchoRollo, 40);
    const filas = acomodar(items, ancho);
    const compacta = acomodarCompacto(items, ancho);
    const hoja = compacta.alto < filas.alto ? compacta : { ...filas, colocadas: filas.colocadas.map(c => ({ ...c, rot: false })) };
    const ahorro = Math.max(0, (1 - hoja.alto / filas.alto) * 100);
    const areaPiezas = hoja.colocadas.reduce((s, c) => s + c.pieza.w * c.pieza.h * 0.78, 0); // 0.78: la pieza real ocupa ~78% de su caja
    const metros = (hoja.alto / 100) * (1 + p.merma / 100);
    const aprov = Math.min(100, (areaPiezas / (hoja.ancho * hoja.alto)) * 100);
    const metrosPrenda = metros / prendas;
    const tela = metrosPrenda * p.telaMetro;
    const papel = metrosPrenda * p.papelMetro;
    const calandra = metrosPrenda * p.calandraMetro;
    const mano = p.corte + p.confeccion;
    const base = tela + papel + calandra + mano + p.insumos;
    const otros = base * (p.otrosPct / 100);
    const costo = base + otros;
    const precio = (m: number) => costo * (1 + m / 100);
    return { hoja, ahorro, prendas, metros, metrosPrenda, aprov, tela, papel, calandra, mano, otros, costo, detal: precio(p.margenDetal), mayor: precio(p.margenMayor) };
  }, [lote, sup, inf, p, moldes]);

  const guardarCosto = async () => {
    if (!prod || !calc) return;
    if (!window.confirm(`Guardar ${cop(calc.costo)} como costo de "${prod.nombre}"?`)) return;
    const { error } = await supabase.from('productos').update({ costo: Math.round(calc.costo) }).eq('id', prod.id);
    if (error) { setAviso('No se pudo guardar: ' + error.message); return; }
    setProds(l => l.map(x => x.id === prod.id ? { ...x, costo: Math.round(calc.costo) } : x));
    setAviso('Costo guardado en el producto.');
  };
  const margen = (precio: number | null | undefined, costo: number) => (precio && precio > 0 && costo > 0 ? ((precio - costo) / precio) * 100 : null);
  const conCosto = useMemo(() => prods
    .filter(x => (x.costo || 0) > 0)
    .map(x => ({ x, mD: margen(x.precio_detal || x.precio, x.costo || 0), mM: margen(x.precio_por_mayor, x.costo || 0) }))
    .sort((a, b) => (a.mD ?? 999) - (b.mD ?? 999)).slice(0, 12), [prods]);

  const medidas = useMemo(() => medidasPrenda(sup, inf, talla), [sup, inf, talla]);
  const nSup = SUPERIORES.find(s => s.id === sup)?.nombre || '';
  const nInf = INFERIORES.find(s => s.id === inf)?.nombre || '';

  const campo = (k: keyof Params, etiqueta: string, sufijo = '') => (
    <label className="fc-campo"><span>{etiqueta}</span>
      <div><input inputMode="decimal" value={p[k] || ''} placeholder="0" onChange={set(k)} />{sufijo && <em>{sufijo}</em>}</div>
    </label>
  );

  return (
    <section className="fc">
      <style>{CSS}</style>
      <div className="fc-col">
        <div className="fb-card fc-bloque">
          <h3>1 · Prenda y lote</h3>
          <label className="fc-campo"><span>Nombre / referencia</span><div><input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Ej. Pijama navideña BP" /></div></label>
          <label className="fc-campo"><span>Parte de arriba</span><div><select value={sup} onChange={e => setSup(e.target.value as Superior)}>{SUPERIORES.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></div></label>
          <label className="fc-campo"><span>Parte de abajo</span><div><select value={inf} onChange={e => setInf(e.target.value as Inferior)}>{INFERIORES.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></div></label>
          <label className="fc-campo"><span>Producto del catálogo (para guardar y comparar)</span><div><select value={prodId} onChange={e => { setProdId(e.target.value); setAviso(''); const q = prods.find(x => x.id === e.target.value); if (q && !nombre) setNombre(q.nombre); }}>
            <option value="">— Sin producto —</option>
            {prods.map(x => <option key={x.id} value={x.id}>{x.referencia ? `${x.referencia} · ` : ''}{x.nombre}</option>)}
          </select></div></label>
          <span className="fc-sub">Unidades por talla (tizada mixta)</span>
          <div className="fc-tallas">
            {TALLAS.map(t => (
              <label key={t}><b>{t}</b><input inputMode="numeric" value={lote[t] || ''} placeholder="0" onChange={e => setLote(o => ({ ...o, [t]: Math.floor(num(e.target.value)) }))} /></label>
            ))}
          </div>
        </div>
        <div className="fb-card fc-bloque">
          <h3>2 · Moldes propios (foto)</h3>
          <p className="fb-nota" style={{ marginTop: 0 }}>Pon el molde de papel sobre un fondo liso de otro color, tómale una foto de frente y súbela. Se detecta el contorno y se pasa a centímetros.</p>
          <label className="fb-link" style={{ cursor: 'pointer' }}>
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { subirFoto(e.target.files?.[0]); e.target.value = ''; }} />
            Subir foto de un molde
          </label>
          {an && (
            <div style={{ marginTop: 10 }}>
              <canvas ref={vista} className="fc-foto" />
              <label className="fc-campo"><span>Umbral de detección</span><div><input type="range" min={5} max={250} value={umbral} onChange={e => setUmbral(Number(e.target.value))} /></div></label>
              <label className="fb-link"><input type="checkbox" checked={invertir} onChange={e => setInvertir(e.target.checked)} /> Invertir (el molde es lo claro)</label>
              <label className="fc-campo"><span>Ancho real del molde en la foto</span><div><input inputMode="decimal" value={anchoCm} placeholder="Ej. 52" onChange={e => setAnchoCm(e.target.value)} /><em>cm</em></div></label>
              <label className="fc-campo"><span>Nombre de la pieza</span><div><input value={nomMolde} placeholder="Ej. Espalda" onChange={e => setNomMolde(e.target.value)} /></div></label>
              <label className="fc-campo"><span>Cantidad por prenda</span><div><input inputMode="numeric" value={cantMolde} onChange={e => setCantMolde(e.target.value)} /></div></label>
              <button className="fb-link" onClick={agregarMolde}>Agregar molde al lote</button>
            </div>
          )}
          {errMolde && <p className="fb-nota" style={{ color: '#be123c' }}>{errMolde}</p>}
          {moldes.length > 0 && (
            <table className="fc-tabla"><tbody>
              {moldes.map(m => (
                <tr key={m.id}><td>{m.nombre} · {m.w.toFixed(0)}×{m.h.toFixed(0)} cm · {m.cantidad} por prenda</td><td><button className="fb-link" onClick={() => setMoldes(l => l.filter(x => x.id !== m.id))}>Quitar</button></td></tr>
              ))}
            </tbody></table>
          )}
        </div>
        <div className="fb-card fc-bloque">
          <h3>3 · Tela y costos</h3>
          {campo('anchoRollo', 'Ancho útil del rollo', 'cm')}
          {campo('telaMetro', 'Tela por metro', '$')}
          {campo('papelMetro', 'Papel de sublimación por metro', '$')}
          {campo('calandraMetro', 'Calandra por metro', '$')}
          {campo('corte', 'Corte por prenda', '$')}
          {campo('confeccion', 'Confección por prenda', '$')}
          {campo('insumos', 'Insumos por prenda (hilo, etiqueta, empaque)', '$')}
          {campo('merma', 'Merma de tela', '%')}
          {campo('otrosPct', 'Otros / imprevistos', '%')}
          {campo('margenDetal', 'Ganancia sobre costo, detal', '%')}
          {campo('margenMayor', 'Ganancia sobre costo, mayor', '%')}
          <p className="fb-nota">Los valores se guardan en este equipo.</p>
        </div>
      </div>

      <div className="fc-col fc-ancha">
        <div className="fb-card fc-bloque fc-ficha">
          <div className="fc-cab">
            <div><span className="fb-kicker">Ficha técnica</span><h2>{nombre || 'Sin nombre'}</h2><p className="fb-nota">{nSup}{inf !== 'ninguno' ? ` + ${nInf}` : ''}</p></div>
            <button className="fb-link" onClick={() => window.print()}>Imprimir ficha</button>
          </div>

          {!calc ? <p className="fb-nota">Escribe cuántas unidades vas a producir por talla para calcular la tizada y el costo.</p> : (
            <>
              <div className="fc-kpis">
                <div><small>Prendas</small><b>{calc.prendas}</b></div>
                <div><small>Tela total</small><b>{calc.metros.toFixed(1)} m</b></div>
                <div><small>Por prenda</small><b>{calc.metrosPrenda.toFixed(2)} m</b></div>
                <div><small>Aprovechamiento</small><b>{calc.aprov.toFixed(0)}%</b></div>
              </div>

              <h3>Tizada (acomodo en el rollo de {p.anchoRollo} cm)</h3>
              <svg className="fc-tizada" viewBox={`0 0 ${calc.hoja.ancho} ${Math.min(calc.hoja.alto, 260)}`} preserveAspectRatio="xMidYMin meet">
                <rect width={calc.hoja.ancho} height={Math.min(calc.hoja.alto, 260)} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
                {calc.hoja.colocadas.map((c, i) => (
                  <path key={i} transform={c.rot ? `translate(${c.x + c.pieza.h} ${c.y}) rotate(90)` : `translate(${c.x} ${c.y})`} d={c.pieza.d} fill="#fbcfe8" fillOpacity="0.7" stroke="#be185d" strokeWidth="0.4" />
                ))}
              </svg>
              <p className="fb-nota">{calc.ahorro > 0.5 ? `Acomodo compacto: ${calc.ahorro.toFixed(0)}% menos tela que por filas. ` : ''}{calc.hoja.alto > 260 ? `Se muestran los primeros 2,6 m de ${(calc.hoja.alto / 100).toFixed(1)} m. ` : ''}El aprovechamiento es un estimado según el tamaño de las piezas; sirve para comparar lotes y rollos.</p>

              <h3>Pre-costo por prenda</h3>
              <table className="fc-tabla"><tbody>
                <tr><td>Tela ({calc.metrosPrenda.toFixed(2)} m)</td><td>{cop(calc.tela)}</td></tr>
                <tr><td>Papel de sublimación</td><td>{cop(calc.papel)}</td></tr>
                <tr><td>Calandra</td><td>{cop(calc.calandra)}</td></tr>
                <tr><td>Corte y confección</td><td>{cop(calc.mano)}</td></tr>
                <tr><td>Insumos</td><td>{cop(p.insumos)}</td></tr>
                <tr><td>Otros / imprevistos</td><td>{cop(calc.otros)}</td></tr>
                <tr className="fc-total"><td>Costo por prenda</td><td>{cop(calc.costo)}</td></tr>
                <tr><td>Precio sugerido detal</td><td>{cop(calc.detal)}</td></tr>
                <tr><td>Precio sugerido mayor</td><td>{cop(calc.mayor)}</td></tr>
                <tr className="fc-total"><td>Costo del lote ({calc.prendas} prendas)</td><td>{cop(calc.costo * calc.prendas)}</td></tr>
              </tbody></table>
              {prod && (
                <>
                  <h3>Rentabilidad contra el catálogo</h3>
                  <table className="fc-tabla"><tbody>
                    <tr><td>Precio detal en catálogo</td><td>{cop(prod.precio_detal || prod.precio || 0)} · margen {margen(prod.precio_detal || prod.precio, calc.costo)?.toFixed(0) ?? '—'}%</td></tr>
                    <tr><td>Precio por mayor en catálogo</td><td>{prod.precio_por_mayor ? `${cop(prod.precio_por_mayor)} · margen ${margen(prod.precio_por_mayor, calc.costo)?.toFixed(0)}%` : '—'}</td></tr>
                    <tr><td>Costo guardado hoy</td><td>{prod.costo ? cop(prod.costo) : 'Sin costo'}</td></tr>
                  </tbody></table>
                  <div className="fc-acc"><button className="fb-link" onClick={guardarCosto}>Guardar este costo en el producto</button>{aviso && <span className="fb-nota">{aviso}</span>}</div>
                </>
              )}
            </>
          )}

          {conCosto.length > 0 && (
            <>
              <h3>Productos con menor margen</h3>
              <table className="fc-tabla"><tbody>
                {conCosto.map(({ x, mD, mM }) => (
                  <tr key={x.id}><td>{x.referencia ? `${x.referencia} · ` : ''}{x.nombre}</td><td>costo {cop(x.costo || 0)} · detal {mD === null ? '—' : mD.toFixed(0) + '%'} · mayor {mM === null ? '—' : mM.toFixed(0) + '%'}</td></tr>
                ))}
              </tbody></table>
            </>
          )}

          <h3>Medidas</h3>
          <div className="fc-tallas fc-sel">{TALLAS.map(t => <button key={t} className={talla === t ? 'on' : ''} onClick={() => setTalla(t)}>{t}</button>)}</div>
          <table className="fc-tabla"><tbody>
            {medidas.map(m => <tr key={m.etiqueta}><td>{m.etiqueta}</td><td>{m.valor}</td></tr>)}
          </tbody></table>
        </div>
      </div>
    </section>
  );
}

const CSS = `
.fc{display:grid;grid-template-columns:minmax(0,360px) minmax(0,1fr);gap:16px;align-items:start}
@media(max-width:900px){.fc{grid-template-columns:1fr}}
.fc-col{display:flex;flex-direction:column;gap:16px}
.fc-bloque{padding:18px 20px}
.fc-bloque h3{margin:0 0 12px;font-size:.78rem;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:#334155}
.fc-bloque h3:not(:first-child){margin-top:20px}
.fc-campo{display:block;margin:0 0 10px}
.fc-campo span,.fc-sub{display:block;font-size:.75rem;color:#64748b;margin-bottom:4px}
.fc-campo div{display:flex;align-items:center;gap:6px}
.fc-campo input,.fc-campo select{flex:1;min-width:0;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;font:400 .88rem 'Poppins',system-ui,sans-serif;background:#fff;color:#0f172a}
.fc-campo em{font-style:normal;color:#94a3b8;font-size:.8rem;width:22px}
.fc-tallas{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.fc-tallas label{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:.72rem;color:#64748b}
.fc-tallas input{width:100%;box-sizing:border-box;text-align:center;border:1px solid #e2e8f0;border-radius:10px;padding:7px 2px;font:400 .85rem 'Poppins',system-ui,sans-serif}
.fc-sel{margin-bottom:10px}
.fc-sel button{border:1px solid #e2e8f0;background:#fff;border-radius:999px;padding:6px 0;font:500 .8rem 'Poppins',system-ui,sans-serif;cursor:pointer;color:#475569}
.fc-sel button.on{background:#0f172a;color:#fff;border-color:#0f172a}
.fc-cab{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.fc-cab h2{margin:6px 0 2px;font-size:1.25rem;font-weight:600;color:#0f172a}
.fc-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0 4px}
.fc-kpis div{border:1px solid #e2e8f0;border-radius:14px;padding:10px 12px;background:#fff}
.fc-kpis small{display:block;font-size:.7rem;color:#64748b}
.fc-kpis b{font-size:1.05rem;font-weight:600;color:#0f172a}
@media(max-width:560px){.fc-kpis{grid-template-columns:repeat(2,1fr)}}
.fc-foto{width:100%;border-radius:12px;border:1px solid #e2e8f0;margin-bottom:8px}
.fc-acc{display:flex;gap:12px;align-items:center;margin-top:8px;flex-wrap:wrap}
.fc-tizada{width:100%;max-height:420px;border-radius:12px;background:#fff}
.fc-tabla{width:100%;border-collapse:collapse;font-size:.85rem}
.fc-tabla td{padding:8px 4px;border-bottom:1px solid #f1f5f9;color:#475569}
.fc-tabla td:last-child{text-align:right;color:#0f172a;font-weight:500}
.fc-tabla .fc-total td{font-weight:600;color:#0f172a;border-bottom:1px solid #cbd5e1}
@media print{body *{visibility:hidden}.fc-ficha,.fc-ficha *{visibility:visible}.fc-ficha{position:absolute;left:0;top:0;width:100%;box-shadow:none!important;border:none!important}.fc-ficha .fb-link{display:none}}
`;
