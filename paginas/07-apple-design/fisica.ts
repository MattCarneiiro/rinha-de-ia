/**
 * Física de interface no estilo da Apple ("Designing Fluid Interfaces", WWDC 2018), feita à mão:
 * molas com os dois parâmetros que a Apple usa (response + damping ratio), projeção de momento,
 * rubber-band e rastreio de velocidade. Um único relógio (requestAnimationFrame) que dorme
 * quando nada se move.
 */

export interface MolaConfig {
  /** Segundos para chegar perto do alvo. Não é "duração": a mola não tem duração fixa. */
  response: number;
  /** 1 = criticamente amortecida (sem overshoot). Abaixo de 1, quica. */
  damping: number;
}

/** Os valores que a Apple usa, mais dois do próprio laboratório. */
export const MOLA = {
  /** Padrão de tudo que se move sozinho: sem overshoot (mover/reposicionar, PiP). */
  padrao: { response: 0.4, damping: 1 },
  /** Só depois de um gesto com momento (jogar, arremessar): um pouco de quique. */
  momento: { response: 0.4, damping: 0.8 },
  /** Rotação. */
  rotacao: { response: 0.4, damping: 0.8 },
  /** Resposta curta para retorno de toque (apertar, levantar). */
  toque: { response: 0.22, damping: 1 },
  /** Entrada calma de conteúdo. */
  entrada: { response: 0.6, damping: 1 },
  /** Gosma: pouco amortecida, balança dentro do frasco. */
  liquido: { response: 0.75, damping: 0.22 },
} satisfies Record<string, MolaConfig>;

export class Mola {
  valor: number;
  alvo: number;
  velocidade = 0;
  private k = 0;
  private c = 0;
  private readonly precisao: number;

  constructor(valor: number, config: MolaConfig = MOLA.padrao, precisao = 0.01) {
    this.valor = valor;
    this.alvo = valor;
    this.precisao = precisao;
    this.configurar(config);
  }

  /** response/damping → rigidez e amortecimento (massa 1), como o SwiftUI converte. */
  configurar(config: MolaConfig): this {
    const w = (2 * Math.PI) / config.response;
    this.k = w * w;
    this.c = 2 * config.damping * w;
    return this;
  }

  /** Novo alvo. A mola parte do valor de tela atual e mantém a velocidade (sem "parede de tijolo"). */
  ir(alvo: number, velocidade?: number): this {
    this.alvo = alvo;
    if (velocidade !== undefined) this.velocidade = velocidade;
    return this;
  }

  /** Pula para um valor sem animar (gesto 1:1 ou movimento reduzido). */
  fixar(valor: number): this {
    this.valor = valor;
    this.alvo = valor;
    this.velocidade = 0;
    return this;
  }

  get parada(): boolean {
    return this.velocidade === 0 && this.valor === this.alvo;
  }

  /** Avança dt segundos (Euler semi-implícito em subpassos de 1/240 s). Retorna true enquanto se move. */
  passo(dt: number): boolean {
    if (this.parada) return false;
    let resta = dt;
    while (resta > 0) {
      const h = Math.min(1 / 240, resta);
      const a = -this.k * (this.valor - this.alvo) - this.c * this.velocidade;
      this.velocidade += a * h;
      this.valor += this.velocidade * h;
      resta -= h;
    }
    if (Math.abs(this.velocidade) < this.precisao * 10 && Math.abs(this.valor - this.alvo) < this.precisao) {
      this.valor = this.alvo;
      this.velocidade = 0;
      return false;
    }
    return true;
  }
}

/* ---------- Relógio único ---------- */

/** Recebe dt em segundos; retorna true para continuar no próximo quadro. */
export type Quadro = (dt: number) => boolean;

const ativos = new Set<Quadro>();
let raf = 0;
let anterior = 0;

function quadro(agora: number): void {
  const dt = anterior ? Math.min(Math.max((agora - anterior) / 1000, 0), 1 / 30) : 1 / 60;
  anterior = agora;
  for (const fn of [...ativos]) if (!fn(dt)) ativos.delete(fn);
  if (ativos.size) {
    raf = requestAnimationFrame(quadro);
  } else {
    raf = 0;
    anterior = 0;
  }
}

/** Liga um laço de animação (idempotente: o mesmo laço nunca roda duas vezes por quadro). */
export function animar(fn: Quadro): void {
  ativos.add(fn);
  if (!raf) raf = requestAnimationFrame(quadro);
}

/* ---------- Gestos ---------- */

/**
 * Onde o gesto vai parar, como a desaceleração do scroll do iOS.
 * 0.998 = rolagem normal; 0.99 = mais curta.
 */
export function projetar(velocidade: number, desaceleracao = 0.998): number {
  return ((velocidade / 1000) * desaceleracao) / (1 - desaceleracao);
}

/** Quanto mais passa do limite, menos acompanha: resistência progressiva, nunca parada seca. */
export function elastico(excesso: number, dimensao: number, constante = 0.55): number {
  return (excesso * dimensao * constante) / (dimensao + constante * Math.abs(excesso));
}

export function limitarElastico(v: number, min: number, max: number, dimensao: number): number {
  if (v < min) return min - elastico(min - v, dimensao);
  if (v > max) return max + elastico(v - max, dimensao);
  return v;
}

export const limitar = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

/** Histórico curto de posições para saber a velocidade do dedo na hora de soltar. */
export class Rastro {
  private pontos: { t: number; v: number }[] = [];

  limpar(): void {
    this.pontos.length = 0;
  }

  marcar(v: number, t: number = performance.now()): void {
    this.pontos.push({ t, v });
    while (this.pontos.length > 2 && t - this.pontos[0]!.t > 100) this.pontos.shift();
  }

  /** px/s nos últimos ~100 ms. Se o dedo parou antes de soltar, é 0. */
  velocidade(agora: number = performance.now()): number {
    const n = this.pontos.length;
    if (n < 2) return 0;
    const primeiro = this.pontos[0]!;
    const ultimo = this.pontos[n - 1]!;
    if (agora - ultimo.t > 80) return 0;
    const dt = (ultimo.t - primeiro.t) / 1000;
    return dt > 0 ? (ultimo.v - primeiro.v) / dt : 0;
  }
}

export const menosMovimento = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
