import { supabase } from './supabase';

// De qué red llegó la persona (?o=tiktok, ?o=kick, ...). Se recuerda 30 días para atribuirle el pedido.
const CLAVE = 'catalogo_origen';
const DIAS = 30;
export const FUENTES = ['tiktok', 'kick', 'instagram', 'facebook', 'whatsapp', 'invitacion', 'qr'] as const;

export function obtenerOrigen(): string {
  try {
    const q = new URLSearchParams(window.location.search);
    const nuevo = (q.get('o') || q.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30);
    if (nuevo) { localStorage.setItem(CLAVE, JSON.stringify({ f: nuevo, t: Date.now() })); return nuevo; }
    const g = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (g && Date.now() - g.t < DIAS * 86400000) return String(g.f);
  } catch { /* sin almacenamiento */ }
  return '';
}

export function registrarVisita(tenant: string) {
  try {
    const marca = `visita_${tenant}`;
    if (sessionStorage.getItem(marca)) return;
    sessionStorage.setItem(marca, '1');
    void supabase.from('visitas_catalogo').insert({ tenant_id: tenant, fuente: obtenerOrigen() || 'directo' }).then(() => undefined, () => undefined);
  } catch { /* no bloquear el catálogo por esto */ }
}

export function enlaceCatalogo(tenant: string, fuente: string) {
  return `https://pijamasalmayor.com/${tenant}?o=${fuente}`;
}
