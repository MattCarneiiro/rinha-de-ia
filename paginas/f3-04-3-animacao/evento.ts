/**
 * Gera, de forma determinística, uma "foto de câmara de bolhas" para cada projeto.
 * Roda no servidor (frontmatter do Astro): a mesma semente sempre dá o mesmo desenho.
 *
 * Física simplificada: partículas carregadas descrevem arcos num campo magnético,
 * perdem energia (o raio diminui e o arco vira espiral) e sofrem pequenos desvios.
 */

export interface Traco {
  id: string;
  d: string;
  /** Comprimento do caminho, nas unidades do viewBox (para o desenho progressivo). */
  comp: number;
  /** Quando começa a aparecer (s). */
  atraso: number;
  /** Quanto tempo leva para aparecer (s). */
  dur: number;
  tipo: 'feixe' | 'carga' | 'espiral';
}

export interface Neutro {
  d: string;
  atraso: number;
}

export interface Vertice {
  x: number;
  y: number;
  atraso: number;
}

export interface Evento {
  id: string;
  largura: number;
  altura: number;
  tracos: Traco[];
  neutros: Neutro[];
  vertices: Vertice[];
  fiduciais: { x: number; y: number }[];
  /** Duração total do desenho (s). */
  total: number;
}

export interface OpcoesEvento {
  id: string;
  semente: string;
  /** Quantas partículas saem do vértice principal. */
  prongs: number;
  /** Intensidade do campo (0.6 a 1.4 fica bonito). */
  campo: number;
  /** Raios delta extras (pequenas espirais ao longo dos traços). */
  deltas: number;
}

const W = 800;
const H = 560;
const R0 = 230; // raio, em px, de uma partícula com p = 1 num campo B = 1
const VEL_FEIXE = 1100; // px/s
const VEL = 720; // px/s

function hash(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function aleatorio(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Ponto = [number, number];

interface Particula {
  x: number;
  y: number;
  ang: number;
  p: number;
  q: number;
  perda: number;
  espalha: number;
  max?: number;
}

function integrar(r: () => number, part: Particula, B: number): Ponto[] {
  let { x, y, ang, p } = part;
  const pts: Ponto[] = [[x, y]];
  let comp = 0;
  const max = part.max ?? 2600;
  while (comp < max) {
    const raio = B > 0 ? (R0 * p) / B : 1e9;
    const passo = Math.max(1.2, Math.min(7, raio * 0.16));
    ang += (part.q * passo) / raio + ((r() - 0.5) * part.espalha * Math.sqrt(passo)) / Math.max(p, 0.25);
    x += Math.cos(ang) * passo;
    y += Math.sin(ang) * passo;
    comp += passo;
    pts.push([x, y]);
    p *= 1 - part.perda * passo;
    if (p < 0.03) break;
    if (x < -24 || x > W + 24 || y < -24 || y > H + 24) break;
  }
  return pts;
}

/** Ramer-Douglas-Peucker: tira pontos que não mudam o desenho. */
function simplificar(pts: Ponto[], tol: number): Ponto[] {
  if (pts.length < 3) return pts;
  const manter = new Uint8Array(pts.length);
  manter[0] = 1;
  manter[pts.length - 1] = 1;
  const pilha: [number, number][] = [[0, pts.length - 1]];
  while (pilha.length) {
    const [a, b] = pilha.pop()!;
    const [ax, ay] = pts[a]!;
    const [bx, by] = pts[b]!;
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    let maior = 0;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = pts[i]!;
      const dist = Math.abs(dy * px - dx * py + bx * ay - by * ax) / len;
      if (dist > maior) {
        maior = dist;
        idx = i;
      }
    }
    if (maior > tol && idx > 0) {
      manter[idx] = 1;
      pilha.push([a, idx], [idx, b]);
    }
  }
  return pts.filter((_, i) => manter[i]);
}

function n(v: number): string {
  return String(Math.round(v * 10) / 10);
}

function caminho(pts: Ponto[]): { d: string; comp: number } {
  const s = simplificar(pts, 0.35);
  let d = `M${n(s[0]![0])} ${n(s[0]![1])}`;
  let comp = 0;
  let [px, py] = s[0]!;
  for (let i = 1; i < s.length; i++) {
    const [x, y] = s[i]!;
    // Coordenadas relativas arredondadas: acumula o arredondamento para não "andar".
    const rx = Math.round((x - px) * 10) / 10;
    const ry = Math.round((y - py) * 10) / 10;
    d += `l${rx} ${ry}`;
    comp += Math.hypot(rx, ry);
    px += rx;
    py += ry;
  }
  return { d, comp: Math.round(comp * 10) / 10 };
}

function comprimento(pts: Ponto[]): number {
  let c = 0;
  for (let i = 1; i < pts.length; i++) c += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]);
  return c;
}

