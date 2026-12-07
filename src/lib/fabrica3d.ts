// Visor 3D de Fábrica: cuerpo y prendas se construyen a partir de las medidas reales (cm) de cada talla.
// Cada "anillo" es una sección elíptica del cuerpo a cierta altura; la superficie sale de unir los anillos.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CUERPO } from './fabrica';
import type { Talla, Superior, Inferior, OpcionesEstampado } from './fabrica';

interface Anillo { y: number; cx: number; cz: number; a: number; b: number }
interface OpcionesUV { tileW?: number; tileH?: number; fit?: boolean; y0?: number; y1?: number }

const SEG = 56;
const TONOS = { clara: '#f0c8aa', media: '#d9a47f', oscura: '#8a5a3c' } as const;
export type Tono = keyof typeof TONOS;

const k = (r: number) => 3 * (1 + r) - Math.sqrt((3 + r) * (1 + 3 * r));
// semieje "a" de una elipse con perímetro p y proporción r = b/a
const semieje = (p: number, r: number) => p / (Math.PI * k(r));
const perimetro = (a: number, b: number) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
const mezcla = (x: number, y: number, t: number) => x + (y - x) * t;

function anilloCirc(y: number, circ: number, r: number, cx = 0, cz = 0): Anillo {
  const a = semieje(circ, r);
  return { y, cx, cz, a, b: a * r };
}

