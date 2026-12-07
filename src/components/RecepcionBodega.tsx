import { useCallback, useEffect, useState } from 'react';
import { cargarOrdenes, recibirOrden } from '../lib/produccion';
import type { Orden } from '../lib/produccion';

// Bodega cuenta lo que llegó de Fábrica; solo entonces entra al stock disponible.
export default function RecepcionBodega({ quien, nombreTienda, alCambiar }: { quien: string; nombreTienda: (id: string) => string; alCambiar?: () => void }) {
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [hayTabla, setHayTabla] = useState(true);
  const [conteo, setConteo] = useState<Record<string, string>>({});
  const [ocupado, setOcupado] = useState('');
  const [msg, setMsg] = useState('');

  const recargar = useCallback(async () => {
    const r = await cargarOrdenes();
    setHayTabla(r.ok); setOrdenes(r.ordenes);
  }, []);
  useEffect(() => {
    void recargar();
    const id = window.setInterval(() => { void recargar(); }, 20000);
    return () => window.clearInterval(id);
  }, [recargar]);

  const listas = ordenes.filter(o => o.estado === 'lista');
  const enCamino = ordenes.filter(o => o.estado === 'pendiente' || o.estado === 'produciendo');
  const recientes = ordenes.filter(o => o.estado === 'recibida').slice(0, 8);

  async function recibir(o: Orden) {
    const n = parseInt(conteo[o.id] ?? String(o.cantidad), 10);
    if (Number.isNaN(n) || n < 0) return setMsg('Escribe cuántas unidades contaste');
    if (n !== o.cantidad && !window.confirm(`Fábrica dijo ${o.cantidad} y tú contaste ${n}. ¿Confirmas la diferencia de ${n - o.cantidad}?`)) return;
    setOcupado(o.id);
    const err = await recibirOrden(o, n, quien || 'Bodega');
    setOcupado('');
    setMsg(err || `Recibido: ${n} × ${o.producto_nombre || o.referencia}`);
    window.setTimeout(() => setMsg(''), 4000);
    void recargar();
    if (!err) alCambiar?.();
  }

  const caja: React.CSSProperties = { background: '#fff', border: '1px solid #e8edf5', borderRadius: 18, padding: '16px 18px', marginBottom: 14 };
  return (
    <div>
      {!hayTabla && <div style={{ ...caja, color: '#b91c1c' }}>Falta ejecutar <b>supabase_stock.sql</b> en Supabase.</div>}
      {msg && <div style={{ ...caja, color: '#166534', background: '#f0fdf4' }}>{msg}</div>}
      <div style={caja}>
        <h3 style={{ margin: '0 0 4px', fontWeight: 600 }}>Por recibir de Fábrica ({listas.length})</h3>
        <p style={{ margin: '0 0 10px', color: '#64748b', fontSize: '.85rem' }}>Cuenta lo que llegó. Hasta que lo confirmes, no cuenta como stock disponible.</p>
        {listas.length === 0 && <p style={{ color: '#94a3b8' }}>Nada listo por ahora.</p>}
        {listas.map(o => (
          <div key={o.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 0', borderTop: '1px solid #f1f5f9', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 190 }}>
              <div style={{ fontWeight: 500 }}>{o.producto_nombre || o.referencia}{o.talla ? ` · ${o.talla.toUpperCase()}` : ''}</div>
              <div style={{ color: '#64748b', fontSize: '.8rem' }}>{nombreTienda(o.tenant_id)} · ref. {o.referencia} · Fábrica dice <b>{o.cantidad}</b></div>
            </div>
            <input type="number" min={0} inputMode="numeric" value={conteo[o.id] ?? o.cantidad} onChange={e => setConteo({ ...conteo, [o.id]: e.target.value })} style={{ width: 90, padding: 10, border: '1px solid #e2e8f0', borderRadius: 12, fontSize: '1rem', textAlign: 'center' }} aria-label="Cantidad contada" />
            <button className="bd-nb on" disabled={ocupado === o.id} onClick={() => recibir(o)}>{ocupado === o.id ? 'Guardando…' : 'Confirmar recibido'}</button>
          </div>
        ))}
      </div>
      {enCamino.length > 0 && (
        <div style={caja}>
          <h3 style={{ margin: '0 0 8px', fontWeight: 600 }}>En producción ({enCamino.length})</h3>
          {enCamino.map(o => (
            <div key={o.id} style={{ color: '#475569', fontSize: '.88rem', padding: '5px 0', borderTop: '1px solid #f1f5f9' }}>
              {o.cantidad} × {o.producto_nombre || o.referencia}{o.talla ? ` · ${o.talla.toUpperCase()}` : ''} · {nombreTienda(o.tenant_id)}{o.fecha_prometida ? ` · para el ${o.fecha_prometida}` : ''}
            </div>
          ))}
        </div>
      )}
      {recientes.length > 0 && (
        <div style={caja}>
          <h3 style={{ margin: '0 0 8px', fontWeight: 600 }}>Recibidas recientemente</h3>
          {recientes.map(o => (
            <div key={o.id} style={{ color: '#64748b', fontSize: '.85rem', padding: '4px 0', borderTop: '1px solid #f1f5f9' }}>
              {o.recibido_cantidad} de {o.cantidad} × {o.producto_nombre || o.referencia}{o.talla ? ` · ${o.talla.toUpperCase()}` : ''}{o.recibido_cantidad !== o.cantidad ? ' ⚠ con diferencia' : ''}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
