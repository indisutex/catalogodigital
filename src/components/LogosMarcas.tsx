// Fila con los logos de las marcas (se usa junto a los títulos de las pantallas de entrada).
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export interface MarcaLogo { id: string; nombre: string; logo?: string | null; color: string }

const BASE: MarcaLogo[] = [
  { id: 'lovely', nombre: 'Lovely', color: '#d561ff', logo: 'https://dowbsbxvxjzjjhyqmyfr.supabase.co/storage/v1/object/public/archivos/logo_1788197761050.webp' },
  { id: 'lucerito', nombre: 'Pijamas Lucerito', color: '#cd8dff', logo: 'https://dowbsbxvxjzjjhyqmyfr.supabase.co/storage/v1/object/public/archivos/logo_1788197445120.webp' },
  { id: 'saramantha', nombre: 'Saramantha', color: '#ff0fdf', logo: 'https://dowbsbxvxjzjjhyqmyfr.supabase.co/storage/v1/object/public/archivos/logo_1788197423178.webp' },
  { id: 'sublimados_majestic', nombre: 'Sublimados Majestic', color: '#f50081', logo: 'https://dowbsbxvxjzjjhyqmyfr.supabase.co/storage/v1/object/public/archivos/logo_1788193731295.webp' }
];
const OCULTAS = ['indisutex', 'mamamia'];

export function useMarcasLogos(): MarcaLogo[] {
  const [marcas, setMarcas] = useState<MarcaLogo[]>(BASE);
  useEffect(() => {
    let vivo = true;
    supabase.from('configuracion').select('tenant_id,nombre_negocio,logo_url,color_primario').then(({ data }) => {
      if (!vivo || !data) return;
      const mapa = new Map(BASE.map(m => [m.id, m]));
      for (const c of data as { tenant_id: string; nombre_negocio?: string; logo_url?: string; color_primario?: string }[]) {
        if (OCULTAS.includes(c.tenant_id)) continue;
        const b = mapa.get(c.tenant_id);
        mapa.set(c.tenant_id, { id: c.tenant_id, nombre: c.nombre_negocio || b?.nombre || c.tenant_id, logo: c.logo_url || b?.logo, color: c.color_primario || b?.color || '#6366f1' });
      }
      setMarcas([...mapa.values()]);
    }, () => { /* se quedan los logos base */ });
    return () => { vivo = false; };
  }, []);
  return marcas;
}

export const LOGOS_CSS = `
.lm-fila { display:flex; align-items:center; flex-wrap:wrap; gap:.55rem; }
.lm-logo { width:var(--s,52px); height:var(--s,52px); border-radius:16px; background:#fff; border:1px solid #e8edf5; box-shadow:0 6px 16px -8px rgba(15,23,42,.35); display:flex; align-items:center; justify-content:center; overflow:hidden; flex:none; }
.lm-logo img { width:100%; height:100%; object-fit:contain; padding:4px; }
.lm-logo span { font-weight:800; color:#fff; }
`;

export function LogosMarcas({ tamano = 52 }: { tamano?: number }) {
  const marcas = useMarcasLogos();
  return (
    <div className="lm-fila" style={{ ['--s' as string]: `${tamano}px` } as React.CSSProperties} aria-label="Marcas">
      <style>{LOGOS_CSS}</style>
      {marcas.map(m => (
        <span key={m.id} className="lm-logo" title={m.nombre} style={m.logo ? undefined : { background: m.color }}>
          {m.logo ? <img src={m.logo} alt={m.nombre} /> : <span>{m.nombre.charAt(0)}</span>}
        </span>
      ))}
    </div>
  );
}