// Une los anillos en una superficie suave. UV: u = vuelta (en cm si hay tile), v = altura.
function loft(anillos: Anillo[], uv: OpcionesUV = {}): THREE.BufferGeometry {
  const n = anillos.length;
  const pos: number[] = [], uvs: number[] = [], idx: number[] = [];
  const y0 = uv.y0 ?? anillos[0].y, y1 = uv.y1 ?? anillos[n - 1].y;
  for (let i = 0; i < n; i++) {
    const r = anillos[i];
    const circ = perimetro(Math.max(r.a, 0.01), Math.max(r.b, 0.01));
    for (let j = 0; j <= SEG; j++) {
      const t = j / SEG, th = t * Math.PI * 2;
      pos.push(r.cx + r.a * Math.sin(th), r.y, r.cz + r.b * Math.cos(th));
      if (uv.fit) uvs.push(t, (r.y - y0) / Math.max(y1 - y0, 0.001));
      else uvs.push((t * circ) / (uv.tileW || 20), r.y / (uv.tileH || 20));
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < SEG; j++) {
      const a = i * (SEG + 1) + j, b = a + 1, c = a + SEG + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // costura: promediar la normal del primer y último vértice de cada anillo
  const nr = g.getAttribute('normal') as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) {
    const p = i * (SEG + 1), q = p + SEG;
    const x = (nr.getX(p) + nr.getX(q)) / 2, y = (nr.getY(p) + nr.getY(q)) / 2, z = (nr.getZ(p) + nr.getZ(q)) / 2;
    const l = Math.hypot(x, y, z) || 1;
    nr.setXYZ(p, x / l, y / l, z / l); nr.setXYZ(q, x / l, y / l, z / l);
  }
  return g;
}

// ───────────── Cuerpo ─────────────
function datos(t: Talla) {
  const c = CUERPO[t];
  const H = c.altura;
  const hombro = c.busto * 0.2;
  const torso: Anillo[] = [
    anilloCirc(0.535 * H, c.cadera * 0.97, 0.74, 0, -0.5),
    anilloCirc(0.56 * H, c.cadera, 0.74, 0, -0.8),
    anilloCirc(0.60 * H, mezcla(c.cadera, c.cintura, 0.55), 0.72, 0, -0.3),
    anilloCirc(0.635 * H, c.cintura, 0.70, 0, 0),
    anilloCirc(0.69 * H, c.busto * 0.92, 0.68, 0, 0.4),
    anilloCirc(0.718 * H, c.busto, 0.70, 0, 0.9),
    anilloCirc(0.76 * H, c.busto * 0.97, 0.66, 0, 0.2),
    { y: 0.805 * H, cx: 0, cz: -0.4, a: hombro * 0.9, b: 6.8 },
    { y: 0.826 * H, cx: 0, cz: -0.2, a: hombro * 0.5, b: 6.4 },
    { y: 0.84 * H, cx: 0, cz: 0.2, a: 6.2, b: 5.8 },
    { y: 0.86 * H, cx: 0, cz: 0.3, a: 5.2, b: 5.0 },
    { y: 0.888 * H, cx: 0, cz: 0.4, a: 5.0, b: 4.8 }
  ];
  const aCad = torso[1].a;
  const cxP = aCad * 0.5;
  const pierna: Anillo[] = [
    { y: 0.03 * H, cx: cxP - 1.0, cz: 0.8, a: semieje(20, 1), b: semieje(20, 1) },
    { y: 0.09 * H, cx: cxP - 0.8, cz: 0, a: semieje(23, 1), b: semieje(23, 1) },
    { y: 0.19 * H, cx: cxP - 0.6, cz: -1.0, a: semieje(c.cadera * 0.37, 1), b: semieje(c.cadera * 0.37, 1) },
    { y: 0.285 * H, cx: cxP - 0.3, cz: 0, a: semieje(c.cadera * 0.39, 1), b: semieje(c.cadera * 0.39, 1) },
    { y: 0.38 * H, cx: cxP, cz: 0, a: semieje(c.cadera * 0.52, 1), b: semieje(c.cadera * 0.52, 1) },
    { y: 0.47 * H, cx: cxP + 0.1, cz: -0.2, a: semieje(c.cadera * 0.58, 1), b: semieje(c.cadera * 0.6, 1) },
    { y: 0.545 * H, cx: cxP, cz: -0.5, a: semieje(c.cadera * 0.6, 1), b: semieje(c.cadera * 0.64, 1) }
  ];
  // brazo: y negativa hacia abajo desde el hombro (cm)
  const brazo: Anillo[] = [
    { y: -50, cx: 0, cz: 0.2, a: semieje(15.5, 1), b: semieje(15.5, 1) },
    { y: -40, cx: 0, cz: 0.2, a: semieje(19.5, 1), b: semieje(19.5, 1) },
    { y: -28, cx: 0, cz: 0, a: semieje(23, 1), b: semieje(23, 1) },
    { y: -18, cx: 0, cz: 0, a: semieje(26.5, 1), b: semieje(26.5, 1) },
    { y: -6, cx: 0, cz: 0, a: semieje(28.5, 1), b: semieje(28.5, 1) },
    { y: 0, cx: 0, cz: 0, a: semieje(24, 1), b: semieje(24, 1) }
  ];
  return { c, H, hombro, torso, pierna, brazo, cxP };
}

// Valor de un anillo del torso a cualquier altura (interpolado)
function muestraTorso(torso: Anillo[], y: number): Anillo {
  if (y <= torso[0].y) return { ...torso[0], y };
  for (let i = 0; i < torso.length - 1; i++) {
    const p = torso[i], q = torso[i + 1];
    if (y <= q.y) {
      const t = (y - p.y) / (q.y - p.y);
      return { y, cx: mezcla(p.cx, q.cx, t), cz: mezcla(p.cz, q.cz, t), a: mezcla(p.a, q.a, t), b: mezcla(p.b, q.b, t) };
    }
  }
  return { ...torso[torso.length - 1], y };
}
function muestraPierna(pierna: Anillo[], y: number): Anillo {
  if (y <= pierna[0].y) return { ...pierna[0], y };
  for (let i = 0; i < pierna.length - 1; i++) {
    const p = pierna[i], q = pierna[i + 1];
    if (y <= q.y) {
      const t = (y - p.y) / (q.y - p.y);
      return { y, cx: mezcla(p.cx, q.cx, t), cz: mezcla(p.cz, q.cz, t), a: mezcla(p.a, q.a, t), b: mezcla(p.b, q.b, t) };
    }
  }
  return { ...pierna[pierna.length - 1], y };
}
const crece = (r: Anillo, e: number): Anillo => ({ ...r, a: r.a + e, b: r.b + e });
const pasos = (desde: number, hasta: number, cada: number) => {
  const out: number[] = [];
  const n = Math.max(2, Math.ceil(Math.abs(hasta - desde) / cada));
  for (let i = 0; i <= n; i++) out.push(mezcla(desde, hasta, i / n));
  return out;
};

export interface EstadoVisor {
  talla: Talla; sup: Superior; inf: Inferior; op: OpcionesEstampado; medidas: boolean; tono: Tono; girar: boolean;
}

export class Visor3D {
  private renderer: THREE.WebGLRenderer;
  private escena = new THREE.Scene();
  private camara: THREE.PerspectiveCamera;
  private controles: OrbitControls;
  private cuerpo = new THREE.Group();
  private ropa = new THREE.Group();
  private extras = new THREE.Group();
  private etiquetas: { el: HTMLDivElement; p: THREE.Vector3 }[] = [];
  private raf = 0;
  private obs: ResizeObserver;
  private ultimaAltura = 168;
  private texturaTela: THREE.Texture | null = null;
  private modelo: THREE.Group | null = null;
  private modeloAltura = 1;
  private aplicarTodo = false;
  private materialesOriginales = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();

  private cont: HTMLElement;

  alFallar?: (msg: string) => void;

  constructor(cont: HTMLElement) {
    this.cont = cont;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    cont.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;';
    cont.style.position = 'relative';

    try {
      const pm = new THREE.PMREMGenerator(this.renderer);
      this.escena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
      pm.dispose();
    } catch { /* GPU sin soporte: se usa solo la luz directa */ }

    const sol = new THREE.DirectionalLight(0xffffff, 1.6);
    sol.position.set(60, 190, 120);
    sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024);
    Object.assign(sol.shadow.camera, { left: -120, right: 120, top: 200, bottom: -20, near: 10, far: 500 });
    sol.shadow.bias = -0.0004;
    this.escena.add(sol);
    const relleno = new THREE.DirectionalLight(0xffe6f2, 0.5);
    relleno.position.set(-120, 90, 60);
    this.escena.add(relleno);
    this.escena.add(new THREE.HemisphereLight(0xffffff, 0xe9d5ff, 0.45));

    const suelo = new THREE.Mesh(new THREE.CircleGeometry(70, 64), new THREE.ShadowMaterial({ opacity: 0.18 }));
    suelo.rotation.x = -Math.PI / 2;
    suelo.receiveShadow = true;
    this.escena.add(suelo);

    this.camara = new THREE.PerspectiveCamera(30, 1, 5, 1200);
    this.camara.position.set(0, 100, 420);
    this.controles = new OrbitControls(this.camara, this.renderer.domElement);
    this.controles.enableDamping = true;
    this.controles.dampingFactor = 0.08;
    this.controles.target.set(0, 90, 0);
    this.controles.minDistance = 110;
    this.controles.maxDistance = 640;
    this.controles.maxPolarAngle = Math.PI * 0.52;
    this.controles.autoRotateSpeed = 1.4;
    this.controles.screenSpacePanning = true;

    this.escena.add(this.cuerpo, this.ropa, this.extras);
    this.obs = new ResizeObserver(() => this.ajustar());
    this.obs.observe(cont);
    this.ajustar();
    const bucle = () => {
      this.raf = requestAnimationFrame(bucle);
      try {
        this.controles.update();
        this.renderer.render(this.escena, this.camara);
        this.ubicarEtiquetas();
      } catch (e) { cancelAnimationFrame(this.raf); console.error(e); this.alFallar?.(e instanceof Error ? e.message : 'error'); }
    };
    bucle();
  }

  private ajustar() {
    const w = Math.max(this.cont.clientWidth, 10), h = Math.max(this.cont.clientHeight, 10);
    this.renderer.setSize(w, h, false);
    this.camara.aspect = w / h;
    this.camara.updateProjectionMatrix();
  }

  private limpiar(g: THREE.Group) {
    for (const o of [...g.children]) {
      g.remove(o);
      o.traverse(x => {
        const m = x as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach(q => q.dispose()); else mat?.dispose();
      });
    }
  }

  actualizar(e: EstadoVisor) {
    const d = datos(e.talla);
    this.ultimaAltura = d.H;
    this.limpiar(this.cuerpo); this.limpiar(this.ropa); this.limpiar(this.extras);
    this.etiquetas.forEach(x => x.el.remove()); this.etiquetas = [];
    this.controles.target.y = d.H * 0.52;
    this.controles.autoRotate = e.girar;
    if (this.modelo) {
      this.colocarModelo(d, e);
      if (e.medidas) this.construirMedidas(d);
      return;
    }
    if (this.modelo === null && this.escena.children.includes(this.modeloGrupo)) this.escena.remove(this.modeloGrupo);
    this.construirCuerpo(d, e.tono);
    this.construirRopa(d, e);
    if (e.medidas) this.construirMedidas(d);
  }

  private modeloGrupo = new THREE.Group();

  tieneModelo() { return this.modelo !== null; }
  configurarModelo(aplicarTodo: boolean) { this.aplicarTodo = aplicarTodo; }

  // Carga un modelo 3D propio (.glb): cuerpo, o cuerpo con la ropa ya puesta
  async cargarModelo(buf: ArrayBuffer, ext = 'glb'): Promise<void> {
    let raiz: THREE.Object3D;
    if (ext === 'obj') {
      const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js');
      raiz = new OBJLoader().parse(new TextDecoder().decode(buf));
      raiz.traverse(o => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          const sinNormales = !m.geometry.getAttribute('normal');
          if (sinNormales) m.geometry.computeVertexNormals();
          m.material = new THREE.MeshStandardMaterial({ color: '#e8b896', roughness: 0.6, metalness: 0, side: THREE.DoubleSide });
        }
      });
    } else if (ext === 'fbx') {
      const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js');
      raiz = new FBXLoader().parse(buf, '');
    } else {
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const gltf = await new Promise<{ scene: THREE.Group }>((res, rej) => new GLTFLoader().parse(buf, '', res as (g: unknown) => void, rej));
      raiz = gltf.scene;
    }
    const caja = new THREE.Box3().setFromObject(raiz);
    const tam = caja.getSize(new THREE.Vector3());
    if (!Number.isFinite(tam.y) || tam.y <= 0.0001) throw new Error('El archivo no tiene un modelo visible');
    this.quitarModelo();
    raiz.position.set(-(caja.min.x + caja.max.x) / 2, -caja.min.y, -(caja.min.z + caja.max.z) / 2);
    const g = new THREE.Group();
    g.add(raiz);
    g.traverse(o => {
      const m = o as THREE.Mesh;
      if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; this.materialesOriginales.set(m, m.material); }
    });
    this.modeloAltura = tam.y;
    this.modelo = g;
    this.modeloGrupo = g;
  }

  quitarModelo() {
    if (this.modelo) this.escena.remove(this.modelo);
    this.materialesOriginales.clear();
    this.modelo = null;
    this.modeloGrupo = new THREE.Group();
  }

  private colocarModelo(d: ReturnType<typeof datos>, e: EstadoVisor) {
    if (!this.modelo) return;
    if (!this.escena.children.includes(this.modelo)) this.escena.add(this.modelo);
    const k = d.H / this.modeloAltura;
    this.modelo.scale.setScalar(k);
    const t = this.texturas(e.op);
    if (t.map && e.op.modo === 'repetir') t.map.repeat.set((d.H * 0.45) / t.tileW, (d.H * 0.45) / t.tileH);
    const esRopa = /prenda|ropa|cloth|garment|dress|shirt|top|pant|short|skirt|outfit|jacket|fabric|tela/i;
    this.modelo.traverse(o => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const orig = this.materialesOriginales.get(m);
      if (!orig) return;
      const aplica = (mt: THREE.Material) => {
        const nombre = `${mt.name} ${m.name}`;
        if (!t.map || !(this.aplicarTodo || esRopa.test(nombre))) return mt;
        const c = (mt as THREE.MeshStandardMaterial).clone();
        c.map = t.map;
        c.color = new THREE.Color('#ffffff');
        c.needsUpdate = true;
        return c;
      };
      m.material = Array.isArray(orig) ? orig.map(aplica) : aplica(orig);
    });
  }

  private matPiel(tono: Tono) {
    return new THREE.MeshPhysicalMaterial({ color: TONOS[tono], roughness: 0.55, metalness: 0, sheen: 0.6, sheenColor: new THREE.Color('#ffb59a'), sheenRoughness: 0.6, clearcoat: 0.08, clearcoatRoughness: 0.6 });
  }

  private construirCuerpo(d: ReturnType<typeof datos>, tono: Tono) {
    const piel = this.matPiel(tono);
    const malla = (g: THREE.BufferGeometry, m: THREE.Material = piel) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
    this.cuerpo.add(malla(loft(d.torso)));
    for (const s of [1, -1]) {
      const pg = loft(d.pierna.map(r => ({ ...r, cx: r.cx * s })));
      this.cuerpo.add(malla(pg));
      // pie
      const pie = malla(new THREE.SphereGeometry(1, 24, 16), piel);
      pie.scale.set(4.4, 3.2, 11);
      pie.position.set(d.pierna[0].cx * s, 2.4, 6.2);
      this.cuerpo.add(pie);
      // brazo con el hombro como pivote
      const grupo = new THREE.Group();
      grupo.position.set((d.hombro - 1.2) * s, 0.795 * d.H, -0.2);
      grupo.rotation.z = -0.2 * s;
      grupo.add(malla(loft(d.brazo)));
      const mano = malla(new THREE.SphereGeometry(1, 24, 16), piel);
      mano.scale.set(3.4, 8.2, 1.9);
      mano.position.set(0, -57, 0.2);
      grupo.add(mano);
      this.cuerpo.add(grupo);
    }
    // cabeza, cara y cabello
    const cab = malla(new THREE.SphereGeometry(1, 48, 36), piel);
    cab.scale.set(8.6, 11, 9.6);
    cab.position.set(0, d.H - 11, 0.4);
    this.cuerpo.add(cab);
    const matOjo = new THREE.MeshStandardMaterial({ color: '#2b1b14', roughness: 0.3 });
    for (const s of [1, -1]) {
      const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 10), matOjo);
      ojo.scale.set(1.2, 0.7, 0.6);
      ojo.position.set(3.3 * s, d.H - 9.6, 9.6);
      this.cuerpo.add(ojo);
    }
    const labio = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshStandardMaterial({ color: '#b4574a', roughness: 0.4 }));
    labio.scale.set(2.2, 0.55, 0.7);
    labio.position.set(0, d.H - 15.6, 9.7);
    this.cuerpo.add(labio);
    const pelo = new THREE.MeshStandardMaterial({ color: '#3a2216', roughness: 0.5 });
    const gorro = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32, Math.PI / 2 + 1.0, Math.PI * 2 - 2.0, 0, Math.PI * 0.78), pelo);
    gorro.scale.set(9.3, 11.6, 10.4);
    gorro.position.set(0, d.H - 10.6, 0.2);
    gorro.castShadow = true;
    this.cuerpo.add(gorro);
    const flequillo = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.32), pelo);
    flequillo.scale.set(9.5, 11.8, 10.6);
    flequillo.position.set(0, d.H - 10.4, 0.5);
    flequillo.rotation.x = 0.12;
    this.cuerpo.add(flequillo);
    const larga = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), pelo);
    larga.scale.set(10.4, 21, 5.2);
    larga.position.set(0, d.H * 0.8, -6.2);
    larga.castShadow = true;
    this.cuerpo.add(larga);
  }

  // Textura de la tela: el diseño en su tamaño real (cm) o ajustado
  private texturas(op: OpcionesEstampado) {
    this.texturaTela?.dispose();
    this.texturaTela = null;
    if (!op.imagen) return { map: null as THREE.Texture | null, tileW: 20, tileH: 20, fit: false };
    const im = op.imagen;
    const rel = im.naturalHeight / im.naturalWidth;
    const lado = 1024;
    const c = document.createElement('canvas');
    const w = op.modo === 'repetir' ? lado : Math.min(2048, im.naturalWidth);
    const h = op.modo === 'repetir' ? Math.max(8, Math.round(lado * rel)) : Math.min(2048, im.naturalHeight);
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    if (!x) return { map: null, tileW: 20, tileH: 20, fit: false };
    x.fillStyle = op.fondo; x.fillRect(0, 0, w, h);
    x.save();
    if (op.espejoImg) { x.translate(w, 0); x.scale(-1, 1); }
    x.drawImage(im, 0, 0, w, h);
    x.restore();
    let src = c;
    if (op.rotar) {
      const r = document.createElement('canvas'); r.width = h; r.height = w;
      const rx = r.getContext('2d');
      if (rx) { rx.translate(h, 0); rx.rotate(Math.PI / 2); rx.drawImage(c, 0, 0); src = r; }
    }
    const tex = new THREE.CanvasTexture(src);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.wrapS = tex.wrapT = op.modo === 'repetir' ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    this.texturaTela = tex;
    const tileW = op.rotar ? op.tamanoCm * rel : op.tamanoCm;
    const tileH = op.rotar ? op.tamanoCm : op.tamanoCm * rel;
    return { map: tex, tileW, tileH, fit: op.modo === 'ajustar' };
  }

  private telaBump(): THREE.Texture {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d') as CanvasRenderingContext2D;
    x.fillStyle = '#808080'; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 128; i += 2) { x.fillStyle = i % 4 === 0 ? '#9a9a9a' : '#707070'; x.fillRect(i, 0, 1, 128); x.fillRect(0, i, 128, 1); }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(60, 90);
    return t;
  }

  private construirRopa(d: ReturnType<typeof datos>, e: EstadoVisor) {
    const { H, torso, pierna, c } = d;
    const t = this.texturas(e.op);
    const bump = this.telaBump();
    const mat = new THREE.MeshStandardMaterial({
      color: t.map ? '#ffffff' : e.op.fondo, map: t.map, roughness: 0.82, metalness: 0, side: THREE.DoubleSide,
      bumpMap: bump, bumpScale: 0.35
    });
    const pieza = (g: THREE.BufferGeometry, padre: THREE.Object3D = this.ropa) => { const o = new THREE.Mesh(g, mat); o.castShadow = true; o.receiveShadow = true; padre.add(o); return o; };
    const uv = (y0: number, y1: number): OpcionesUV => ({ tileW: t.tileW, tileH: t.tileH, fit: t.fit, y0, y1 });
    const i = TALLAS_INDICE(e.talla);

    const tipoInf: Inferior = e.sup === 'enterizo' && e.inf === 'ninguno' ? 'short' : e.inf;
    const cuerpoSup = e.sup === 'camiseta_corta' || e.sup === 'camiseta_larga';

    // ── Parte de arriba ──
    if (cuerpoSup || e.sup === 'camisola' || e.sup === 'enterizo') {
      const yTop = cuerpoSup ? 0.848 * H : 0.742 * H;
      let yHem = cuerpoSup ? 0.84 * H - (58 + i * 1.2) : 0.84 * H - (e.sup === 'enterizo' ? 0 : 56 + i * 1.0);
      if (e.sup === 'enterizo') yHem = 0.6 * H;
      const ease = cuerpoSup ? 1.4 : 0.5;
      const ys = pasos(yTop, yHem, 3);
      const rings = ys.map(y => {
        const r = crece(muestraTorso(torso, y), ease);
        // las camisetas caen un poco más sueltas hacia el dobladillo
        const holgura = cuerpoSup ? Math.max(0, (0.6 * H - y) / H) * 4 : 0;
        return { ...r, a: r.a + holgura, b: r.b + holgura * 0.8 };
      }).reverse();
      pieza(loft(rings, uv(yHem, yTop)));
      if (cuerpoSup) {
        // mangas sobre el brazo (con el mismo pivote que el brazo)
        for (const s of [1, -1]) {
          const largo = e.sup === 'camiseta_larga' ? 50 : 21;
          const g = new THREE.Group();
          g.position.set((d.hombro - 1.2) * s, 0.795 * H, -0.2);
          g.rotation.z = -0.2 * s;
          const rs: Anillo[] = [];
          for (const yy of pasos(-largo, 2, 3)) {
            const base = d.brazo.reduce((p, q) => (Math.abs(q.y - yy) < Math.abs(p.y - yy) ? q : p));
            const ia = d.brazo.findIndex(q => q.y >= yy);
            const lo = d.brazo[Math.max(0, ia - 1)], hi = d.brazo[Math.max(0, ia)];
            const tt = hi.y === lo.y ? 0 : (yy - lo.y) / (hi.y - lo.y);
            const a = mezcla(lo.a, hi.a, tt) || base.a;
            rs.push({ y: yy, cx: 0, cz: 0, a: a + 1.3 + (yy > -8 ? 0.8 : 0), b: a + 1.3 + (yy > -8 ? 0.8 : 0) });
          }
          pieza(loft(rs, uv(-largo, 2)), g);
          this.ropa.add(g);
        }
      } else {
        // tiras
        for (const s of [1, -1]) {
          const pts = [
            new THREE.Vector3(8.4 * s, yTop - 1, 8.2),
            new THREE.Vector3(7.6 * s, 0.8 * H, 7.6),
            new THREE.Vector3(7.8 * s, 0.845 * H, 1.2),
            new THREE.Vector3(8.0 * s, 0.8 * H, -6.6),
            new THREE.Vector3(8.2 * s, yTop - 1, -7.8)
          ];
          const tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 1.3, 8, false);
          const m = pieza(tubo);
          m.scale.z = 1;
        }
      }
    }

    // ── Parte de abajo ──
    if (tipoInf !== 'ninguno') {
      const crotch = 0.47 * H;
      const inseam = tipoInf === 'short' ? 10 : tipoInf === 'capri' ? 42 : 72;
      const yHem = Math.max(2, crotch - inseam);
      const yWaist = 0.655 * H;
      const ease = 0.7;
      for (const s of [1, -1]) {
        const rs: Anillo[] = [];
        for (const y of pasos(yWaist, yHem, 3)) {
          const banda = 0.54 * H, bajo = 0.47 * H;
          const tr = muestraTorso(torso, Math.min(y, 0.888 * H));
          const lg = muestraPierna(pierna, y);
          const ancho: Anillo = { y, cx: (tr.a / 2) * s, cz: tr.cz, a: tr.a / 2 + ease, b: tr.b + ease };
          const pie: Anillo = { y, cx: lg.cx * s, cz: lg.cz, a: lg.a + ease, b: lg.b + ease };
          let r: Anillo;
          if (y >= banda) r = ancho;
          else if (y <= bajo) r = pie;
          else {
            const w = (y - bajo) / (banda - bajo);
            r = { y, cx: mezcla(pie.cx, ancho.cx, w), cz: mezcla(pie.cz, ancho.cz, w), a: mezcla(pie.a, ancho.a, w), b: mezcla(pie.b, ancho.b, w) };
          }
          // los pantalones largos se abren un poco en el tobillo
          if (tipoInf === 'largo' && y < 0.3 * H) { const f = (0.3 * H - y) / (0.3 * H); r = { ...r, a: r.a + f * 1.6, b: r.b + f * 1.6 }; }
          rs.push(r);
        }
        pieza(loft(rs.reverse(), uv(yHem, yWaist)));
      }
      void c;
    }
  }

  private construirMedidas(d: ReturnType<typeof datos>) {
    const mat = new THREE.LineBasicMaterial({ color: '#db2777' });
    const lista: [string, Anillo, number][] = [
      [`Busto ${d.c.busto} cm`, d.torso[5], 4],
      [`Cintura ${d.c.cintura} cm`, d.torso[3], 4],
      [`Cadera ${d.c.cadera} cm`, d.torso[1], 4]
    ];
    for (const [txt, r, ex] of lista) {
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j <= 64; j++) { const th = (j / 64) * Math.PI * 2; pts.push(new THREE.Vector3(r.cx + (r.a + ex * 0.4) * Math.sin(th), r.y, r.cz + (r.b + ex * 0.4) * Math.cos(th))); }
      this.extras.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
      const el = document.createElement('div');
      el.textContent = txt;
      el.style.cssText = 'position:absolute;pointer-events:none;font:500 11px system-ui,sans-serif;color:#be185d;background:rgba(255,255,255,.92);border:1px solid #fbcfe8;border-radius:99px;padding:2px 9px;white-space:nowrap;transform:translate(8px,-50%);';
      this.cont.appendChild(el);
      this.etiquetas.push({ el, p: new THREE.Vector3(r.cx + r.a + ex, r.y, r.cz) });
    }
    const alto = document.createElement('div');
    alto.textContent = `Estatura ${d.H} cm`;
    alto.style.cssText = 'position:absolute;pointer-events:none;font:500 11px system-ui,sans-serif;color:#4338ca;background:rgba(255,255,255,.92);border:1px solid #c7d2fe;border-radius:99px;padding:2px 9px;white-space:nowrap;transform:translate(6px,-50%);';
    this.cont.appendChild(alto);
    this.etiquetas.push({ el: alto, p: new THREE.Vector3(-36, d.H * 0.97, 0) });
    const lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-36, 0, 0), new THREE.Vector3(-36, d.H, 0)]), new THREE.LineBasicMaterial({ color: '#4f46e5' }));
    this.extras.add(lin);
  }

  private ubicarEtiquetas() {
    if (this.etiquetas.length === 0) return;
    const w = this.cont.clientWidth, h = this.cont.clientHeight;
    for (const { el, p } of this.etiquetas) {
      const v = p.clone().project(this.camara);
      const oculto = v.z > 1;
      el.style.display = oculto ? 'none' : 'block';
      el.style.left = `${((v.x + 1) / 2) * w}px`;
      el.style.top = `${((1 - v.y) / 2) * h}px`;
    }
  }

  vistaFrontal() {
    this.camara.position.set(0, this.ultimaAltura * 0.6, 420);
    this.controles.target.set(0, this.ultimaAltura * 0.52, 0);
  }

  foto(): string { this.renderer.render(this.escena, this.camara); return this.renderer.domElement.toDataURL('image/png'); }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.obs.disconnect();
    this.etiquetas.forEach(x => x.el.remove());
    this.limpiar(this.cuerpo); this.limpiar(this.ropa); this.limpiar(this.extras);
    this.texturaTela?.dispose();
    this.quitarModelo();
    this.controles.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

const ORDEN_TALLAS: Talla[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
function TALLAS_INDICE(t: Talla) { return ORDEN_TALLAS.indexOf(t); }
