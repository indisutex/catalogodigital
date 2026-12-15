// Fábrica: geometría de prendas (probador sobre maniquí) y plantillas planas para calandra.
// Todas las medidas están en centímetros. Las plantillas son una BASE referencial (patrón simple);
// para patrones exactos se puede subir la plantilla propia.

export const TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;
export type Talla = (typeof TALLAS)[number];

// Medidas del cuerpo (circunferencias) por talla de mujer
export const CUERPO: Record<Talla, { busto: number; cintura: number; cadera: number; altura: number }> = {
  XS: { busto: 82, cintura: 62, cadera: 88, altura: 164 },
  S: { busto: 86, cintura: 66, cadera: 92, altura: 166 },
  M: { busto: 90, cintura: 70, cadera: 96, altura: 168 },
  L: { busto: 96, cintura: 76, cadera: 102, altura: 168 },
  XL: { busto: 102, cintura: 82, cadera: 108, altura: 169 },
  XXL: { busto: 108, cintura: 88, cadera: 114, altura: 170 }
};

export type Superior = 'ninguna' | 'camiseta_corta' | 'camiseta_larga' | 'camisola' | 'enterizo';
export type Inferior = 'ninguno' | 'short' | 'capri' | 'largo';

export const SUPERIORES: { id: Superior; nombre: string }[] = [
  { id: 'camiseta_corta', nombre: 'Camiseta manga corta' },
  { id: 'camiseta_larga', nombre: 'Camiseta manga larga' },
  { id: 'camisola', nombre: 'Camisola de tiras' },
  { id: 'enterizo', nombre: 'Enterizo de tiras' },
  { id: 'ninguna', nombre: 'Sin parte de arriba' }
];
export const INFERIORES: { id: Inferior; nombre: string }[] = [
  { id: 'short', nombre: 'Short' },
  { id: 'capri', nombre: 'Capri' },
  { id: 'largo', nombre: 'Pantalón largo' },
  { id: 'ninguno', nombre: 'Sin parte de abajo' }
];

const i = (t: Talla) => TALLAS.indexOf(t);
const r1 = (n: number) => Math.round(n * 10) / 10;

// ───────────── Medidas derivadas ─────────────
export function medidasCuerpo(t: Talla) {
  const c = CUERPO[t];
  return { ...c, mitadBusto: c.busto * 0.152, mitadCintura: c.cintura * 0.152, mitadCadera: c.cadera * 0.168, hombro: c.busto * 0.2 };
}

export interface MedidasPrenda { etiqueta: string; valor: string }
export function medidasPrenda(sup: Superior, inf: Inferior, t: Talla): MedidasPrenda[] {
  const c = CUERPO[t];
  const out: MedidasPrenda[] = [];
  if (sup === 'camiseta_corta' || sup === 'camiseta_larga') {
    out.push({ etiqueta: 'Ancho de pecho (plano)', valor: `${r1((c.busto + 10) / 2)} cm` });
    out.push({ etiqueta: 'Largo de camiseta', valor: `${r1(58 + i(t) * 1.2)} cm` });
    out.push({ etiqueta: sup === 'camiseta_corta' ? 'Largo de manga' : 'Largo de manga', valor: sup === 'camiseta_corta' ? '21 cm' : `${r1(56 + i(t) * 0.6)} cm` });
  }
  if (sup === 'camisola' || sup === 'enterizo') {
    out.push({ etiqueta: 'Ancho de pecho (plano)', valor: `${r1((c.busto + 8) / 2)} cm` });
    out.push({ etiqueta: 'Largo del torso', valor: `${r1(sup === 'enterizo' ? 52 + i(t) * 1.0 : 56 + i(t) * 1.0)} cm` });
  }
  if (inf !== 'ninguno' || sup === 'enterizo') {
    const tipo = sup === 'enterizo' && inf === 'ninguno' ? 'short' : inf;
    out.push({ etiqueta: 'Contorno de cintura', valor: `${r1(c.cintura + 6)} cm` });
    out.push({ etiqueta: 'Contorno de cadera', valor: `${r1(c.cadera + 8)} cm` });
    out.push({ etiqueta: 'Largo de entrepierna', valor: `${tipo === 'short' ? 10 : tipo === 'capri' ? 42 : 72} cm` });
  }
  return out;
}

