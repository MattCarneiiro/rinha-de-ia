/**
 * Câmara de nuvens em Canvas 2D.
 *
 * Partículas atravessam vapor de álcool supersaturado e deixam rastros de gotas:
 * - múons: retos, finos, longos, atravessam a câmara inteira;
 * - elétrons (beta): finos e tortuosos; com campo magnético viram espirais;
 * - partículas alfa: curtas, grossas e muito brilhantes;
 * - pares elétron-pósitron (só com campo): duas espirais em sentidos opostos.
 * Cada rastro se forma rápido, depois alarga, deriva com o vapor e some.
 */

interface Rastro {
  xs: Float32Array;
  ys: Float32Array;
  nx: Float32Array;
  ny: Float32Array;
  n: number;
  t0: number;
  forma: number;
  vida: number;
  larg: number;
  brilho: number;
  acento: boolean;
  gotas: number;
}

interface Gota {
  x: number;
  y: number;
  v: number;
  a: number;
  s: number;
}

export interface OpcoesCamara {
  canvas: HTMLCanvasElement;
  /** Elemento que recebe o ponteiro e define o tamanho. */
  alvo: HTMLElement;
  /** Campo magnético inicial, de 0 a 1. */
  campo?: number;
  /** Multiplica a radiação de fundo. */
  taxa?: number;
  /** Multiplica a taxa de pares elétron-pósitron. */
  pares?: number;
  /** Áreas de texto onde os rastros ficam mais fracos (legibilidade). */
  clareiras?: () => Element[];
  /** prefers-reduced-motion: pinta uma "foto" parada. */
  estatica?: boolean;
}

