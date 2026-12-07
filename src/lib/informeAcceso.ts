// Acceso al informe ejecutivo: el PIN se verifica en la base de datos (cifrado, con bloqueo por intentos).
// Nunca se guarda ni se compara aquí. La sesión dura 8 horas y sirve para todas las marcas.
import { supabase } from './supabase';

const CLAVE = 'informe_acceso_hasta';
const DURACION_MS = 8 * 60 * 60 * 1000;

export interface ResultadoPin { ok: boolean; mensaje?: string }

export function accesoVigente(): boolean {
  try {
    const hasta = Number(localStorage.getItem(CLAVE) || 0);
    if (hasta > Date.now()) return true;
    localStorage.removeItem(CLAVE);
  } catch { /* sin almacenamiento */ }
  return false;
}
export function guardarAcceso(): void { try { localStorage.setItem(CLAVE, String(Date.now() + DURACION_MS)); } catch { /* sin almacenamiento */ } }
export function quitarAcceso(): void { try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ } }

const minutos = (s: number) => Math.max(1, Math.ceil(s / 60));

function interpretar(r: { ok?: boolean; bloqueado_segundos?: number; restantes?: number; error?: string } | null): ResultadoPin {
  if (r?.ok) return { ok: true };
  if (r?.error) return { ok: false, mensaje: r.error };
  if (r?.bloqueado_segundos) return { ok: false, mensaje: `Demasiados intentos. Intenta de nuevo en ${minutos(r.bloqueado_segundos)} min.` };
  if (typeof r?.restantes === 'number') return { ok: false, mensaje: `PIN incorrecto. Te quedan ${r.restantes} intentos.` };
  return { ok: false, mensaje: 'No se pudo verificar el PIN. Revisa tu conexión.' };
}

export async function verificarPinInforme(pin: string): Promise<ResultadoPin> {
  const limpio = pin.trim();
  if (!limpio) return { ok: false, mensaje: 'Escribe tu PIN.' };
  const { data, error } = await supabase.rpc('informe_verificar', { p_pin: limpio });
  if (error) return { ok: false, mensaje: 'No se pudo verificar el PIN. Revisa tu conexión.' };
  const r = interpretar(data);
  if (r.ok) guardarAcceso();
  return r;
}

export async function cambiarPinInforme(actual: string, nuevo: string): Promise<ResultadoPin> {
  const { data, error } = await supabase.rpc('informe_cambiar_pin', { p_actual: actual.trim(), p_nuevo: nuevo.trim() });
  if (error) return { ok: false, mensaje: 'No se pudo cambiar el PIN. Revisa tu conexión.' };
  return interpretar(data);
}