// ───────────── Maniquí y prendas (vista frontal, unidades = cm, origen = centro, coronilla en y=0) ─────────────
type P = [number, number];

function suave(pts: P[], cerrar = false): string {
  // Catmull-Rom → Bézier para siluetas suaves
  if (pts.length < 2) return '';
  const n = pts.length;
  const g = (k: number): P => (cerrar ? pts[(k + n) % n] : pts[Math.max(0, Math.min(n - 1, k))]);
  let d = `M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}`;
  const fin = cerrar ? n : n - 1;
  for (let k = 0; k < fin; k++) {
    const p0 = g(k - 1), p1 = g(k), p2 = g(k + 1), p3 = g(k + 2);
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(2)},${c1[1].toFixed(2)} ${c2[0].toFixed(2)},${c2[1].toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return d + (cerrar ? 'Z' : '');
}
const espejo = (pts: P[]): P[] => pts.map(([x, y]) => [-x, y] as P);

export interface Maniqui { torso: string; piernaD: string; piernaI: string; brazoD: string; brazoI: string; cabello: string; cabelloFrente: string; cuello: string; yBusto: number; yCintura: number; yCadera: number }

export function maniqui(t: Talla): Maniqui {
  const m = medidasCuerpo(t);
  const esc = CUERPO[t].altura / 168;
  const sh = m.hombro; // semiancho de hombros
  const bu = m.mitadBusto, ci = m.mitadCintura, ca = m.mitadCadera;
  const y = (v: number) => v * esc;
  const torsoDer: P[] = [[4.5, y(28.5)], [sh - 4, y(30)], [sh, y(33)], [bu + 1.6, y(41)], [bu, y(46)], [ci, y(62)], [ca, y(84)], [ca - 0.3, y(93)]];
  const torso = suave([...torsoDer, ...espejo([...torsoDer].reverse())], true);
  const pierna = (lado: 1 | -1) => {
    const pts: P[] = [[ca - 0.3, y(92)], [ca - 1.6, y(112)], [ca - 4.6, y(128)], [ca - 6.4, y(142)], [ca - 8.6, y(160)], [ca - 8.2, y(166)], [2.8, y(166)], [2.6, y(160)], [2.6, y(142)], [2.0, y(120)], [0.9, y(97)]];
    return suave(lado === 1 ? pts : espejo(pts), true);
  };
  const brazo = (lado: 1 | -1) => {
    const pts: P[] = [[sh - 0.6, y(32)], [sh + 2.0, y(40)], [sh + 3.4, y(58)], [sh + 4.4, y(80)], [sh + 5.6, y(90)], [sh + 3.6, y(92)], [sh + 1.6, y(82)], [sh - 0.6, y(60)], [bu + 1.8, y(44)]];
    return suave(lado === 1 ? pts : espejo(pts), true);
  };
  const cabello = suave([[0, y(0.5)], [10.2, y(8)], [11.6, y(22)], [13, y(40)], [11, y(52)], [-11, y(52)], [-13, y(40)], [-11.6, y(22)], [-10.2, y(8)]], true);
  const cuello = `M-4.4,${y(21)}L4.4,${y(21)}L4.9,${y(30)}L-4.9,${y(30)}Z`;
  const cabelloFrente = suave([[-9, y(8)], [0, y(2)], [9, y(8)], [7, y(10)], [0, y(6)], [-7, y(10)]], true);
  return { torso, piernaD: pierna(1), piernaI: pierna(-1), brazoD: brazo(1), brazoI: brazo(-1), cabello, cabelloFrente, cuello, yBusto: y(46), yCintura: y(62), yCadera: y(84) };
}

export interface FormaPrenda { id: string; d: string }

// Prendas dibujadas sobre el maniquí
export function prendasSobreManiqui(sup: Superior, inf: Inferior, t: Talla): FormaPrenda[] {
  const m = medidasCuerpo(t);
  const esc = CUERPO[t].altura / 168;
  const y = (v: number) => v * esc;
  const formas: FormaPrenda[] = [];
  const cerrar = (der: P[]) => suave([...der, ...espejo([...der].reverse())], true);

  if (sup === 'camiseta_corta' || sup === 'camiseta_larga') {
    const sh = m.hombro, bu = m.mitadBusto + 2.6, ca = m.mitadCadera + 2;
    const hem = y(28.5 + 58 + i(t) * 1.2);
    const larga = sup === 'camiseta_larga';
    const der: P[] = [[6.2, y(28)], [sh + 0.4, y(31.5)], [sh + (larga ? 4.2 : 3.6), larga ? y(78) : y(46)], [sh + (larga ? 4.6 : 3.4), larga ? y(84) : y(49)], [bu + 1.4, y(larga ? 52 : 47)], [bu + 0.8, y(60)], [ca - 0.5, hem - 3], [ca, hem]];
    formas.push({ id: 'sup', d: cerrar(der) });
  } else if (sup === 'camisola' || sup === 'enterizo') {
    const b2 = m.mitadBusto + 1.8;
    const hem = y(28.5 + (sup === 'enterizo' ? 46 : 54) + i(t) * 1.0);
    const cad = m.mitadCadera + 2.2;
    const der: P[] = [[8.4, y(26)], [7.6, y(36)], [b2 - 1, y(41.5)], [b2 + 0.4, y(48)], [m.mitadCintura + 1.6, y(62)], [cad, hem]];
    formas.push({ id: 'sup', d: cerrar(der) });
  }

  if (inf !== 'ninguno' || sup === 'enterizo') {
    const tipo: Inferior = sup === 'enterizo' && inf === 'ninguno' ? 'short' : inf;
    const ca = m.mitadCadera + 2;
    const hem = y(tipo === 'short' ? 108 : tipo === 'capri' ? 136 : 160);
    const cint = m.mitadCintura + 1.8;
    const ext = tipo === 'short' ? ca - 0.6 : tipo === 'capri' ? ca - 3 : ca - 4.6;
    const intr = tipo === 'short' ? 1.4 : tipo === 'capri' ? 2.4 : 2.9;
    const alto = sup === 'enterizo' ? y(60) : y(66);
    const lat = (s: 1 | -1) => (s === 1 ? [[cint, alto], [ca, y(84)], [ext, hem]] : [[-cint, alto], [-ca, y(84)], [-ext, hem]]) as P[];
    const der = lat(1);
    const izq = lat(-1);
    const d = `M${izq[0][0]},${izq[0][1]}L${der[0][0]},${der[0][1]}` + suave(der).replace(/^M[^C]*/, '') + `L${intr},${hem}L0.7,${y(97)}L-0.7,${y(97)}L${-intr},${hem}L${izq[2][0]},${izq[2][1]}` + suave([...izq].reverse()).replace(/^M[^C]*/, '') + 'Z';
    formas.push({ id: 'inf', d });
  }
  return formas;
}

// Líneas de medida para dibujar sobre el maniquí
export function lineasMedida(t: Talla) {
  const m = medidasCuerpo(t);
  const mn = maniqui(t);
  return [
    { etiqueta: `Busto ${m.busto} cm`, y: mn.yBusto, x: m.mitadBusto + 2.6 },
    { etiqueta: `Cintura ${m.cintura} cm`, y: mn.yCintura, x: m.mitadCintura + 2.2 },
    { etiqueta: `Cadera ${m.cadera} cm`, y: mn.yCadera, x: m.mitadCadera + 2.4 }
  ];
}

// ───────────── Piezas planas para calandra ─────────────
export interface Pieza { id: string; nombre: string; d: string; w: number; h: number; talla: Talla }

const rect = (pts: P[]) => {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return { x0: Math.min(...xs), y0: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};

// Mueve un contorno a que su esquina superior izquierda sea (0,0)
function normalizar(nombre: string, talla: Talla, pts: P[], curvo = false): Pieza {
  const b = rect(pts);
  const mov = pts.map(([x, y]) => [x - b.x0, y - b.y0] as P);
  const d = curvo ? suave(mov, true) : `M${mov.map(p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join('L')}Z`;
  return { id: `${talla}-${nombre}`, nombre, d, w: r1(b.w), h: r1(b.h), talla };
}

function cuerpoSuperior(t: Talla, frente: boolean, sup: Superior): Pieza {
  const c = CUERPO[t];
  const W = (c.busto + 10) / 2;
  const L = 58 + i(t) * 1.2;
  const hs = c.busto * 0.2 - 2; // medio hombro plano
  const nh = 8.2;
  const drop = frente ? 8.5 : 2.4;
  const prof = 22 + i(t) * 0.6;
  const sl = 4;
  const cx = W / 2;
  const pts: P[] = [[cx - nh, 0], [cx, drop], [cx + nh, 0], [cx + hs, sl], [W - 0.6, prof * 0.55], [W, prof], [W + 0.8, L], [-0.8, L], [0, prof], [0.6, prof * 0.55], [cx - hs, sl]];
  void sup;
  return normalizar(frente ? 'Frente' : 'Espalda', t, pts, true);
}

function manga(t: Talla, larga: boolean): Pieza {
  const c = CUERPO[t];
  const top = c.busto * 0.2 * 2 - 4;
  const largo = larga ? 56 + i(t) * 0.6 : 21;
  const hemW = larga ? top * 0.62 : top * 0.9;
  const pts: P[] = [[(top - hemW) / 2 + hemW, largo], [(top - hemW) / 2, largo], [0, top * 0.18], [top * 0.28, 0], [top * 0.72, 0], [top, top * 0.18]];
  return normalizar('Manga', t, pts, false);
}

function camisola(t: Talla, frente: boolean, enterizo: boolean): Pieza {
  const c = CUERPO[t];
  const W = (c.busto + 8) / 2;
  const L = (enterizo ? 46 : 54) + i(t) * 1.0;
  const tira = 2.6;
  const alto = 20; // alto de la tira sobre el busto
  const cx = W / 2;
  const sx = W * 0.2;
  const e = frente ? 12 : 5;
  const pts: P[] = [[sx, -alto], [sx + tira, -alto], [sx + tira + 0.6, 0], [cx, e], [W - sx - tira - 0.6, 0], [W - sx - tira, -alto], [W - sx, -alto], [W - sx + 0.4, 0], [W, 12], [W + 1.2, L], [-1.2, L], [0, 12], [sx - 0.4, 0]];
  return normalizar(frente ? 'Frente' : 'Espalda', t, pts, false);
}

function pierna(t: Talla, tipo: Inferior, delantera: boolean): Pieza {
  const c = CUERPO[t];
  const wt = (c.cintura + 8) / 4 + 1;
  const ext = (c.cadera + 8) / 4 - wt + 6 + (delantera ? 0 : 2);
  const alza = 26 + i(t) * 0.4;
  const entre = tipo === 'short' ? 10 : tipo === 'capri' ? 42 : 72;
  const hem = alza + entre;
  const anchoHem = tipo === 'short' ? wt + ext + 1 : tipo === 'capri' ? wt + ext - 5 : wt + ext - 9;
  const pts: P[] = [[0, 0], [wt, 0], [wt + 0.8, alza * 0.45], [wt + ext * 0.6, alza * 0.85], [wt + ext, alza], [anchoHem, hem], [0 + (tipo === 'short' ? -1 : 2), hem]];
  return normalizar(delantera ? 'Pierna delantera' : 'Pierna trasera', t, pts, false);
}

// Piezas de UNA prenda de una talla (con la cantidad de cada una)
export function piezasDePrenda(sup: Superior, inf: Inferior, t: Talla): { pieza: Pieza; cantidad: number }[] {
  const out: { pieza: Pieza; cantidad: number }[] = [];
  if (sup === 'camiseta_corta' || sup === 'camiseta_larga') {
    out.push({ pieza: cuerpoSuperior(t, true, sup), cantidad: 1 }, { pieza: cuerpoSuperior(t, false, sup), cantidad: 1 }, { pieza: manga(t, sup === 'camiseta_larga'), cantidad: 2 });
  } else if (sup === 'camisola' || sup === 'enterizo') {
    out.push({ pieza: camisola(t, true, sup === 'enterizo'), cantidad: 1 }, { pieza: camisola(t, false, sup === 'enterizo'), cantidad: 1 });
  }
  const tipo: Inferior = sup === 'enterizo' && inf === 'ninguno' ? 'short' : inf;
  if (tipo !== 'ninguno') out.push({ pieza: pierna(t, tipo, true), cantidad: 2 }, { pieza: pierna(t, tipo, false), cantidad: 2 });
  return out;
}

// ───────────── Acomodo en el rollo ─────────────
export interface Colocada { pieza: Pieza; x: number; y: number }
export interface Hoja { colocadas: Colocada[]; ancho: number; alto: number; piezas: number }

export function acomodar(items: { pieza: Pieza; cantidad: number }[], anchoRollo: number, margen = 2, hueco = 2): Hoja {
  const todas: Pieza[] = [];
  for (const it of items) for (let k = 0; k < it.cantidad; k++) todas.push(it.pieza);
  todas.sort((a, b) => b.h - a.h || b.w - a.w);
  const colocadas: Colocada[] = [];
  let x = margen, y = margen, fila = 0;
  for (const p of todas) {
    if (x + p.w > anchoRollo - margen && x > margen) { x = margen; y += fila + hueco; fila = 0; }
    colocadas.push({ pieza: p, x, y });
    x += p.w + hueco;
    fila = Math.max(fila, p.h);
  }
  return { colocadas, ancho: anchoRollo, alto: y + fila + margen, piezas: todas.length };
}

// Tizada compacta (estimación): rellena huecos y permite girar piezas 90°
export interface ColocadaRot { pieza: Pieza; x: number; y: number; rot: boolean }
export interface HojaCompacta { colocadas: ColocadaRot[]; ancho: number; alto: number; piezas: number }

export function acomodarCompacto(items: { pieza: Pieza; cantidad: number }[], anchoRollo: number, margen = 2, hueco = 4): HojaCompacta {
  const todas: Pieza[] = [];
  for (const it of items) for (let k = 0; k < it.cantidad; k++) todas.push(it.pieza);
  todas.sort((a, b) => b.w * b.h - a.w * a.h);
  const W = Math.floor(anchoRollo - 2 * margen);
  const sky = new Array<number>(W).fill(margen);
  const colocadas: ColocadaRot[] = [];
  let alto = margen;
  for (const p of todas) {
    let mejor: { x: number; y: number; w: number; h: number; rot: boolean; fin: number } | null = null;
    for (const rot of [false, true]) {
      const w = Math.ceil((rot ? p.h : p.w) + 3), h = (rot ? p.w : p.h) + 3;
      if (w > W) continue;
      for (let x = 0; x + w <= W; x++) {
        let y = 0;
        for (let k = x; k < x + w; k++) if (sky[k] > y) y = sky[k];
        const fin = y + h;
        if (!mejor || fin < mejor.fin - 0.01 || (Math.abs(fin - mejor.fin) < 0.01 && y < mejor.y)) mejor = { x, y, w, h, rot, fin };
      }
    }
    if (!mejor) continue;
    for (let k = mejor.x; k < mejor.x + mejor.w; k++) sky[k] = mejor.fin + hueco;
    colocadas.push({ pieza: p, x: mejor.x + margen, y: mejor.y, rot: mejor.rot });
    alto = Math.max(alto, mejor.fin);
  }
  return { colocadas, ancho: anchoRollo, alto: alto + margen, piezas: todas.length };
}

// ───────────── Estampado y dibujo en canvas ─────────────
export interface OpcionesEstampado {
  imagen: HTMLImageElement | null;
  tamanoCm: number; // lado de un "mosaico" del estampado
  modo: 'repetir' | 'ajustar';
  rotar: boolean;
  espejoImg: boolean;
  fondo: string;
}

export function cargarImagen(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('No se pudo leer la imagen')); im.src = src; });
}

