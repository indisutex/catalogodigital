// Digitalizar un molde de papel a partir de una foto: detecta el contorno y lo pasa a centímetros.
export interface Contorno { puntos: { x: number; y: number }[]; ancho: number; alto: number }   // en píxeles de la imagen reducida
export interface MoldeDigital { id: string; nombre: string; d: string; w: number; h: number; cantidad: number }

const MAX_LADO = 900;

export interface Analisis {
  canvas: HTMLCanvasElement;      // imagen reducida
  gris: Uint8ClampedArray;
  ancho: number; alto: number;
  otsu: number;
  oscuroEsMolde: boolean;
}

export function analizarImagen(img: HTMLImageElement): Analisis {
  const k = Math.min(1, MAX_LADO / Math.max(img.naturalWidth, img.naturalHeight));
  const ancho = Math.max(2, Math.round(img.naturalWidth * k)), alto = Math.max(2, Math.round(img.naturalHeight * k));
  const canvas = document.createElement('canvas');
  canvas.width = ancho; canvas.height = alto;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, ancho, alto);
  const d = ctx.getImageData(0, 0, ancho, alto).data;
  const gris = new Uint8ClampedArray(ancho * alto);
  for (let i = 0; i < gris.length; i++) gris[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  // Otsu
  const h = new Array(256).fill(0);
  for (const v of gris) h[v]++;
  const total = gris.length;
  let suma = 0; for (let t = 0; t < 256; t++) suma += t * h[t];
  let sB = 0, wB = 0, mejor = 0, umbral = 128;
  for (let t = 0; t < 256; t++) {
    wB += h[t]; if (!wB) continue;
    const wF = total - wB; if (!wF) break;
    sB += t * h[t];
    const mB = sB / wB, mF = (suma - sB) / wF;
    const v = wB * wF * (mB - mF) * (mB - mF);
    if (v > mejor) { mejor = v; umbral = t; }
  }
  // el fondo es lo que domina el borde de la foto
  let borde = 0, n = 0;
  for (let x = 0; x < ancho; x++) { borde += gris[x] + gris[(alto - 1) * ancho + x]; n += 2; }
  for (let y = 0; y < alto; y++) { borde += gris[y * ancho] + gris[y * ancho + ancho - 1]; n += 2; }
  const fondoClaro = borde / n > umbral;
  return { canvas, gris, ancho, alto, otsu: umbral, oscuroEsMolde: fondoClaro };
}

// Mayor región conectada del molde (se descarta el fondo que toca el borde y las manchas pequeñas)
function mascaraMolde(a: Analisis, umbral: number, invertir: boolean): Uint8Array {
  const { gris, ancho, alto } = a;
  const esMolde = new Uint8Array(ancho * alto);
  const oscuro = a.oscuroEsMolde !== invertir;
  for (let i = 0; i < gris.length; i++) esMolde[i] = (oscuro ? gris[i] <= umbral : gris[i] > umbral) ? 1 : 0;
  const etiqueta = new Int32Array(ancho * alto);
  let mejorId = 0, mejorTam = 0, id = 0;
  const pila: number[] = [];
  for (let s = 0; s < esMolde.length; s++) {
    if (!esMolde[s] || etiqueta[s]) continue;
    id++; let tam = 0; pila.push(s); etiqueta[s] = id;
    while (pila.length) {
      const p = pila.pop()!; tam++;
      const x = p % ancho, y = (p / ancho) | 0;
      if (x > 0 && esMolde[p - 1] && !etiqueta[p - 1]) { etiqueta[p - 1] = id; pila.push(p - 1); }
      if (x < ancho - 1 && esMolde[p + 1] && !etiqueta[p + 1]) { etiqueta[p + 1] = id; pila.push(p + 1); }
      if (y > 0 && esMolde[p - ancho] && !etiqueta[p - ancho]) { etiqueta[p - ancho] = id; pila.push(p - ancho); }
      if (y < alto - 1 && esMolde[p + ancho] && !etiqueta[p + ancho]) { etiqueta[p + ancho] = id; pila.push(p + ancho); }
    }
    if (tam > mejorTam) { mejorTam = tam; mejorId = id; }
  }
  const out = new Uint8Array(ancho * alto);
  if (!mejorId) return out;
  for (let i = 0; i < out.length; i++) out[i] = etiqueta[i] === mejorId ? 1 : 0;
  // rellenar huecos interiores: lo que no se alcanza desde el borde es molde
  const fuera = new Uint8Array(ancho * alto);
  const q: number[] = [];
  const meter = (p: number) => { if (!out[p] && !fuera[p]) { fuera[p] = 1; q.push(p); } };
  for (let x = 0; x < ancho; x++) { meter(x); meter((alto - 1) * ancho + x); }
  for (let y = 0; y < alto; y++) { meter(y * ancho); meter(y * ancho + ancho - 1); }
  while (q.length) {
    const p = q.pop()!; const x = p % ancho, y = (p / ancho) | 0;
    if (x > 0) meter(p - 1); if (x < ancho - 1) meter(p + 1); if (y > 0) meter(p - ancho); if (y < alto - 1) meter(p + ancho);
  }
  for (let i = 0; i < out.length; i++) out[i] = fuera[i] ? 0 : 1;
  return out;
}

