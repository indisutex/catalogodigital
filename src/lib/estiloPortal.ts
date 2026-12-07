// Tipografía y detalles del "estilo portal" (igual que Accesos): letra liviana, sin negritas pesadas.
// Se agrega al final del CSS de cada pantalla con la clase raíz que use (por ejemplo ".bd").
export function estiloLigero(raiz: string, tamano = 15): string {
  const r = raiz;
  return `
${r} { font-size:${tamano}px; }
${r} *:not(svg):not(path):not(circle):not(rect) { font-weight:400 !important; }
${r} button, ${r} a, ${r} label, ${r} th, ${r} select, ${r} b, ${r} strong, ${r} summary { font-weight:500 !important; }
${r} h1, ${r} h2, ${r} h3, ${r} h4 { font-weight:600 !important; letter-spacing:-.01em; }
${r} h1 { font-size:clamp(1.3rem,3.2vw,1.7rem) !important; }
${r} h2 { font-size:1.25rem !important; }
${r} input, ${r} textarea, ${r} select { font-weight:400 !important; }
`;
}