// Mosaico del estampado ya rotado/espejado, del tamaño exacto en píxeles
function mosaico(op: OpcionesEstampado, pxPorCm: number, anchoPx?: number, altoPx?: number): HTMLCanvasElement | null {
  if (!op.imagen) return null;
  const im = op.imagen;
  const relacion = im.naturalHeight / im.naturalWidth;
  const w = anchoPx ?? Math.max(2, Math.round(op.tamanoCm * pxPorCm));
  const h = altoPx ?? Math.max(2, Math.round(op.tamanoCm * relacion * pxPorCm));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  if (!x) return null;
  x.fillStyle = op.fondo; x.fillRect(0, 0, w, h);
  x.save();
  if (op.espejoImg) { x.translate(w, 0); x.scale(-1, 1); }
  x.drawImage(im, 0, 0, w, h);
  x.restore();
  if (!op.rotar) return c;
  const r = document.createElement('canvas');
  r.width = h; r.height = w;
  const rx = r.getContext('2d');
  if (!rx) return c;
  rx.translate(h, 0); rx.rotate(Math.PI / 2); rx.drawImage(c, 0, 0);
  return r;
}

export const MAX_PIXELES = 110_000_000;

export function dpiSeguro(ancho: number, alto: number, dpi: number): number {
  const total = (ancho / 2.54) * (alto / 2.54) * dpi * dpi;
  return total > MAX_PIXELES ? Math.max(20, Math.floor(Math.sqrt(MAX_PIXELES / ((ancho / 2.54) * (alto / 2.54))))) : dpi;
}

