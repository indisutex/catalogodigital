import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { supabase } from '../lib/supabase';
import { enlaceCatalogo } from '../lib/origen';

const CANALES: { id: string; nombre: string; ayuda: string }[] = [
  { id: 'tiktok', nombre: 'TikTok', ayuda: 'Ponlo en la biografía de la cuenta y en los vídeos.' },
  { id: 'kick', nombre: 'Kick', ayuda: 'Ponlo en la descripción del canal y en los paneles del directo.' },
  { id: 'instagram', nombre: 'Instagram', ayuda: 'Enlace de la biografía e historias.' },
  { id: 'facebook', nombre: 'Facebook', ayuda: 'Publicaciones y página.' },
  { id: 'whatsapp', nombre: 'WhatsApp', ayuda: 'Estados y mensajes a clientes.' },
  { id: 'invitacion', nombre: 'Invitar a un conocido', ayuda: 'Para que los clientes lo compartan.' },
  { id: 'qr', nombre: 'QR impreso', ayuda: 'Empaques, tarjetas y vídeos.' }
];

interface Cuenta { visitas: number; pedidos: number }

export default function InvitarCatalogo({ tenant, nombre }: { tenant: string; nombre: string }) {
  const [datos, setDatos] = useState<Record<string, Cuenta>>({});
  const [copiado, setCopiado] = useState('');
  const [qr, setQr] = useState('');
  const [tt, setTt] = useState('');
  const [kk, setKk] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.from('configuracion').select('link_tiktok,link_kick').eq('tenant_id', tenant).maybeSingle()
      .then(({ data }) => { setTt((data?.link_tiktok as string) || ''); setKk((data?.link_kick as string) || ''); }, () => undefined);
  }, [tenant]);
  const guardarCuentas = async () => {
    const { error } = await supabase.from('configuracion').update({ link_tiktok: tt.trim() || null, link_kick: kk.trim() || null }).eq('tenant_id', tenant);
    setMsg(error ? 'No se pudo guardar: ' + error.message : 'Guardado. Ya se ve en el catálogo.');
  };

  useEffect(() => {
    let vivo = true;
    const desde = new Date(Date.now() - 30 * 86400000).toISOString();
    (async () => {
      const acc: Record<string, Cuenta> = {};
      const v = await supabase.from('visitas_catalogo').select('fuente').eq('tenant_id', tenant).gte('created_at', desde).limit(20000);
      for (const r of (v.data as { fuente: string }[]) || []) { (acc[r.fuente] ||= { visitas: 0, pedidos: 0 }).visitas++; }
      const p = await supabase.from('pedidos').select('origen').eq('tenant_id', tenant).gte('created_at', desde).not('origen', 'is', null).limit(20000);
      for (const r of (p.data as { origen: string }[]) || []) { (acc[r.origen] ||= { visitas: 0, pedidos: 0 }).pedidos++; }
      if (vivo) setDatos(acc);
    })().catch(() => undefined);
    return () => { vivo = false; };
  }, [tenant]);

  const copiar = async (id: string) => {
    try { await navigator.clipboard.writeText(enlaceCatalogo(tenant, id)); setCopiado(id); window.setTimeout(() => setCopiado(''), 1800); }
    catch { window.prompt('Copia el enlace:', enlaceCatalogo(tenant, id)); }
  };
  const verQr = async (id: string) => { setQr(await QRCode.toDataURL(enlaceCatalogo(tenant, id), { width: 640, margin: 2 })); };

  return (
    <div className="mk-card">
      <h2 style={{ margin: '0 0 .2rem', fontSize: '1.15rem' }}>Invitar a {nombre}</h2>
      <p className="mk-sub" style={{ marginBottom: '1rem' }}>Cada red tiene su propio enlace. Así sabes cuánta gente llega de cada una y cuántos pedidos salen de ahí. Los últimos 30 días se muestran a la derecha.</p>
      <div style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: '.8rem .9rem', background: '#fff', marginBottom: '1rem' }}>
        <b style={{ fontWeight: 600, fontSize: '.9rem' }}>Cuentas que ven los clientes en el catálogo</b>
        <p className="mk-sub" style={{ margin: '2px 0 8px' }}>Escribe el enlace o el usuario (por ejemplo @mimarca). Si dejas uno vacío, no se muestra ese botón.</p>
        <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
          <input value={tt} onChange={e => setTt(e.target.value)} placeholder="TikTok: @usuario o enlace" style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: '8px 10px', font: "400 .85rem 'Poppins',system-ui,sans-serif" }} />
          <input value={kk} onChange={e => setKk(e.target.value)} placeholder="Kick: usuario o enlace" style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: '8px 10px', font: "400 .85rem 'Poppins',system-ui,sans-serif" }} />
        </div>
        <div style={{ marginTop: 8, display: 'flex', gap: 12, alignItems: 'center' }}>
          <button className="mk-link" style={{ color: '#4f46e5' }} onClick={guardarCuentas}>Guardar cuentas</button>
          {msg && <span className="mk-sub">{msg}</span>}
        </div>
      </div>
      <div style={{ display: 'grid', gap: '.6rem' }}>
        {CANALES.map(c => {
          const d = datos[c.id] || { visitas: 0, pedidos: 0 };
          return (
            <div key={c.id} style={{ display: 'flex', gap: '.8rem', alignItems: 'center', flexWrap: 'wrap', border: '1px solid #e2e8f0', borderRadius: 14, padding: '.7rem .9rem', background: '#fff' }}>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <b style={{ fontWeight: 600, fontSize: '.9rem', color: '#0f172a' }}>{c.nombre}</b>
                <div style={{ fontSize: '.74rem', color: '#64748b' }}>{c.ayuda}</div>
                <div style={{ fontSize: '.74rem', color: '#4f46e5', wordBreak: 'break-all', marginTop: 2 }}>{enlaceCatalogo(tenant, c.id)}</div>
              </div>
              <div style={{ fontSize: '.78rem', color: '#475569', minWidth: 110 }}>{d.visitas} {d.visitas === 1 ? 'visita' : 'visitas'} · {d.pedidos} {d.pedidos === 1 ? 'pedido' : 'pedidos'}</div>
              <button className="mk-link" style={{ color: '#4f46e5' }} onClick={() => copiar(c.id)}>{copiado === c.id ? '¡Copiado!' : 'Copiar enlace'}</button>
              <button className="mk-link" style={{ color: '#4f46e5' }} onClick={() => verQr(c.id)}>Ver QR</button>
            </div>
          );
        })}
      </div>
      {qr && (
        <div role="dialog" onClick={() => setQr('')} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: 20, padding: 20, textAlign: 'center' }}>
            <img src={qr} alt="QR" style={{ width: 260, height: 260 }} />
            <div style={{ marginTop: 10, display: 'flex', gap: 14, justifyContent: 'center' }}>
              <a className="mk-link" style={{ color: '#4f46e5' }} href={qr} download={`qr-${tenant}.png`}>Descargar</a>
              <button className="mk-link" style={{ color: '#64748b' }} onClick={() => setQr('')}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