const AREA_REF = 1440 * 900;
const R0 = 105; // raio, em px, de um elétron com p = 1 em campo 1

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function tema(): 'dark' | 'light' {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export class Camara {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private alvo: HTMLElement;
  private brilho = document.createElement('canvas');
  private bctx: CanvasRenderingContext2D;
  private mascara = document.createElement('canvas');
  private mctx: CanvasRenderingContext2D;
  private temMascara = false;
  private rastros: Rastro[] = [];
  private chuva: Gota[] = [];
  private W = 0;
  private H = 0;
  private dpr = 1;
  private campo: number;
  private taxa: number;
  private taxaPares: number;
  private clareiras?: () => Element[];
  private estatica: boolean;
  private rodando = false;
  private visivel = false;
  private raf = 0;
  private ultimo = 0;
  private ponteiro = { x: 0, y: 0, mov: -1, dentro: false };
  private obs: IntersectionObserver;
  private ro: ResizeObserver;

  constructor(o: OpcoesCamara) {
    this.canvas = o.canvas;
    this.alvo = o.alvo;
    this.ctx = o.canvas.getContext('2d')!;
    this.bctx = this.brilho.getContext('2d')!;
    this.mctx = this.mascara.getContext('2d')!;
    this.campo = o.campo ?? 0;
    this.taxa = o.taxa ?? 1;
    this.taxaPares = o.pares ?? 1;
    this.clareiras = o.clareiras;
    this.estatica = !!o.estatica;

    this.ro = new ResizeObserver(() => this.medir());
    this.ro.observe(this.alvo);
    this.medir();

    this.obs = new IntersectionObserver(
      ([e]) => {
        this.visivel = !!e?.isIntersecting;
        this.atualizarLoop();
      },
      { threshold: 0 },
    );
    this.obs.observe(this.alvo);
    document.addEventListener('visibilitychange', () => this.atualizarLoop());

    if (!this.estatica) this.ligarPonteiro();
  }

  /* ---------- API ---------- */

  setCampo(b: number) {
    this.campo = clamp(b, 0, 1);
    if (this.estatica) this.pintarFoto();
  }

  /** Repinta já (troca de tema dentro de uma View Transition). */
  repintar() {
    if (this.estatica) this.pintarFoto();
    else this.desenhar(performance.now() / 1000);
  }

  /** Dispara partículas a partir do centro de um elemento (ou de um ponto local). */
  explodir(origem: Element | { x: number; y: number }, qtd = 8, acento = true) {
    if (this.estatica) return;
    let x: number;
    let y: number;
    if (origem instanceof Element) {
      const a = origem.getBoundingClientRect();
      const c = this.canvas.getBoundingClientRect();
      x = a.left + a.width / 2 - c.left;
      y = a.top + a.height / 2 - c.top;
    } else {
      ({ x, y } = origem);
    }
    const t = performance.now() / 1000;
    for (let i = 0; i < qtd; i++) {
      const ang = (i / qtd) * Math.PI * 2 + rnd(-0.3, 0.3);
      if (i % 4 === 3) this.beta(x, y, ang, rnd(0.35, 0.9), t, acento);
      else this.alfa(x, y, ang, rnd(50, 120), t + i * 0.012, acento);
    }
  }

  /** Uma chuva de múons quase paralelos (raio cósmico), para a abertura. */
  chuveiro(qtd = 7) {
    if (this.estatica) return;
    const t = performance.now() / 1000;
    const ang = rnd(1.9, 2.25); // descendo da direita para a esquerda
    const cx = this.W * rnd(0.55, 0.85);
    let x = cx - (qtd / 2) * 48;
    for (let i = 0; i < qtd; i++) {
      x += rnd(18, 80);
      this.muon(x, -30, ang + rnd(-0.025, 0.025), t + rnd(0, 0.12));
    }
  }

  /** Recalcula tamanho e clareiras (depois que as fontes carregam, por exemplo). */
  remedir() {
    this.medir();
  }

  destruir() {
    this.parar();
    this.obs.disconnect();
    this.ro.disconnect();
  }

  /* ---------- tamanho e loop ---------- */

  private medir() {
    const r = this.alvo.getBoundingClientRect();
    const W = Math.max(1, Math.round(r.width));
    const H = Math.max(1, Math.round(r.height));
    const dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 2 : 1.75);
    if (W === this.W && H === this.H && dpr === this.dpr) {
      this.medirClareiras();
      return;
    }
    this.W = W;
    this.H = H;
    this.dpr = dpr;
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    this.brilho.width = Math.ceil(W / 4);
    this.brilho.height = Math.ceil(H / 4);
    this.mascara.width = Math.ceil(W / 4);
    this.mascara.height = Math.ceil(H / 4);
    const qtd = Math.round(((W * H) / AREA_REF) * 150);
    this.chuva = Array.from({ length: qtd }, () => this.novaGota(true));
    this.medirClareiras();
    if (this.estatica) this.pintarFoto();
  }

  private medirClareiras() {
    const els = this.clareiras?.() ?? [];
    const m = this.mctx;
    m.clearRect(0, 0, this.mascara.width, this.mascara.height);
    this.temMascara = els.length > 0;
    if (!this.temMascara) return;
    const c = this.alvo.getBoundingClientRect();
    m.save();
    m.filter = 'blur(7px)';
    m.fillStyle = '#fff';
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const x = (r.left - c.left - 12) / 4;
      const y = (r.top - c.top - 8) / 4;
      m.fillRect(x, y, (r.width + 24) / 4, (r.height + 16) / 4);
    }
    m.restore();
  }

  private atualizarLoop() {
    const deve = this.visivel && !document.hidden && !this.estatica;
    if (deve && !this.rodando) {
      this.rodando = true;
      this.ultimo = performance.now() / 1000;
      this.raf = requestAnimationFrame(this.quadro);
    } else if (!deve && this.rodando) {
      this.parar();
    }
  }

  private parar() {
    this.rodando = false;
    cancelAnimationFrame(this.raf);
  }

  private quadro = (ms: number) => {
    if (!this.rodando) return;
    const t = ms / 1000;
    const dt = clamp(t - this.ultimo, 0, 0.05);
    this.ultimo = t;
    this.gerar(t, dt);
    this.moverChuva(dt);
    this.desenhar(t);
    this.raf = requestAnimationFrame(this.quadro);
  };

  /* ---------- ponteiro ---------- */

  private ligarPonteiro() {
    const local = (e: PointerEvent) => {
      const c = this.canvas.getBoundingClientRect();
      return { x: e.clientX - c.left, y: e.clientY - c.top };
    };
    this.alvo.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const p = local(e);
      this.ponteiro.x = p.x;
      this.ponteiro.y = p.y;
      this.ponteiro.mov = performance.now() / 1000;
      this.ponteiro.dentro = true;
    });
    this.alvo.addEventListener('pointerleave', () => {
      this.ponteiro.dentro = false;
    });
    this.alvo.addEventListener('pointerdown', (e) => {
      const el = e.target as Element | null;
      if (el?.closest('a, button, input, label, select')) return;
      this.explodir(local(e), 10);
    });
  }

  /* ---------- geração ---------- */

  private gerar(t: number, dt: number) {
    const area = Math.max(0.35, (this.W * this.H) / AREA_REF) * this.taxa;
    const chance = (porSeg: number) => Math.random() < porSeg * dt;

    if (chance(1.4 * area)) this.muonAleatorio(t);
    if (chance(2.3 * area)) {
      this.beta(rnd(0, this.W), rnd(0, this.H), rnd(0, Math.PI * 2), rnd(0.35, 1.6), t, false);
    }
    if (chance(2.1 * area)) {
      const x = rnd(0, this.W);
      const y = rnd(0, this.H);
      this.alfa(x, y, rnd(0, Math.PI * 2), rnd(55, 115), t, false);
      // Decaimento em sequência (radônio → polônio): dois rastros do mesmo ponto.
      if (Math.random() < 0.18) this.alfa(x, y, rnd(0, Math.PI * 2), rnd(50, 100), t + rnd(0.2, 0.6), false);
    }
    if (this.campo > 0.08 && chance(0.5 * area * this.campo * this.taxaPares)) {
      this.par(rnd(this.W * 0.1, this.W * 0.9), rnd(this.H * 0.1, this.H * 0.9), rnd(0, Math.PI * 2), t, false);
    }

    const pt = this.ponteiro;
    if (pt.dentro && t - pt.mov < 0.12 && chance(10)) {
      if (Math.random() < 0.72) this.alfa(pt.x, pt.y, rnd(0, Math.PI * 2), rnd(45, 105), t, true);
      else this.beta(pt.x, pt.y, rnd(0, Math.PI * 2), rnd(0.3, 0.9), t, true);
    }

    // Os mais velhos saem primeiro quando há rastros demais.
    if (this.rastros.length > 110) this.rastros.splice(0, this.rastros.length - 110);
  }

  private registrar(pts: number[], c: Omit<Rastro, 'xs' | 'ys' | 'nx' | 'ny' | 'n'>) {
    const n = pts.length / 2;
    if (n < 2) return;
    const xs = new Float32Array(n);
    const ys = new Float32Array(n);
    const nx = new Float32Array(n);
    const ny = new Float32Array(n);
    let ax = 0;
    let ay = 0;
    for (let i = 0; i < n; i++) {
      xs[i] = pts[i * 2]!;
      ys[i] = pts[i * 2 + 1]!;
      // Ruído correlacionado ao longo do rastro: o vapor se desfaz em fios, não em pó.
      ax = ax * 0.86 + (Math.random() - 0.5) * 0.6;
      ay = ay * 0.86 + (Math.random() - 0.5) * 0.6;
      nx[i] = ax;
      ny[i] = ay;
    }
    this.rastros.push({ xs, ys, nx, ny, n, ...c });
  }

  private carregada(x: number, y: number, ang: number, p: number, q: number, perda: number, espalha: number, max: number) {
    const pts: number[] = [x, y];
    let comp = 0;
    const B = this.campo;
    const m = 40;
    while (comp < max) {
      const raio = B > 0.01 ? (R0 * p) / B : 1e9;
      const passo = clamp(raio * 0.2, 1.3, 5);
      ang += (q * passo) / raio + ((Math.random() - 0.5) * espalha * Math.sqrt(passo)) / Math.max(p, 0.2);
      x += Math.cos(ang) * passo;
      y += Math.sin(ang) * passo;
      comp += passo;
      pts.push(x, y);
      p *= 1 - perda * passo;
      if (p < 0.04) break;
      if (x < -m || x > this.W + m || y < -m || y > this.H + m) break;
    }
    return pts;
  }

  private alfa(x: number, y: number, ang: number, len: number, t: number, acento: boolean) {
    const pts: number[] = [];
    const passo = 2.5;
    const k = Math.round(len / passo);
    let a = ang;
    for (let i = 0; i <= k; i++) {
      // Pequeno desvio no fim do alcance, como nos rastros reais.
      if (i === Math.round(k * 0.86)) a += rnd(-0.35, 0.35);
      x += Math.cos(a) * passo;
      y += Math.sin(a) * passo;
      pts.push(x, y);
    }
    this.registrar(pts, {
      t0: t,
      forma: 0.07,
      vida: rnd(2.3, 3.2),
      larg: rnd(2.3, 3.3),
      brilho: acento ? 1 : rnd(0.75, 0.95),
      acento,
      gotas: 1,
    });
  }

  private beta(x: number, y: number, ang: number, p: number, t: number, acento: boolean) {
    const q = Math.random() < 0.5 ? 1 : -1;
    const pts = this.carregada(x, y, ang, p, q, rnd(0.0022, 0.004), 0.14, rnd(160, 520));
    this.registrar(pts, {
      t0: t,
      forma: 0.28,
      vida: rnd(1.7, 2.5),
      larg: rnd(0.8, 1.2),
      brilho: acento ? 0.85 : rnd(0.4, 0.6),
      acento,
      gotas: 0.4,
    });
  }

  private muon(x: number, y: number, ang: number, t: number) {
    const pts = this.carregada(x, y, ang, 30, Math.random() < 0.5 ? 1 : -1, 0, 0.004, 4000);
    this.registrar(pts, { t0: t, forma: 0.16, vida: rnd(1.8, 2.4), larg: rnd(0.9, 1.3), brilho: rnd(0.5, 0.7), acento: false, gotas: 0.55 });
    // Raio delta: um elétron arrancado no meio do caminho.
    if (Math.random() < 0.3 && pts.length > 40) {
      const i = 2 * Math.floor(rnd(0.2, 0.8) * (pts.length / 2));
      this.beta(pts[i]!, pts[i + 1]!, ang + (Math.random() < 0.5 ? 1.3 : -1.3), rnd(0.15, 0.32), t + 0.08, false);
    }
  }

  private muonAleatorio(t: number) {
    const lado = Math.random();
    let x: number;
    let y: number;
    let ang: number;
    if (lado < 0.5) {
      x = rnd(-20, this.W + 20);
      y = -20;
      ang = rnd(0.5, 2.6);
    } else if (lado < 0.75) {
      x = -20;
      y = rnd(0, this.H);
      ang = rnd(-0.7, 0.7);
    } else {
      x = this.W + 20;
      y = rnd(0, this.H);
      ang = Math.PI + rnd(-0.7, 0.7);
    }
    this.muon(x, y, ang, t);
  }

  private par(x: number, y: number, ang: number, t: number, acento: boolean) {
    for (const q of [1, -1]) {
      const pts = this.carregada(x, y, ang + q * 0.08, rnd(0.35, 0.75), q, rnd(0.0018, 0.003), 0.05, 1400);
      this.registrar(pts, { t0: t, forma: 0.5, vida: rnd(2.4, 3), larg: 1.1, brilho: acento ? 0.95 : 0.7, acento, gotas: 0.6 });
    }
  }

  /* ---------- chuva de gotas ---------- */

  private novaGota(qualquerAltura: boolean): Gota {
    return {
      x: Math.random() * this.W,
      y: qualquerAltura ? Math.random() * this.H : -4,
      v: rnd(14, 46),
      a: rnd(0.12, 0.42),
      s: Math.random() < 0.15 ? 1.6 : 1,
    };
  }

  private moverChuva(dt: number) {
    for (let i = 0; i < this.chuva.length; i++) {
      const g = this.chuva[i]!;
      g.y += g.v * dt;
      if (g.y > this.H + 4) this.chuva[i] = this.novaGota(false);
    }
  }

  /* ---------- desenho ---------- */

  private pintarFoto() {
    // Uma "foto" da câmara: rastros com idades variadas, sem animação.
    this.rastros = [];
    const t = 1000;
    const area = Math.max(0.4, (this.W * this.H) / AREA_REF);
    for (let i = 0; i < 4 * area; i++) this.muonAleatorio(t - rnd(0.1, 1.1));
    for (let i = 0; i < 9 * area; i++) this.alfa(rnd(0, this.W), rnd(0, this.H), rnd(0, 6.28), rnd(55, 110), t - rnd(0.1, 1.4), false);
    for (let i = 0; i < 6 * area; i++) this.beta(rnd(0, this.W), rnd(0, this.H), rnd(0, 6.28), rnd(0.35, 1.4), t - rnd(0.2, 1.1), false);
    if (this.campo > 0.08) for (let i = 0; i < 2; i++) this.par(rnd(0, this.W), rnd(0, this.H), rnd(0, 6.28), t - rnd(0.6, 1), false);
    this.desenhar(t);
  }

  private desenhar(t: number) {
    const { ctx, bctx, W, H, dpr } = this;
    const claro = tema() === 'light';
    const vapor = claro ? '14,18,24' : '232,238,242';
    const acento = claro ? '31,63,209' : '255,201,51';
    const vento = Math.sin(t * 0.21) * 4;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    bctx.setTransform(0.25, 0, 0, 0.25, 0, 0);
    bctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    bctx.lineCap = 'round';
    bctx.lineJoin = 'round';

    let vivos = 0;
    for (let k = 0; k < this.rastros.length; k++) {
      const r = this.rastros[k]!;
      const vida = t - r.t0;
      if (vida < 0) {
        this.rastros[vivos++] = r;
        continue;
      }
      const idade = vida / r.vida;
      if (idade >= 1) continue;
      this.rastros[vivos++] = r;

      const formado = clamp(vida / r.forma, 0, 1);
      const nv = Math.max(2, Math.floor(r.n * (1 - (1 - formado) ** 3)));
      const sumir = (1 - idade) ** 1.7;
      const a = r.brilho * sumir * (claro ? 0.85 : 1);
      const espalha = 1 + idade * 9;
      const dx = vento * idade;
      const dy = vida * 9;
      const cor = r.acento ? acento : vapor;

      ctx.beginPath();
      bctx.beginPath();
      for (let i = 0; i < nv; i++) {
        const x = r.xs[i]! + r.nx[i]! * espalha + dx;
        const y = r.ys[i]! + r.ny[i]! * espalha + dy;
        if (i === 0) {
          ctx.moveTo(x, y);
          bctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
          bctx.lineTo(x, y);
        }
      }
      // Núcleo: fino e forte no começo, depois alarga e esmaece.
      ctx.strokeStyle = `rgba(${cor},${(a * (1 - idade * 0.5)).toFixed(3)})`;
      ctx.lineWidth = r.larg * (1 + idade * 2.4);
      ctx.stroke();
      // Halo de vapor, desenhado em 1/4 da resolução: a ampliação faz o desfoque.
      bctx.strokeStyle = `rgba(${cor},${(a * 0.42).toFixed(3)})`;
      bctx.lineWidth = r.larg * 4 + idade * 22;
      bctx.stroke();

      // Gotas condensando enquanto o rastro é novo.
      if (idade < 0.45) {
        const ga = a * (1 - idade / 0.45) * 0.9;
        ctx.fillStyle = `rgba(${cor},${ga.toFixed(3)})`;
        const passo = r.gotas >= 1 ? 1 : r.gotas > 0.5 ? 2 : 3;
        const tam = r.larg * 0.7 + 0.5;
        for (let i = 1; i < nv; i += passo) {
          const j = (i * 7) % r.n;
          const x = r.xs[i]! + r.nx[j]! * (2.2 + idade * 12) + dx;
          const y = r.ys[i]! + r.ny[j]! * (2.2 + idade * 12) + dy;
          ctx.fillRect(x, y, tam, tam);
        }
      }
    }
    this.rastros.length = vivos;

    // Brilho ampliado.
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = claro ? 'source-over' : 'lighter';
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.brilho, 0, 0, this.canvas.width, this.canvas.height);
    ctx.restore();

    // Garoa fina que cai o tempo todo numa câmara de verdade.
    for (const g of this.chuva) {
      ctx.fillStyle = `rgba(${vapor},${(g.a * (claro ? 0.6 : 1)).toFixed(3)})`;
      ctx.fillRect(g.x, g.y, g.s, g.s);
    }

    // Clareira atrás do texto.
    if (this.temMascara) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 0.62;
      ctx.drawImage(this.mascara, 0, 0, this.canvas.width, this.canvas.height);
      ctx.restore();
    }
  }
}