export function dibujarHoja(hoja: Hoja, op: OpcionesEstampado, dpi: number, opciones: { espejo: boolean; contorno: boolean; etiquetas: boolean; fondoHoja: string }): HTMLCanvasElement {
  const pxCm = dpi / 2.54;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(hoja.ancho * pxCm));
  c.height = Math.max(1, Math.round(hoja.alto * pxCm));
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = opciones.fondoHoja; ctx.fillRect(0, 0, c.width, c.height);
  if (opciones.espejo) { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
  const tile = op.modo === 'repetir' ? mosaico(op, pxCm) : null;
  for (const col of hoja.colocadas) {
    ctx.save();
    ctx.translate(col.x * pxCm, col.y * pxCm);
    const ruta = new Path2D(col.pieza.d);
    ctx.scale(pxCm, pxCm);
    ctx.clip(ruta);
    ctx.scale(1 / pxCm, 1 / pxCm);
    if (op.imagen) {
      if (op.modo === 'repetir' && tile) {
        const pat = ctx.createPattern(tile, 'repeat');
        if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, col.pieza.w * pxCm, col.pieza.h * pxCm); }
      } else {
        const m = mosaico(op, pxCm, Math.round(col.pieza.w * pxCm), Math.round(col.pieza.h * pxCm));
        if (m) ctx.drawImage(m, 0, 0);
      }
    } else { ctx.fillStyle = op.fondo; ctx.fillRect(0, 0, col.pieza.w * pxCm, col.pieza.h * pxCm); }
    ctx.restore();
    if (opciones.contorno) {
      ctx.save();
      ctx.translate(col.x * pxCm, col.y * pxCm); ctx.scale(pxCm, pxCm);
      ctx.lineWidth = Math.max(0.08, 1.2 / pxCm); ctx.strokeStyle = '#111827'; ctx.setLineDash([0.6, 0.4]);
      ctx.stroke(new Path2D(col.pieza.d));
      ctx.restore();
    }
    if (opciones.etiquetas) {
      ctx.save();
      ctx.translate((col.x + col.pieza.w / 2) * pxCm, (col.y + col.pieza.h / 2) * pxCm);
      if (opciones.espejo) ctx.scale(-1, 1);
      ctx.font = `${Math.max(9, 1.4 * pxCm)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(17,24,39,.85)';
      ctx.fillText(`${col.pieza.talla} · ${col.pieza.nombre}`, 0, 0);
      ctx.font = `${Math.max(8, 1.1 * pxCm)}px sans-serif`;
      ctx.fillText(`${col.pieza.w} × ${col.pieza.h} cm`, 0, 1.6 * pxCm);
      ctx.restore();
    }
  }
  return c;
}

// Contornos en SVG (a tamaño real) para plotter o corte
export function svgContornos(hoja: Hoja): string {
  const caminos = hoja.colocadas.map(c => `<g transform="translate(${c.x.toFixed(2)} ${c.y.toFixed(2)})"><path d="${c.pieza.d}" fill="none" stroke="#000" stroke-width="0.1"/><text x="${(c.pieza.w / 2).toFixed(2)}" y="${(c.pieza.h / 2).toFixed(2)}" font-size="1.4" text-anchor="middle" fill="#333">${c.pieza.talla} ${c.pieza.nombre}</text></g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${hoja.ancho}cm" height="${hoja.alto.toFixed(1)}cm" viewBox="0 0 ${hoja.ancho} ${hoja.alto.toFixed(2)}">${caminos}</svg>`;
}

