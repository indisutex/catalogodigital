// Tipografía y detalles del "estilo portal" (igual que Accesos): letra liviana, sin negritas pesadas.
// Se agrega al final del CSS de cada pantalla con la clase raíz que use (por ejemplo ".bd").
export function estiloLigero(raiz: string, tamano = 15, cabecera = ''): string {
  const r = raiz;
  const cab = cabecera ? `
${cabecera} { position:sticky; top:10px; z-index:20; max-width:1240px; width:calc(100% - 24px); margin:12px auto 0; border:1px solid #e2e8f0 !important; border-radius:20px; background:rgba(255,255,255,.96) !important; box-shadow:0 1px 2px rgba(15,23,42,.04); }\n` : '';
  return `
${r} { font-size:${tamano}px; }
:where(${r} *:not(svg):not(path):not(circle):not(rect)) { font-weight:400 !important; }
${r} button, ${r} a, ${r} label, ${r} th, ${r} select, ${r} b, ${r} strong, ${r} summary { font-weight:500 !important; }
${r} h1, ${r} h2, ${r} h3, ${r} h4 { font-weight:600 !important; letter-spacing:-.01em; }
${r} h1 { font-size:clamp(1.25rem,3vw,1.6rem); }
${r} h2 { font-size:1.15rem; }
${r} input, ${r} textarea, ${r} select { font-weight:400 !important; }
${cab}`;
}
