import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

// Corte del cobro de la base de datos (Supabase). Cambiar aquí cuando cambie la fecha.
export const CORTE_PLAN = '2026-12-26';
const DIAS_PAGO = 30;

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
  // El límite de capacidad ya se alcanzó: el aviso y el bloqueo rigen hasta que se registre la ampliación del plan
  const vencido = listo && !pagado;
  const porVencer = false;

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
.ap-largo p{margin:6px 0 0;font-size:.8rem;font-weight:400;color:#475569;line-height:1.5}
.ap-largo b{display:inline;font-size:inherit}
.ap-largo>b:first-child{display:block;font-size:.95rem;margin-bottom:2px}
.ap-izq{text-align:left;margin-bottom:10px}
.ap-izq p{font-size:.85rem}
.ap-card b{font-weight:600;color:#1e293b}
.ap-card h2{font-size:1.2rem}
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

const CUERPO = (
  <>
    <p><b>Fecha de vencimiento del plan:</b> {bonita(CORTE_PLAN)}.</p>
    <p>Se informa que, a la fecha, la infraestructura de base de datos alojada en Supabase ha alcanzado el límite máximo de capacidad de usuarios y accesos establecido en el plan vigente, debido al incremento en la demanda y actividad de la plataforma.</p>
    <p>Aunque el servicio tiene vigencia hasta el {bonita(CORTE_PLAN).replace(/^(\d+)\/12\/(\d+)$/, '$1 de diciembre de $2')}, los niveles actuales de utilización requieren una <b>ampliación anticipada del plan</b>, con el fin de garantizar la continuidad operativa, estabilidad y disponibilidad de la infraestructura.</p>
    <p><b>Acción requerida:</b> actualización del plan de Supabase de manera inmediata.</p>
  </>
);

// Aviso para el administrador (rosado y azul)
export function AvisoPlanAdmin() {
  const { vencido } = useEstadoPlan();
  if (!vencido) return null;
  return (
    <div className="ap-banner rojo">
      <style>{CSS}</style>
      <div className="ap-ico">⚠️</div>
      <div className="ap-txt ap-largo">
        <b>Notificación técnica – Supabase</b>
        {CUERPO}
        <span>Mientras tanto, el acceso de los asesores permanece suspendido.</span>
      </div>
    </div>
  );
}

// Pantalla que bloquea a los asesores mientras el plan no se amplíe
export function BloqueoPlan({ cerrable = false }: { cerrable?: boolean }) {
  const { vencido } = useEstadoPlan();
  const [visto, setVisto] = useState(() => { try { return sessionStorage.getItem('aviso_plan_visto') === '1'; } catch { return false; } });
  if (!vencido || (cerrable && visto)) return null;
  return (
    <div className="ap-bloqueo" role="alertdialog" aria-modal="true">
      <style>{CSS}</style>
      <div className="ap-card">
        <div className="big">⏸️</div>
        <h2>Notificación técnica – Supabase</h2>
        <div className="ap-izq">{CUERPO}</div>
        <p style={{ fontSize: '.8rem' }}>{cerrable ? 'El acceso de los asesores permanece suspendido hasta que se amplíe el plan.' : 'El servicio se restablecerá automáticamente cuando se amplíe el plan.'}</p>
        {cerrable && <button className="ap-b p" onClick={() => { try { sessionStorage.setItem('aviso_plan_visto', '1'); } catch { /* ignorar */ } setVisto(true); }}>Entendido</button>}
      </div>
    </div>
  );
}