// ───────────── Plantilla propia: el estampado se rellena dentro de las formas de tu plantilla ─────────────
export function rellenarPlantilla(plantilla: HTMLImageElement, op: OpcionesEstampado, anchoRealCm: number, espejo: boolean): HTMLCanvasElement {
  let w = plantilla.naturalWidth, h = plantilla.naturalHeight;
  const k = w * h > MAX_PIXELES ? Math.sqrt(MAX_PIXELES / (w * h)) : 1;
  w = Math.round(w * k); h = Math.round(h * k);
  const pxCm = w / anchoRealCm;

  const base = document.createElement('canvas'); base.width = w; base.height = h;
  const bx = base.getContext('2d', { willReadFrequently: true });
  if (!bx) return base;
  bx.drawImage(plantilla, 0, 0, w, h);

  // Máscara: lo que está DENTRO de las formas. Con fondo transparente se usa la opacidad;
  // si el fondo es blanco, se rellena desde afuera y lo que no se alcanza es "dentro".
  const mascara = document.createElement('canvas'); mascara.width = w; mascara.height = h;
  const mx = mascara.getContext('2d');
  if (!mx) return base;
  const datos = bx.getImageData(0, 0, w, h);
  const px = datos.data;
  const esquinas = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + (w - 1)) * 4];
  const transparente = esquinas.every(e => px[e + 3] < 10);
  const salida = mx.createImageData(w, h);
  if (transparente) {
    for (let p = 0; p < w * h; p++) { const a = px[p * 4 + 3]; salida.data[p * 4 + 3] = a > 16 ? 255 : 0; }
  } else {
    const fuera = new Uint8Array(w * h);
    const esFondo = (p: number) => px[p * 4] > 235 && px[p * 4 + 1] > 235 && px[p * 4 + 2] > 235;
    const pila: number[] = [];
    const meter = (x: number, y: number) => { const p = y * w + x; if (!fuera[p] && esFondo(p)) { fuera[p] = 1; pila.push(p); } };
    for (let x = 0; x < w; x++) { meter(x, 0); meter(x, h - 1); }
    for (let y = 0; y < h; y++) { meter(0, y); meter(w - 1, y); }
    while (pila.length) {
      const p = pila.pop() as number; const x = p % w, y = (p / w) | 0;
      if (x > 0) meter(x - 1, y); if (x < w - 1) meter(x + 1, y); if (y > 0) meter(x, y - 1); if (y < h - 1) meter(x, y + 1);
    }
    for (let p = 0; p < w * h; p++) salida.data[p * 4 + 3] = fuera[p] ? 0 : 255;
  }
  mx.putImageData(salida, 0, 0);

  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const ox = out.getContext('2d');
  if (!ox) return out;
  ox.fillStyle = '#ffffff'; ox.fillRect(0, 0, w, h);

  const capa = document.createElement('canvas'); capa.width = w; capa.height = h;
  const cx = capa.getContext('2d');
  if (!cx) return out;
  if (op.imagen) {
    if (op.modo === 'repetir') {
      const t = mosaico(op, pxCm);
      const pat = t ? cx.createPattern(t, 'repeat') : null;
      if (pat) { cx.fillStyle = pat; cx.fillRect(0, 0, w, h); }
    } else {
      const m = mosaico(op, pxCm, w, h);
      if (m) cx.drawImage(m, 0, 0);
    }
  } else { cx.fillStyle = op.fondo; cx.fillRect(0, 0, w, h); }
  cx.globalCompositeOperation = 'destination-in';
  cx.drawImage(mascara, 0, 0);
  ox.drawImage(capa, 0, 0);
  ox.globalCompositeOperation = 'multiply';
  ox.drawImage(base, 0, 0);

  if (!espejo) return out;
  const esp = document.createElement('canvas'); esp.width = w; esp.height = h;
  const ex = esp.getContext('2d');
  if (!ex) return out;
  ex.translate(w, 0); ex.scale(-1, 1); ex.drawImage(out, 0, 0);
  return esp;
}
