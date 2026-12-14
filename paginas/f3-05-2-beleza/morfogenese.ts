/**
 * Morfogênese no servidor: o mesmo Gray-Scott da página, rodado na CPU na hora em que o
 * HTML é gerado. Vira PNG (só canal alfa) para as lâminas dos artigos e para os retratos
 * estáticos das culturas (sem JavaScript, sem WebGL ou com movimento reduzido).
 * Sem dependências: compressão com CompressionStream e base64 com btoa (globais do Node 22).
 */
import { ESTERIL, sorteio, type Regime } from './regimes';

interface Opcoes {
  /** Lado da grade, em células. */
  n: number;
  regime: Regime;
  semente: number;
  iteracoes?: number;
  /** Bordas que se emendam (para textura repetida). Senão, placa redonda. */
  periodico?: boolean;
  /** Fração de células semeadas. */
  densidade?: number;
  /** Placa redonda ou gota irregular (lâminas). */
  gota?: boolean;
}

function crescer({ n, regime, semente, iteracoes = 2600, periodico = false, densidade = 0.004, gota = false }: Opcoes): Float32Array {
  const total = n * n;
  let u = new Float32Array(total).fill(1);
  let v = new Float32Array(total);
  let u2 = new Float32Array(total);
  let v2 = new Float32Array(total);
  const F = new Float32Array(total);
  const K = new Float32Array(total);
  const r = sorteio(semente);
  const meio = (n - 1) / 2;
  const fase = r() * Math.PI * 2;
  const fase2 = r() * Math.PI * 2;

  // Regime por célula: dentro da placa (ou da gota) cresce, fora é estéril.
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const d = Math.hypot(x - meio, y - meio) / meio;
      const ang = Math.atan2(y - meio, x - meio);
      const borda = gota ? 0.8 + 0.08 * Math.sin(ang * 3 + fase) + 0.04 * Math.sin(ang * 5 + fase2) : 0.86;
      const m = periodico ? 1 : 1 - Math.min(1, Math.max(0, (d - borda) / 0.08));
      F[i] = ESTERIL.f + (regime.f - ESTERIL.f) * m;
      K[i] = ESTERIL.k + (regime.k - ESTERIL.k) * m;
    }
  }

  // Sementes: pequenos quadrados de reagente espalhados.
  const sementes = Math.max(3, Math.round(total * densidade));
  for (let s = 0; s < sementes; s++) {
    const ang = r() * Math.PI * 2;
    const raio = periodico ? r() * n : Math.sqrt(r()) * meio * 0.72;
    const cx = Math.round(periodico ? r() * n : meio + Math.cos(ang) * raio);
    const cy = Math.round(periodico ? r() * n : meio + Math.sin(ang) * raio);
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -3; dx <= 2; dx++) {
        const x = (cx + dx + n) % n;
        const y = (cy + dy + n) % n;
        const i = y * n + x;
        u[i] = 0.5;
        v[i] = 0.25 + r() * 0.05;
      }
    }
  }

  // Vizinhos pré-calculados (sem módulo dentro do laço).
  const menos = new Int32Array(n);
  const mais = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    menos[i] = periodico ? (i - 1 + n) % n : Math.max(0, i - 1);
    mais[i] = periodico ? (i + 1) % n : Math.min(n - 1, i + 1);
  }

  for (let t = 0; t < iteracoes; t++) {
    for (let y = 0; y < n; y++) {
      const y0 = y * n;
      const ya = menos[y]! * n;
      const yb = mais[y]! * n;
      for (let x = 0; x < n; x++) {
        const xa = menos[x]!;
        const xb = mais[x]!;
        const i = y0 + x;
        const uc = u[i]!;
        const vc = v[i]!;
        const lu =
          -uc +
          0.2 * (u[y0 + xa]! + u[y0 + xb]! + u[ya + x]! + u[yb + x]!) +
          0.05 * (u[ya + xa]! + u[ya + xb]! + u[yb + xa]! + u[yb + xb]!);
        const lv =
          -vc +
          0.2 * (v[y0 + xa]! + v[y0 + xb]! + v[ya + x]! + v[yb + x]!) +
          0.05 * (v[ya + xa]! + v[ya + xb]! + v[yb + xa]! + v[yb + xb]!);
        const uvv = uc * vc * vc;
        const nu = uc + lu - uvv + F[i]! * (1 - uc);
        const nv = vc + 0.5 * lv + uvv - (K[i]! + F[i]!) * vc;
        u2[i] = nu < 0 ? 0 : nu > 1 ? 1 : nu;
        v2[i] = nv < 0 ? 0 : nv > 1 ? 1 : nv;
      }
    }
    [u, u2] = [u2, u];
    [v, v2] = [v2, v];
  }
  return v;
}

// ---------- PNG cinza + alfa, mínimo ----------
const TABELA_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = TABELA_CRC[(c ^ bytes[i]!) & 255]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function bloco(tipo: string, dados: Uint8Array): Uint8Array {
  const saida = new Uint8Array(new ArrayBuffer(12 + dados.length));
  const vista = new DataView(saida.buffer);
  vista.setUint32(0, dados.length);
  for (let i = 0; i < 4; i++) saida[4 + i] = tipo.charCodeAt(i);
  saida.set(dados, 8);
  vista.setUint32(8 + dados.length, crc32(saida.subarray(4, 8 + dados.length)));
  return saida;
}

async function comprimir(dados: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
  const fluxo = new Blob([dados]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(fluxo).arrayBuffer());
}

function base64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

async function png(n: number, v: Float32Array, lo: number, hi: number): Promise<string> {
  const linha = 1 + n * 2;
  const cru = new Uint8Array(new ArrayBuffer(linha * n));
  for (let y = 0; y < n; y++) {
    cru[y * linha] = 0;
    for (let x = 0; x < n; x++) {
      const t = Math.min(1, Math.max(0, (v[y * n + x]! - lo) / (hi - lo)));
      const a = t * t * (3 - 2 * t);
      cru[y * linha + 1 + x * 2] = 255;
      cru[y * linha + 2 + x * 2] = Math.round(a * 255);
    }
  }
  const cab = new Uint8Array(13);
  const vc = new DataView(cab.buffer);
  vc.setUint32(0, n);
  vc.setUint32(4, n);
  cab[8] = 8; // bits
  cab[9] = 4; // cinza + alfa
  const partes = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    bloco('IHDR', cab),
    bloco('IDAT', await comprimir(cru)),
    bloco('IEND', new Uint8Array(0)),
  ];
  const tam = partes.reduce((s, p) => s + p.length, 0);
  const arquivo = new Uint8Array(tam);
  let o = 0;
  for (const p of partes) {
    arquivo.set(p, o);
    o += p.length;
  }
  return `data:image/png;base64,${base64(arquivo)}`;
}

/** Guardado entre requisições do servidor de dev: cada amostra cresce uma vez só. */
const estufa = new Map<string, Promise<string>>();

/** Amostra crescida no servidor, como PNG (alfa = concentração do reagente V). */
export function amostra(opcoes: Opcoes): Promise<string> {
  const chave = JSON.stringify(opcoes);
  let p = estufa.get(chave);
  if (!p) {
    p = png(opcoes.n, crescer(opcoes), 0.1, 0.28);
    estufa.set(chave, p);
  }
  return p;
}