// Seguimiento del borde (vecinos de Moore)
function trazar(m: Uint8Array, ancho: number, alto: number): { x: number; y: number }[] {
  let sx = -1, sy = -1;
  for (let i = 0; i < m.length; i++) if (m[i]) { sx = i % ancho; sy = (i / ancho) | 0; break; }
  if (sx < 0) return [];
  const dx = [-1, -1, 0, 1, 1, 1, 0, -1], dy = [0, -1, -1, -1, 0, 1, 1, 1];
  const dentro = (x: number, y: number) => x >= 0 && y >= 0 && x < ancho && y < alto && m[y * ancho + x] === 1;
  const pts: { x: number; y: number }[] = [];
  let x = sx, y = sy, dir = 7;
  const limite = ancho * alto * 4;
  for (let paso = 0; paso < limite; paso++) {
    pts.push({ x, y });
    let hallado = false;
    for (let k = 0; k < 8; k++) {
      const d = (dir + 6 + k) % 8;           // empieza a mirar desde atrás-izquierda
      const nx = x + dx[d], ny = y + dy[d];
      if (dentro(nx, ny)) { x = nx; y = ny; dir = d; hallado = true; break; }
    }
    if (!hallado) break;
    if (x === sx && y === sy && pts.length > 2) break;
  }
  return pts;
}

function simplificar(p: { x: number; y: number }[], eps: number): { x: number; y: number }[] {
  if (p.length < 4) return p;
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1;
  const pila: [number, number][] = [[0, p.length - 1]];
  while (pila.length) {
    const [a, b] = pila.pop()!;
    let mx = 0, mi = -1;
    const A = p[a], B = p[b]; const L = Math.hypot(B.x - A.x, B.y - A.y) || 1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((B.x - A.x) * (A.y - p[i].y) - (A.x - p[i].x) * (B.y - A.y)) / L;
      if (d > mx) { mx = d; mi = i; }
    }
    if (mx > eps && mi > 0) { keep[mi] = 1; pila.push([a, mi], [mi, b]); }
  }
  return p.filter((_, i) => keep[i]);
}

export function detectarContorno(a: Analisis, umbral: number, invertir: boolean): Contorno | null {
  const m = mascaraMolde(a, umbral, invertir);
  const borde = trazar(m, a.ancho, a.alto);
  if (borde.length < 20) return null;
  const puntos = simplificar(borde, 1.4);
  const xs = puntos.map(p => p.x), ys = puntos.map(p => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  if (maxX - minX < 10 || maxY - minY < 10) return null;
  return { puntos, ancho: maxX - minX, alto: maxY - minY };
}

// Pasa el contorno a una pieza en centímetros (esquina superior izquierda en 0,0)
export function aMolde(c: Contorno, anchoRealCm: number, nombre: string, cantidad: number): MoldeDigital {
  const cmPorPx = anchoRealCm / c.ancho;
  const minX = Math.min(...c.puntos.map(p => p.x)), minY = Math.min(...c.puntos.map(p => p.y));
  const d = c.puntos.map((p, i) => `${i ? 'L' : 'M'}${((p.x - minX) * cmPorPx).toFixed(2)} ${((p.y - minY) * cmPorPx).toFixed(2)}`).join(' ') + ' Z';
  return { id: 'mold_' + Math.random().toString(36).slice(2, 8), nombre: nombre || 'Molde', d, w: anchoRealCm, h: c.alto * cmPorPx, cantidad: Math.max(1, Math.floor(cantidad)) };
}

export function cargarArchivo(f: File): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(f);
    const im = new Image();
    im.onload = () => { res(im); };
    im.onerror = () => rej(new Error('No se pudo abrir la imagen'));
    im.src = url;
  });
}