export function gerarEvento(o: OpcoesEvento): Evento {
  const r = aleatorio(hash(o.semente));
  const B = o.campo;
  const tracos: Traco[] = [];
  const neutros: Neutro[] = [];
  const vertices: Vertice[] = [];
  let total = 0;
  let k = 0;

  const add = (pts: Ponto[], atraso: number, vel: number, tipo: Traco['tipo']) => {
    if (pts.length < 2) return;
    const { d, comp } = caminho(pts);
    if (comp < 6) return;
    const dur = Math.min(2.1, Math.max(0.35, comp / vel));
    tracos.push({ id: `${o.id}-t${k++}`, d, comp, atraso: Math.round(atraso * 100) / 100, dur: Math.round(dur * 100) / 100, tipo });
    total = Math.max(total, atraso + dur);
  };

  // Vértice principal: onde a partícula do feixe colide.
  const vx = 230 + r() * 130;
  const vy = 220 + r() * 120;
  const angFeixe = (r() - 0.5) * 0.08;

  // Feixe: partículas paralelas entrando pela esquerda. Uma delas para no vértice.
  const linhas = 5 + Math.floor(r() * 3);
  const espaco = 22 + r() * 14;
  const alvo = Math.floor(r() * linhas);
  for (let i = 0; i < linhas; i++) {
    const dy = (i - alvo) * espaco + (r() - 0.5) * 6;
    const y0 = vy + dy - Math.tan(angFeixe) * (vx + 20);
    if (i === alvo) {
      const pts: Ponto[] = [
        [-20, vy - Math.tan(angFeixe) * (vx + 20)],
        [vx, vy],
      ];
      add(pts, 0, VEL_FEIXE, 'feixe');
    } else {
      const pts = integrar(r, { x: -20, y: y0, ang: angFeixe, p: 16, q: 1, perda: 0, espalha: 0.002 }, B);
      add(pts, 0, VEL_FEIXE, 'feixe');
    }
  }
  const tv = (vx + 20) / VEL_FEIXE;
  vertices.push({ x: vx, y: vy, atraso: tv });

  // Partículas que saem do vértice.
  const saidas: { pts: Ponto[]; atraso: number }[] = [];
  for (let i = 0; i < o.prongs; i++) {
    const q = i % 2 === 0 ? 1 : -1;
    const ang = angFeixe + (r() - 0.5) * 1.9;
    const p = 0.75 + r() * r() * 3.6;
    const pts = integrar(r, { x: vx, y: vy, ang, p, q, perda: 0.0007 + r() * 0.0009, espalha: 0.03 }, B);
    add(pts, tv, VEL, p < 0.95 ? 'espiral' : 'carga');
    saidas.push({ pts, atraso: tv });
  }

  // V0: partícula neutra invisível que decai em duas carregadas, formando um "V".
  {
    const ang = angFeixe + (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.45);
    const dist = 110 + r() * 80;
    const dx = vx + Math.cos(ang) * dist;
    const dy = vy + Math.sin(ang) * dist;
    neutros.push({ d: `M${n(vx)} ${n(vy)}L${n(dx)} ${n(dy)}`, atraso: tv });
    const td = tv + dist / VEL;
    vertices.push({ x: dx, y: dy, atraso: td });
    const abertura = 0.18 + r() * 0.3;
    for (const q of [1, -1]) {
      const pts = integrar(r, { x: dx, y: dy, ang: ang + q * abertura, p: 0.7 + r() * 1.1, q, perda: 0.0008, espalha: 0.025 }, B);
      add(pts, td, VEL, 'carga');
    }
  }

  // Conversão de fóton: um par elétron-pósitron que espirala em sentidos opostos.
  {
    const ang = angFeixe + (r() - 0.5) * 0.9;
    const dist = 150 + r() * 120;
    const cx = vx + Math.cos(ang) * dist;
    const cy = vy + Math.sin(ang) * dist;
    neutros.push({ d: `M${n(vx)} ${n(vy)}L${n(cx)} ${n(cy)}`, atraso: tv });
    const tc = tv + dist / VEL;
    vertices.push({ x: cx, y: cy, atraso: tc });
    for (const q of [1, -1]) {
      const pts = integrar(r, { x: cx, y: cy, ang: ang + q * 0.06, p: 0.32 + r() * 0.3, q, perda: 0.0032 + r() * 0.0015, espalha: 0.02 }, B);
      add(pts, tc, VEL * 0.85, 'espiral');
    }
  }

  // Raios delta: elétrons arrancados ao longo dos traços mais longos.
  const longos = saidas.filter((s) => s.pts.length > 30).sort((a, b) => b.pts.length - a.pts.length);
  for (let i = 0; i < o.deltas && longos.length; i++) {
    const s = longos[i % longos.length]!;
    const f = 0.2 + r() * 0.5;
    const idx = Math.floor(s.pts.length * f);
    const [x, y] = s.pts[idx]!;
    const [x0, y0] = s.pts[Math.max(0, idx - 1)]!;
    const angBase = Math.atan2(y - y0, x - x0);
    const pts = integrar(r, { x, y, ang: angBase + (r() < 0.5 ? -1 : 1) * (0.9 + r() * 0.6), p: 0.14 + r() * 0.12, q: -1, perda: 0.006, espalha: 0.03 }, B);
    add(pts, s.atraso + comprimento(s.pts.slice(0, idx + 1)) / VEL, VEL * 0.6, 'espiral');
  }

  const fiduciais: { x: number; y: number }[] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) fiduciais.push({ x: 100 + i * 200, y: 80 + j * 200 });

  return {
    id: o.id,
    largura: W,
    altura: H,
    tracos,
    neutros,
    vertices,
    fiduciais,
    total: Math.round(total * 100) / 100,
  };
}
