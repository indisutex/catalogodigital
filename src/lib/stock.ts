// Stock compartido entre Vendedor, Catálogo, Bodega y Fábrica.
// Las cifras salen de la vista "stock_disponible" (ver supabase_stock.sql):
//   disponible = en bodega - comprometido en pedidos abiertos.
import { supabase } from './supabase';

export interface Cifras { bodega: number; comprometido: number; disponible: number; fabrica: number }
export type MapaStock = Map<string, Cifras>;
export type ModoStock = 'libre' | 'control' | 'encargo';

export interface ConStock { referencia?: string; stock_modo?: string | null; dias_encargo?: number | null }

const clave = (ref: string, talla: string) => `${ref}|${String(talla || '').trim().toLowerCase()}`;

// Devuelve null si la vista todavía no existe en la base (así nada se bloquea por error).
export async function cargarStock(tenant: string): Promise<MapaStock | null> {
  const m: MapaStock = new Map();
  try {
    for (let d = 0; d < 50000; d += 1000) {
      const { data, error } = await supabase.from('stock_disponible').select('referencia,talla,en_bodega,comprometido,disponible,en_fabrica').eq('tenant_id', tenant).range(d, d + 999);
      if (error) return null;
      for (const r of (data as { referencia: string; talla: string; en_bodega: number; comprometido: number; disponible: number; en_fabrica: number }[]) || []) {
        m.set(clave(r.referencia, r.talla), { bodega: r.en_bodega, comprometido: r.comprometido, disponible: r.disponible, fabrica: r.en_fabrica });
      }
      if (!data || data.length < 1000) break;
    }
    return m;
  } catch { return null; }
}

export const modoDe = (p: ConStock): ModoStock => (p.stock_modo === 'control' || p.stock_modo === 'encargo' ? p.stock_modo : 'libre');

export function cifrasDe(mapa: MapaStock | null, p: ConStock, talla: string): Cifras {
  const r = String(p.referencia || '').trim();
  return (mapa && r && mapa.get(clave(r, talla))) || { bodega: 0, comprometido: 0, disponible: 0, fabrica: 0 };
}

// Texto corto para mostrar junto a cada talla (null = no se muestra nada)
export function textoStock(mapa: MapaStock | null, p: ConStock, talla: string): { texto: string; tono: 'ok' | 'poco' | 'agotado' | 'encargo' } | null {
  const modo = modoDe(p);
  if (modo === 'libre' || !mapa || !String(p.referencia || '').trim()) return null;
  const c = cifrasDe(mapa, p, talla);
  if (c.disponible > 5) return { texto: `${c.disponible} disponibles`, tono: 'ok' };
  if (c.disponible > 0) return { texto: `Quedan ${c.disponible}`, tono: 'poco' };
  if (modo === 'encargo') return { texto: `Agotado · por encargo (~${p.dias_encargo || 7} días)`, tono: 'encargo' };
  return { texto: 'Agotado', tono: 'agotado' };
}

export interface Reparto<T> { linea: T; normal: number; encargo: number; bloqueado: number; dias: number; disponible: number }

// Reparte cada línea del pedido entre "sale de stock", "por encargo" y "no se puede vender".
// El disponible se va gastando entre líneas de la misma referencia y talla (por ejemplo, dos estampados).
export function repartir<T extends { prod: ConStock; talla: string; cantidad: number }>(lineas: T[], mapa: MapaStock | null): Reparto<T>[] {
  const restante = new Map<string, number>();
  return lineas.map(l => {
    const modo = modoDe(l.prod);
    const ref = String(l.prod.referencia || '').trim();
    if (modo === 'libre' || !mapa || !ref) return { linea: l, normal: l.cantidad, encargo: 0, bloqueado: 0, dias: 0, disponible: l.cantidad };
    const k = clave(ref, l.talla);
    const hay = restante.has(k) ? (restante.get(k) as number) : Math.max(0, cifrasDe(mapa, l.prod, l.talla).disponible);
    const normal = Math.min(l.cantidad, hay);
    restante.set(k, hay - normal);
    const falta = l.cantidad - normal;
    return {
      linea: l, normal,
      encargo: modo === 'encargo' ? falta : 0,
      bloqueado: modo === 'control' ? falta : 0,
      dias: l.prod.dias_encargo || 7,
      disponible: hay
    };
  });
}
