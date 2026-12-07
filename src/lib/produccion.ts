// Órdenes de producción: Fábrica produce, Bodega recibe y cuenta. Ver supabase_stock.sql.
import { supabase } from './supabase';

export type EstadoOrden = 'pendiente' | 'produciendo' | 'lista' | 'recibida' | 'cancelada';
export interface Orden {
  id: string; tenant_id: string; referencia: string; producto_nombre: string | null; talla: string; cantidad: number;
  tipo: 'stock' | 'pedido'; estado: EstadoOrden; fecha_prometida: string | null; nota: string | null; creado_por: string | null;
  recibido_cantidad: number | null; recibido_por: string | null; recibido_at: string | null; created_at: string;
}
export interface Faltante { tenant_id: string; referencia: string; nombre: string; talla: string; falta: number; porEncargo: number }

export async function cargarOrdenes(): Promise<{ ok: boolean; ordenes: Orden[] }> {
  const { data, error } = await supabase.from('fabrica_ordenes').select('*').order('created_at', { ascending: false }).limit(300);
  if (error) return { ok: false, ordenes: [] };
  return { ok: true, ordenes: (data as Orden[]) || [] };
}

export async function crearOrden(o: { tenant_id: string; referencia: string; producto_nombre?: string; talla: string; cantidad: number; tipo: 'stock' | 'pedido'; fecha_prometida?: string; nota?: string; creado_por?: string }): Promise<string> {
  const { error } = await supabase.from('fabrica_ordenes').insert({ ...o, fecha_prometida: o.fecha_prometida || null, talla: o.talla.trim() });
  return error ? error.message : '';
}

export async function cambiarEstado(id: string, desde: EstadoOrden, hacia: EstadoOrden): Promise<boolean> {
  const { data } = await supabase.from('fabrica_ordenes').update({ estado: hacia, updated_at: new Date().toISOString() }).eq('id', id).eq('estado', desde).select('id');
  return Array.isArray(data) && data.length > 0;
}

// Bodega confirma lo que llegó de verdad: suma al conteo y deja la diferencia registrada
export async function recibirOrden(o: Orden, cantidad: number, por: string, ubicacion = ''): Promise<string> {
  const ahora = new Date().toISOString();
  const { data } = await supabase.from('fabrica_ordenes')
    .update({ estado: 'recibida', recibido_cantidad: cantidad, recibido_por: por, recibido_at: ahora, updated_at: ahora })
    .eq('id', o.id).eq('estado', 'lista').select('id');
  if (!Array.isArray(data) || data.length === 0) return 'Esta orden ya fue recibida o cambió de estado.';
  if (cantidad > 0) {
    const { error } = await supabase.rpc('bodega_sumar', {
      p_tenant: o.tenant_id, p_referencia: o.referencia, p_producto: o.producto_nombre || null,
      p_talla: o.talla, p_color: '', p_ubicacion: ubicacion, p_cantidad: cantidad, p_por: `Fábrica→Bodega · ${por}`
    });
    if (error) {
      await supabase.from('fabrica_ordenes').update({ estado: 'lista', recibido_cantidad: null, recibido_por: null, recibido_at: null }).eq('id', o.id);
      return 'No se pudo sumar al conteo de Bodega: ' + error.message;
    }
  }
  return '';
}

const llave = (t: string, r: string, tl: string) => `${t}|${r}|${String(tl || '').trim().toLowerCase()}`;

// Qué falta producir: pedidos abiertos que la bodega no alcanza a cubrir + ventas por encargo, menos lo que ya se está produciendo
export async function calcularFaltantes(): Promise<Faltante[]> {
  const [vista, prods, ped] = await Promise.all([
    supabase.from('stock_disponible').select('tenant_id,referencia,talla,en_bodega,comprometido,en_fabrica').limit(5000),
    supabase.from('productos').select('tenant_id,referencia,nombre,stock_modo').in('stock_modo', ['control', 'encargo']).limit(5000),
    supabase.from('pedidos').select('tenant_id,productos,estado,numero_guia,created_at').gte('created_at', new Date(Date.now() - 60 * 86400e3).toISOString()).limit(2000)
  ]);
  if (vista.error || prods.error) return [];
  const controlados = new Map<string, string>();
  ((prods.data as { tenant_id: string; referencia: string | null; nombre: string; stock_modo: string }[]) || []).forEach(p => { if (p.referencia) controlados.set(`${p.tenant_id}|${p.referencia}`, p.nombre); });

  const cerrados = ['cancelado', 'despachado', 'contra_despachado', 'entregado_pagado', 'entregado', 'completado'];
  const encargo = new Map<string, number>();
  ((ped.data as { tenant_id: string; productos: unknown; estado: string | null; numero_guia: string | null }[]) || []).forEach(p => {
    if (cerrados.includes(String(p.estado || '').toLowerCase()) || String(p.numero_guia || '').trim()) return;
    if (!Array.isArray(p.productos)) return;
    for (const it of p.productos as { referencia?: string; talla?: string; cantidad?: number; por_encargo?: boolean }[]) {
      if (!it || !it.por_encargo || !it.referencia) continue;
      const k = llave(p.tenant_id, it.referencia, it.talla || '');
      encargo.set(k, (encargo.get(k) || 0) + (Number(it.cantidad) || 1));
    }
  });

  const filas = new Map<string, { tenant_id: string; referencia: string; talla: string; sinCubrir: number; enFabrica: number }>();
  ((vista.data as { tenant_id: string; referencia: string; talla: string; en_bodega: number; comprometido: number; en_fabrica: number }[]) || []).forEach(v => {
    filas.set(llave(v.tenant_id, v.referencia, v.talla), { tenant_id: v.tenant_id, referencia: v.referencia, talla: v.talla, sinCubrir: Math.max(0, v.comprometido - v.en_bodega), enFabrica: v.en_fabrica });
  });
  encargo.forEach((_, k) => {
    if (!filas.has(k)) { const [t, r, tl] = k.split('|'); filas.set(k, { tenant_id: t, referencia: r, talla: tl, sinCubrir: 0, enFabrica: 0 }); }
  });

  const out: Faltante[] = [];
  filas.forEach((f, k) => {
    const nombre = controlados.get(`${f.tenant_id}|${f.referencia}`);
    if (!nombre) return; // solo productos con control de stock
    const porEncargo = encargo.get(k) || 0;
    const falta = Math.max(0, f.sinCubrir + porEncargo - f.enFabrica);
    if (falta > 0) out.push({ tenant_id: f.tenant_id, referencia: f.referencia, nombre, talla: f.talla, falta, porEncargo });
  });
  return out.sort((a, b) => b.falta - a.falta);
}
