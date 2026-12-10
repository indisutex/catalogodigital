import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

// Corte del cobro de la base de datos (Supabase). Cambiar aquí cuando cambie la fecha.
export const CORTE_PLAN = '2026-12-26';
const DIAS_AVISO = 15;
const DIAS_PAGO = 30;
const URL_PAGO = 'https://supabase.com/dashboard/project/dowbsbxvxjzjjhyqmyfr/settings/billing/subscription';

const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const dias = (a: string, b: string) => Math.round((Date.parse(b + 'T00:00:00') - Date.parse(a + 'T00:00:00')) / 86400000);
const bonita = (iso: string) => iso.split('-').reverse().join('/');

export function useEstadoPlan() {
  const [pagadoHasta, setPagadoHasta] = useState<string | null>(null);
  const [listo, setListo] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const { data } = await supabase.from('bodega_ajustes').select('plan_pagado_hasta').eq('id', 1).maybeSingle();
      setPagadoHasta((data?.plan_pagado_hasta as string | null) || null);
    } catch { /* si falla, no se bloquea a nadie */ }
    setListo(true);
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const hoy = hoyISO();
  const pagado = !!pagadoHasta && pagadoHasta >= hoy;
  const faltan = dias(hoy, CORTE_PLAN);
  const vencido = listo && !pagado && faltan <= 0;
  const porVencer = listo && !pagado && faltan > 0 && faltan <= DIAS_AVISO;

  const marcarPagado = async () => {
    const d = new Date(); d.setDate(d.getDate() + DIAS_PAGO);
    const hasta = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const { error } = await supabase.from('bodega_ajustes').upsert({ id: 1, plan_pagado_hasta: hasta });
    if (!error) setPagadoHasta(hasta);
    return !error;
  };

  return { vencido, porVencer, faltan, marcarPagado };
}

const CSS = `
.ap-banner{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:0 0 16px;padding:14px 18px;border-radius:18px;border:1px solid #fbcfe8;background:linear-gradient(100deg,#fdf2f8 0%,#eef2ff 100%);font-family:'Poppins',system-ui,sans-serif;color:#1e293b}
.ap-banner.rojo{border-color:#fda4af;background:linear-gradient(100deg,#fff1f2 0%,#eef2ff 100%)}
.ap-ico{width:38px;height:38px;border-radius:12px;background:#fff;border:1px solid #e0e7ff;display:flex;align-items:center;justify-content:center;font-size:18px;flex:none}
.ap-txt{flex:1;min-width:240px}
.ap-txt b{display:block;font-size:.95rem;font-weight:600;color:#be185d}
.ap-banner.rojo .ap-txt b{color:#be123c}
.ap-txt span{display:block;font-size:.8rem;font-weight:400;color:#475569;margin-top:2px;line-height:1.4}
.ap-btns{display:flex;gap:8px;flex-wrap:wrap}
.ap-b{border:1px solid #c7d2fe;background:#fff;color:#3730a3;border-radius:999px;padding:8px 16px;font:500 .82rem 'Poppins',system-ui,sans-serif;cursor:pointer;text-decoration:none}
.ap-b.p{background:linear-gradient(90deg,#ec4899,#6366f1);border-color:transparent;color:#fff}
.ap-b:disabled{opacity:.6}
.ap-bloqueo{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(135deg,rgba(253,242,248,.97),rgba(224,231,255,.97));backdrop-filter:blur(8px);font-family:'Poppins',system-ui,sans-serif}
.ap-card{max-width:520px;width:100%;background:#fff;border:1px solid #e2e8f0;border-radius:28px;padding:34px 30px;text-align:center;box-shadow:0 24px 70px rgba(79,70,229,.15)}
.ap-card .big{width:64px;height:64px;margin:0 auto 14px;border-radius:20px;background:linear-gradient(135deg,#fce7f3,#e0e7ff);display:flex;align-items:center;justify-content:center;font-size:30px}
.ap-card h2{margin:0 0 8px;font-size:1.35rem;font-weight:600;color:#0f172a}
.ap-card p{margin:0 0 10px;font-size:.92rem;font-weight:400;color:#475569;line-height:1.55}
.ap-card .fecha{display:inline-block;margin:6px 0 14px;padding:6px 14px;border-radius:999px;background:#fdf2f8;border:1px solid #fbcfe8;color:#be185d;font-weight:600;font-size:.82rem}
`;

// Aviso para el administrador (rosado y azul)
export function AvisoPlanAdmin() {
  const { vencido, porVencer, faltan, marcarPagado } = useEstadoPlan();
  const [ocupado, setOcupado] = useState(false);
  if (!vencido && !porVencer) return null;
  return (
    <div className={`ap-banner ${vencido ? 'rojo' : ''}`}>
      <style>{CSS}</style>
      <div className="ap-ico">💳</div>
      <div className="ap-txt">
        <b>{vencido ? 'Límite de la base de datos alcanzado' : 'Límite de la base de datos próximo'}</b>
        <span>
          {vencido
            ? `Se llegó a la fecha de corte (${bonita(CORTE_PLAN)}) y al límite de uso de usuarios de Supabase. Amplía el plan de la base de datos para reactivar a los asesores; mientras tanto están bloqueados.`
            : `Estás cerca del límite de uso de usuarios de la base de datos (Supabase). Amplía el plan antes del corte, el ${bonita(CORTE_PLAN)} (faltan ${faltan} día${faltan === 1 ? '' : 's'}), para evitar que los asesores queden bloqueados.`}
        </span>
      </div>
      <div className="ap-btns">
        <a className="ap-b" href={URL_PAGO} target="_blank" rel="noreferrer">Ir a pagar ↗</a>
        <button className="ap-b p" disabled={ocupado} onClick={async () => { setOcupado(true); const ok = await marcarPagado(); setOcupado(false); if (!ok) alert('No se pudo guardar. Ejecuta primero el SQL de plan_pagado_hasta.'); }}>Ya pagué</button>
      </div>
    </div>
  );
}

// Pantalla que bloquea a los asesores cuando el plan está vencido
export function BloqueoPlan() {
  const { vencido } = useEstadoPlan();
  if (!vencido) return null;
  return (
    <div className="ap-bloqueo" role="alertdialog" aria-modal="true">
      <style>{CSS}</style>
      <div className="ap-card">
        <div className="big">⏸️</div>
        <h2>Límite de la base de datos alcanzado</h2>
        <div className="fecha">Fecha de corte {bonita(CORTE_PLAN)}</div>
        <p>Se alcanzó el límite de uso de usuarios del plan actual de la base de datos. Hay que ampliar el plan de Supabase para seguir trabajando.</p>
        <p>Por ahora no puedes crear pedidos ni usar el panel. Avísale al administrador: apenas se confirme el pago, todo vuelve a funcionar solo.</p>
      </div>
    </div>
  );
}
