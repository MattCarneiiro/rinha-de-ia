/**
 * Regimes do modelo de Gray-Scott (reação e difusão) usados na página.
 * f = taxa de alimentação, k = taxa de remoção. Mudam as regras, muda a forma.
 * Código puro: roda no servidor (morfogenese.ts) e no navegador (cultura.ts).
 */
export interface Regime {
  nome: string;
  f: number;
  k: number;
}

/** Formas que crescem; escolhidas a olho num atlas de testes. */
export const REGIMES = {
  coral: { nome: 'coral', f: 0.0545, k: 0.062 },
  mitose: { nome: 'mitose', f: 0.0367, k: 0.0649 },
  digital: { nome: 'digital', f: 0.029, k: 0.057 },
  vermes: { nome: 'vermes', f: 0.058, k: 0.065 },
  favo: { nome: 'favo', f: 0.042, k: 0.059 },
} as const satisfies Record<string, Regime>;

/** Onde nada sobrevive: a borda da placa e as áreas estéreis. */
export const ESTERIL: Regime = { nome: 'estéril', f: 0.02, k: 0.07 };

export const CATALOGO: Regime[] = Object.values(REGIMES);

/** Hash FNV-1a de 32 bits: o "genoma" de um nome. */
export function genoma(texto: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Gerador pseudoaleatório determinístico (mulberry32). */
export function sorteio(semente: number): () => number {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Um regime por nome, sem repetir dentro da mesma prancha:
 * o genoma escolhe a posição inicial; se já foi usada, anda para a próxima.
 */
export function regimesPara(nomes: string[]): Regime[] {
  const usados = new Set<number>();
  return nomes.map((nome) => {
    let i = genoma(nome) % CATALOGO.length;
    while (usados.has(i) && usados.size < CATALOGO.length) i = (i + 1) % CATALOGO.length;
    usados.add(i);
    return CATALOGO[i]!;
  });
}

/** "0,0545" */
export function num(n: number, casas = 4): string {
  return n.toFixed(casas).replace('.', ',');
}
