import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { cargarOrdenes, crearOrden, cambiarEstado, calcularFaltantes } from '../lib/produccion';
import type { Orden, Faltante, EstadoOrden } from '../lib/produccion';

const ESTADOS: Record<EstadoOrden, { t: string; bg: string; fg: string }> = {
  pendiente: { t: 'Pendiente', bg: '#fef3c7', fg: '#92400e' },
  produciendo: { t: 'Produciendo', bg: '#e0e7ff', fg: '#3730a3' },
  lista: { t: 'Lista · esperando a Bodega', bg: '#dcfce7', fg: '#166534' },
  recibida: { t: 'Recibida en Bodega', bg: '#f1f5f9', fg: '#475569' },
  cancelada: { t: 'Cancelada', bg: '#fee2e2', fg: '#991b1b' }
};
const SIGUIENTE: Partial<Record<EstadoOrden, { a: EstadoOrden; t: string }>> = {
  pendiente: { a: 'produciendo', t: 'Empezar a producir' },
  produciendo: { a: 'lista', t: 'Marcar como lista' }
};
const OCULTAS = ['indisutex', 'default', 'superadmin', 'mamamia'];

export default function ProduccionFabrica() {
  const [ok, setOk] = useState(() => { try { return sessionStorage.getItem('fabrica_ok') === '1'; } catch { return false; } });
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [quien, setQuien] = useState(() => { try { return localStorage.getItem('fabrica_quien') || ''; } catch { return ''; } });
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [hayTabla, setHayTabla] = useState(true);
  const [faltantes, setFaltantes] = useState<Faltante[]>([]);
  const [tiendas, setTiendas] = useState<{ id: string; nombre: string }[]>([]);
  const [msg, setMsg] = useState('');
  const [nueva, setNueva] = useState({ tenant_id: '', referencia: '', producto_nombre: '', talla: '', cantidad: '', tipo: 'stock' as 'stock' | 'pedido', fecha: '', nota: '' });

  const recargar = useCallback(async () => {
    const [o, f] = await Promise.all([cargarOrdenes(), calcularFaltantes()]);
    setHayTabla(o.ok); setOrdenes(o.ordenes); setFaltantes(f);
  }, []);

  useEffect(() => {
    if (!ok) return;
    supabase.from('configuracion').select('tenant_id,nombre_negocio').then(({ data }) => {
      const m = new Map<string, string>();
      ((data as { tenant_id: string; nombre_negocio?: string }[]) || []).forEach(x => { if (x.tenant_id && !OCULTAS.includes(x.tenant_id.toLowerCase()) && !m.has(x.tenant_id)) m.set(x.tenant_id, x.nombre_negocio || x.tenant_id); });
      const l = [...m.entries()].map(([id, nombre]) => ({ id, nombre }));
      setTiendas(l);
      setNueva(n => (n.tenant_id || !l[0] ? n : { ...n, tenant_id: l[0].id }));
    });
    void recargar();
    const id = window.setInterval(() => { void recargar(); }, 30000);
    return () => window.clearInterval(id);
  }, [ok, recargar]);

  const nombreTienda = (id: string) => tiendas.find(t => t.id === id)?.nombre || id;
  const aviso = (t: string) => { setMsg(t); window.setTimeout(() => setMsg(''), 4000); };

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    const { data } = await supabase.from('bodega_ajustes').select('*').eq('id', 1).maybeSingle();
    const l = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
    const i = pin.trim();
    if (i && (i === (l(data?.pin_admin) || '0000') || (l(data?.pin_bodega) !== '' && i === l(data?.pin_bodega)))) {
      try { sessionStorage.setItem('fabrica_ok', '1'); } catch { /* sin almacenamiento */ }
      setOk(true);
    } else setPinError('PIN incorrecto');
  }

  async function crear(o: { tenant_id: string; referencia: string; producto_nombre?: string; talla: string; cantidad: number; tipo: 'stock' | 'pedido'; fecha_prometida?: string; nota?: string }) {
    if (!quien.trim()) return aviso('Escribe tu nombre arriba para registrar quién crea la orden');
    try { localStorage.setItem('fabrica_quien', quien.trim()); } catch { /* sin almacenamiento */ }
    const err = await crearOrden({ ...o, creado_por: quien.trim() });
    if (err) return aviso('No se pudo crear: ' + err);
    aviso('Orden creada');
    void recargar();
  }
  async function avanzar(o: Orden) {
    const s = SIGUIENTE[o.estado];
    if (!s) return;
    if (!(await cambiarEstado(o.id, o.estado, s.a))) aviso('Otra persona ya cambió esta orden');
    void recargar();
  }
  async function cancelar(o: Orden) {
    if (!window.confirm('¿Cancelar esta orden de producción?')) return;
    await cambiarEstado(o.id, o.estado, 'cancelada');
    void recargar();
  }

  if (!ok) {
    return (
      <form onSubmit={entrar} className="fb-card" style={{ maxWidth: 380, margin: '0 auto', textAlign: 'center' }}>
        <h3 style={{ margin: '0 0 6px', fontWeight: 600 }}>Producción</h3>
        <p className="fb-nota" style={{ margin: '0 0 12px' }}>Ingresa el PIN del equipo de Bodega o del administrador.</p>
        <input type="password" inputMode="numeric" autoFocus value={pin} onChange={e => setPin(e.target.value)} placeholder="PIN" style={{ width: '100%', textAlign: 'center', letterSpacing: '.4em', padding: 12, border: '1px solid #e2e8f0', borderRadius: 12, fontSize: '1.3rem' }} />
        {pinError && <p style={{ color: '#dc2626', margin: '8px 0 0' }}>{pinError}</p>}
        <button className="fb-btn" type="submit" style={{ marginTop: 12, width: '100%' }}>Entrar</button>
      </form>
    );
  }

  const activas = ordenes.filter(o => ['pendiente', 'produciendo', 'lista'].includes(o.estado));
  const cerradas = ordenes.filter(o => ['recibida', 'cancelada'].includes(o.estado)).slice(0, 15);
  const campo: React.CSSProperties = { padding: '9px 10px', border: '1px solid #e2e8f0', borderRadius: 12, fontSize: '.9rem', width: '100%', background: '#fff' };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {!hayTabla && <div className="fb-error">Falta ejecutar <b>supabase_stock.sql</b> en Supabase para activar las órdenes de producción.</div>}
      {msg && <div className="fb-error" style={{ background: '#f0fdf4', color: '#166534', borderColor: '#bbf7d0' }}>{msg}</div>}
      <div className="fb-card">
        <label style={{ fontSize: '.82rem', color: '#475569', fontWeight: 500 }}>Tu nombre (queda registrado en cada orden)
          <input style={{ ...campo, marginTop: 4, maxWidth: 320 }} value={quien} onChange={e => setQuien(e.target.value)} placeholder="Ej: Marcela" />
        </label>
      </div>

      <div className="fb-card">
        <h3 style={{ margin: '0 0 4px', fontWeight: 600 }}>Falta producir</h3>
        <p className="fb-nota" style={{ margin: '0 0 10px' }}>Lo que los pedidos abiertos necesitan y la bodega no cubre, más las ventas por encargo. Solo productos con control de stock.</p>
        {faltantes.length === 0 ? <p className="fb-nota">Nada pendiente por ahora. ✅</p> : faltantes.map(f => (
          <div key={f.tenant_id + f.referencia + f.talla} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '9px 0', borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 180 }}>
              <div style={{ fontWeight: 500 }}>{f.nombre}{f.talla ? ` · ${f.talla.toUpperCase()}` : ''}</div>
              <div className="fb-nota" style={{ margin: 0 }}>{nombreTienda(f.tenant_id)} · ref. {f.referencia}{f.porEncargo > 0 ? ` · ${f.porEncargo} por encargo` : ''}</div>
            </div>
            <b style={{ color: '#be185d' }}>Faltan {f.falta}</b>
            <button className="fb-btn sec" onClick={() => crear({ tenant_id: f.tenant_id, referencia: f.referencia, producto_nombre: f.nombre, talla: f.talla, cantidad: f.falta, tipo: 'pedido' })}>Crear orden</button>
          </div>
        ))}
      </div>

      <div className="fb-card">
        <h3 style={{ margin: '0 0 10px', fontWeight: 600 }}>Nueva orden (tiro largo o a pedido)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10 }}>
          <select style={campo} value={nueva.tenant_id} onChange={e => setNueva({ ...nueva, tenant_id: e.target.value })}>{tiendas.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}</select>
          <input style={campo} placeholder="Referencia" value={nueva.referencia} onChange={e => setNueva({ ...nueva, referencia: e.target.value })} />
          <input style={campo} placeholder="Talla (vacío si no aplica)" value={nueva.talla} onChange={e => setNueva({ ...nueva, talla: e.target.value })} />
          <input style={campo} type="number" min={1} placeholder="Cantidad" value={nueva.cantidad} onChange={e => setNueva({ ...nueva, cantidad: e.target.value })} />
          <select style={campo} value={nueva.tipo} onChange={e => setNueva({ ...nueva, tipo: e.target.value as 'stock' | 'pedido' })}><option value="stock">Tiro largo (para stock)</option><option value="pedido">Para cubrir pedidos</option></select>
          <input style={campo} type="date" value={nueva.fecha} onChange={e => setNueva({ ...nueva, fecha: e.target.value })} title="Fecha prometida" />
        </div>
        <input style={{ ...campo, marginTop: 10 }} placeholder="Nota (opcional)" value={nueva.nota} onChange={e => setNueva({ ...nueva, nota: e.target.value })} />
        <button className="fb-btn" style={{ marginTop: 10 }} onClick={async () => {
          const c = parseInt(nueva.cantidad, 10);
          if (!nueva.referencia.trim() || !c || c < 1) return aviso('Pon la referencia y una cantidad válida');
          await crear({ tenant_id: nueva.tenant_id, referencia: nueva.referencia.trim(), talla: nueva.talla, cantidad: c, tipo: nueva.tipo, fecha_prometida: nueva.fecha, nota: nueva.nota.trim() || undefined });
          setNueva(n => ({ ...n, referencia: '', talla: '', cantidad: '', nota: '' }));
        }}>Crear orden</button>
      </div>

      <div className="fb-card">
        <h3 style={{ margin: '0 0 10px', fontWeight: 600 }}>Órdenes en curso ({activas.length})</h3>
        {activas.length === 0 && <p className="fb-nota">No hay órdenes activas.</p>}
        {activas.map(o => {
          const e = ESTADOS[o.estado]; const s = SIGUIENTE[o.estado];
          const tarde = o.fecha_prometida && o.estado !== 'lista' && new Date(o.fecha_prometida) < new Date(new Date().toDateString());
          return (
            <div key={o.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ fontWeight: 500 }}>{o.cantidad} × {o.producto_nombre || o.referencia}{o.talla ? ` · ${o.talla.toUpperCase()}` : ''}</div>
                <div className="fb-nota" style={{ margin: 0 }}>{nombreTienda(o.tenant_id)} · ref. {o.referencia} · {o.tipo === 'stock' ? 'tiro largo' : 'a pedido'}{o.fecha_prometida ? ` · para el ${o.fecha_prometida}` : ''}{o.creado_por ? ` · ${o.creado_por}` : ''}</div>
              </div>
              {tarde && <span style={{ color: '#b91c1c', fontSize: '.78rem', fontWeight: 600 }}>Atrasada</span>}
              <span style={{ background: e.bg, color: e.fg, borderRadius: 99, padding: '4px 12px', fontSize: '.78rem', fontWeight: 500 }}>{e.t}</span>
              {s && <button className="fb-btn sec" onClick={() => avanzar(o)}>{s.t}</button>}
              {o.estado !== 'lista' && <button className="fb-link" onClick={() => cancelar(o)}>Cancelar</button>}
            </div>
          );
        })}
      </div>

      {cerradas.length > 0 && (
        <div className="fb-card">
          <h3 style={{ margin: '0 0 10px', fontWeight: 600 }}>Últimas cerradas</h3>
          {cerradas.map(o => {
            const dif = o.recibido_cantidad != null ? o.recibido_cantidad - o.cantidad : 0;
            return (
              <div key={o.id} className="fb-nota" style={{ margin: 0, padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                {ESTADOS[o.estado].t} · {o.cantidad} × {o.producto_nombre || o.referencia}{o.talla ? ` · ${o.talla.toUpperCase()}` : ''}
                {o.estado === 'recibida' && <> · Bodega contó <b>{o.recibido_cantidad}</b>{dif !== 0 && <b style={{ color: '#b91c1c' }}> ({dif > 0 ? '+' : ''}{dif} de diferencia)</b>}{o.recibido_por ? ` · ${o.recibido_por}` : ''}</>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
