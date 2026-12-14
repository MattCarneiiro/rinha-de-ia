/**
 * A bancada: liga a óptica às peças da página.
 * Um único estado de instrumento (ângulo do polarizador e do analisador) vale para todas as
 * amostras. Trocar o tema gira o analisador 90°: cruzados (escuro) e paralelos (claro).
 */
import { Optica, PISO, TETO, TEMPO_FINAL, claridade, type Amostra } from './optica';

type Receita = Omit<Amostra, 'celula'> & { celula: number };

const raiz = document.documentElement;
const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
const escalaMax = () => Math.min(window.devicePixelRatio || 1, 1.5);
const temaClaro = () => raiz.dataset.theme === 'light';

const estado = {
  polarizador: 0,
  analisador: temaClaro() ? 0 : Math.PI / 2,
};

/* ---------- laço de animação: só roda enquanto alguém precisa ---------- */

interface Alvo {
  quadro(agora: number): boolean;
}
const ativos = new Set<Alvo>();
let raf = 0;
function pedir(a: Alvo): void {
  ativos.add(a);
  if (!raf) raf = requestAnimationFrame(passo);
}
function passo(agora: number): void {
  raf = 0;
  for (const a of Array.from(ativos)) if (!a.quadro(agora)) ativos.delete(a);
  if (ativos.size) raf = requestAnimationFrame(passo);
}

const suave = (t: number) => 1 - Math.pow(1 - t, 3);
const vaiVolta = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------- retângulos de clareira (texto que os cristais contornam) ---------- */

function retangulosDe(el: Element, base: DOMRect, k: number): number[] {
  const out: number[] = [];
  const push = (r: DOMRect) => {
    if (r.width < 1 || r.height < 1) return;
    out.push((r.left - base.left) * k, (r.top - base.top) * k, (r.right - base.left) * k, (r.bottom - base.top) * k);
  };
  if (el instanceof HTMLElement && el.dataset.clareira === 'linhas') {
    const range = document.createRange();
    range.selectNodeContents(el);
    // Junta os pedaços de cada linha num retângulo só.
    const linhas: DOMRect[] = [];
    for (const r of Array.from(range.getClientRects())) {
      if (r.width < 1) continue;
      const mesma = linhas.find((l) => Math.abs(l.top + l.height / 2 - (r.top + r.height / 2)) < r.height / 2);
      if (mesma) {
        const x0 = Math.min(mesma.left, r.left);
        const y0 = Math.min(mesma.top, r.top);
        const x1 = Math.max(mesma.right, r.right);
        const y1 = Math.max(mesma.bottom, r.bottom);
        linhas[linhas.indexOf(mesma)] = new DOMRect(x0, y0, x1 - x0, y1 - y0);
      } else linhas.push(r);
    }
    linhas.forEach(push);
  } else push(el.getBoundingClientRect());
  return out;
}

function distanciaRet(x: number, y: number, ret: number[]): number {
  let d = Infinity;
  for (let i = 0; i + 3 < ret.length; i += 4) {
    const cx = ((ret[i] ?? 0) + (ret[i + 2] ?? 0)) / 2;
    const cy = ((ret[i + 1] ?? 0) + (ret[i + 3] ?? 0)) / 2;
    const hx = ((ret[i + 2] ?? 0) - (ret[i] ?? 0)) / 2;
    const hy = ((ret[i + 3] ?? 0) - (ret[i + 1] ?? 0)) / 2;
    const qx = Math.abs(x - cx) - hx;
    const qy = Math.abs(y - cy) - hy;
    const fora = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
    d = Math.min(d, fora + Math.min(Math.max(qx, qy), 0));
  }
  return d;
}

/* ---------- campo grande (abertura e contato) ---------- */

interface OpcoesCampo {
  receita: Receita;
  /** Célula em px CSS, a partir da largura da seção. */
  celula: (largura: number) => number;
  duracao: number;
  glifo?: HTMLElement | null;
  /** Elementos fora da seção que também abrem clareira (o cabeçalho, na abertura). */
  extras?: Element[];
  /** Ajusta a altura da seção à janela (só a abertura). */
  alturaJanela?: boolean;
}

class Campo implements Alvo {
  private readonly optica: Optica;
  private amostra: Amostra;
  private inicio = -1;
  private escala = 1;
  private retangulos: number[] = [];
  private folga = 0;
  private celulaGlifo: number | undefined;
  private sementes: { x: number; y: number; t0: number; r: number }[] = [];
  private largura = 0;
  visivel = false;

  constructor(
    readonly secao: HTMLElement,
    readonly canvas: HTMLCanvasElement,
    optica: Optica,
    private readonly op: OpcoesCampo,
  ) {
    this.optica = optica;
    this.amostra = { ...op.receita };
    this.interacao();
  }

  medir(): void {
    if (this.op.alturaJanela) {
      const h = Math.round(Math.min(1100, Math.max(600, window.innerHeight)));
      this.secao.style.height = `${h}px`;
    }
    const base = this.secao.getBoundingClientRect();
    this.largura = base.width;
    const k = Math.min(escalaMax(), Math.sqrt(2.8e6 / Math.max(1, base.width * base.height)));
    this.escala = k;
    const w = Math.max(1, Math.round(base.width * k));
    const h = Math.max(1, Math.round(base.height * k));
    this.optica.dimensionar(w, h);
    this.amostra = { ...this.op.receita, celula: this.op.celula(base.width) * k };

    const els = [...(this.op.extras ?? []), ...Array.from(this.secao.querySelectorAll('[data-clareira]'))];
    this.retangulos = els.flatMap((el) => retangulosDe(el, base, k)).slice(0, 60);
    // Na abertura, a borda de baixo também é clareira: o campo termina num horizonte limpo.
    if (this.op.alturaJanela) this.retangulos.push(0, h + 6 * k, w, h + 400 * k);
    const h1 = this.secao.querySelector('h1, h2');
    const corpo = h1 ? parseFloat(getComputedStyle(h1).fontSize) : 48;
    this.folga = Math.max(18, corpo * 0.34) * k;

    const span = this.op.glifo;
    if (span) {
      const mascara = desenharGlifo(span, base, k, w, h);
      this.optica.glifo(mascara);
      this.celulaGlifo = mascara ? parseFloat(getComputedStyle(span).fontSize) * 0.2 * k : undefined;
      raiz.classList.toggle('cristal-pronto', Boolean(mascara));
    }
  }

  comecar(): void {
    if (this.inicio >= 0) return;
    this.inicio = performance.now();
    pedir(this);
  }

  private tempo(agora: number): number {
    if (this.inicio < 0) return 0;
    if (reduzido.matches) return TEMPO_FINAL;
    return TEMPO_FINAL * suave(Math.min(1, (agora - this.inicio) / this.op.duracao));
  }

  quadro(agora: number): boolean {
    const vel = 0.95; // células por segundo
    const sem: number[] = [];
    let crescendo = false;
    for (const s of this.sementes) {
      const z = reduzido.matches ? 99 : ((agora - s.t0) / 1000) * vel - 0.12;
      if (z * this.amostra.celula < s.r + this.amostra.celula * 0.3) crescendo = true;
      sem.push(s.x, s.y, z, s.r);
    }
    const t = this.tempo(agora);
    this.optica.desenhar(this.amostra, {
      largura: this.optica.canvas.width,
      altura: this.optica.canvas.height,
      tempo: t,
      platina: 0,
      polarizador: estado.polarizador,
      analisador: estado.analisador,
      retangulos: this.retangulos,
      folga: this.folga,
      ...(this.celulaGlifo !== undefined ? { celulaGlifo: this.celulaGlifo } : {}),
      sementes: sem,
    });
    return (this.inicio >= 0 && t < TEMPO_FINAL) || crescendo;
  }

  larguraMedida(): number {
    return this.largura;
  }

  /** Arrastar gira o polarizador; clicar funde um ponto e semeia um cristal novo. */
  private interacao(): void {
    const c = this.canvas;
    let x0 = 0;
    let y0 = 0;
    let ang0 = 0;
    let arrastou = false;
    let apertado = false;
    c.addEventListener('pointerdown', (e) => {
      apertado = true;
      arrastou = false;
      x0 = e.clientX;
      y0 = e.clientY;
      ang0 = estado.polarizador;
      if (e.pointerType === 'mouse') c.setPointerCapture(e.pointerId);
    });
    c.addEventListener('pointermove', (e) => {
      if (!apertado || e.pointerType !== 'mouse') return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 5 || Math.abs(e.clientY - y0) > 5) arrastou = true;
      if (arrastou) girarPolarizador(ang0 + dx * 0.006);
    });
    c.addEventListener('pointercancel', () => {
      apertado = false;
    });
    c.addEventListener('pointerup', (e) => {
      if (!apertado) return;
      apertado = false;
      if (arrastou) return;
      const b = this.secao.getBoundingClientRect();
      const x = (e.clientX - b.left) * this.escala;
      const y = (e.clientY - b.top) * this.escala;
      const livre = distanciaRet(x, y, this.retangulos) - this.folga * 1.3;
      const r = Math.min(this.amostra.celula * 0.95, livre);
      if (r < this.amostra.celula * 0.22) return;
      this.sementes.push({ x, y, t0: performance.now(), r });
      if (this.sementes.length > 8) this.sementes.shift();
      pedir(this);
    });
  }
}

/** Desenha o texto do span num canvas do tamanho do campo, na posição exata da página. */
function desenharGlifo(span: HTMLElement, base: DOMRect, k: number, w: number, h: number): HTMLCanvasElement | null {
  const rects = span.getClientRects();
  const r = rects[0];
  const texto = span.textContent ?? '';
  if (!r || !texto.trim()) return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d') as (CanvasRenderingContext2D & { letterSpacing?: string }) | null;
  if (!ctx) return null;
  const cs = getComputedStyle(span);
  const tam = parseFloat(cs.fontSize) * k;
  ctx.font = `${cs.fontWeight} ${tam}px ${cs.fontFamily}`;
  const ls = parseFloat(cs.letterSpacing);
  if (!Number.isNaN(ls) && 'letterSpacing' in ctx) ctx.letterSpacing = `${ls * k}px`;
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(texto);
  const asc = m.fontBoundingBoxAscent;
  const desc = m.fontBoundingBoxDescent;
  const topo = (r.top - base.top) * k;
  const alt = r.height * k;
  const linhaBase = topo + (alt - (asc + desc)) / 2 + asc;
  ctx.fillText(texto, (r.left - base.left) * k, linhaBase);
  return c;
}

/* ---------- lâminas pequenas (projetos, artigos, escala) ---------- */

class Lamina implements Alvo {
  private inicio = -1;
  private platina = 0;
  private platinaDe = 0;
  private platinaPara = 0;
  private giroInicio = -1;
  visivel = false;
  sujo = true;

  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly receita: Receita,
    private readonly oficina: Optica,
    readonly cresce: boolean,
  ) {}

  comecar(): void {
    if (this.inicio >= 0) return;
    this.inicio = performance.now();
    pedir(this);
  }

  girar(para: number): void {
    this.platinaDe = this.platina;
    this.platinaPara = para;
    this.giroInicio = performance.now();
    pedir(this);
  }

  quadro(agora: number): boolean {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return false;
    const b = this.canvas.getBoundingClientRect();
    const k = escalaMax();
    const w = Math.max(1, Math.round(b.width * k));
    const h = Math.max(1, Math.round(b.height * k));
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;

    let t = TEMPO_FINAL;
    if (this.cresce) {
      if (this.inicio < 0) t = 0;
      else if (!reduzido.matches) t = TEMPO_FINAL * suave(Math.min(1, (agora - this.inicio) / 1700));
    }
    let girando = false;
    if (this.giroInicio >= 0) {
      const g = reduzido.matches ? 1 : Math.min(1, (agora - this.giroInicio) / 900);
      this.platina = this.platinaDe + (this.platinaPara - this.platinaDe) * suave(g);
      girando = g < 1;
    }

    this.oficina.dimensionar(w, h, false);
    const H = this.oficina.canvas.height;
    this.oficina.desenhar(
      { ...this.receita, celula: this.receita.celula * Math.min(w, h) },
      {
        largura: w,
        altura: h,
        tempo: t,
        platina: this.platina,
        polarizador: estado.polarizador,
        analisador: estado.analisador,
      },
    );
    ctx.drawImage(this.oficina.canvas, 0, H - h, w, h, 0, 0, w, h);
    this.sujo = false;
    return (this.cresce && this.inicio >= 0 && t < TEMPO_FINAL) || girando;
  }
}

/* ---------- montagem ---------- */

const campos: Campo[] = [];
const laminas: Lamina[] = [];

function redesenharTudo(): void {
  for (const c of campos) if (c.visivel) pedir(c);
  for (const l of laminas) {
    if (l.visivel) pedir(l);
    else l.sujo = true;
  }
}

function girarPolarizador(rad: number): void {
  const graus = ((((rad * 180) / Math.PI) % 180) + 180) % 180;
  estado.polarizador = (graus * Math.PI) / 180;
  const giro = document.querySelector<HTMLInputElement>('#giro');
  const saida = document.querySelector<HTMLOutputElement>('#giro-valor');
  if (giro) giro.value = String(Math.round(graus));
  if (saida) saida.textContent = `${Math.round(graus)}°`;
  redesenharTudo();
}

/* Cores da página acompanham o analisador quadro a quadro, para o vidro e o papel coincidirem. */
const ESCURO = { tinta: [238, 240, 238], suave: [162, 167, 171], linha: [35, 39, 42], acento: [239, 124, 188] };
const CLARO = { tinta: [11, 12, 13], suave: [80, 85, 90], linha: [211, 214, 210], acento: [29, 111, 75] };
const mistura = (a: number[], b: number[], s: number) =>
  `rgb(${a.map((v, i) => Math.round(v + ((b[i] ?? v) - v) * s)).join(' ')})`;

function aplicarCores(): void {
  const s = claridade(estado.analisador);
  const st = raiz.style;
  st.setProperty('--fundo', mistura(PISO, TETO, s));
  st.setProperty('--tinta', mistura(ESCURO.tinta, CLARO.tinta, s));
  st.setProperty('--suave', mistura(ESCURO.suave, CLARO.suave, s));
  st.setProperty('--linha', mistura(ESCURO.linha, CLARO.linha, s));
  st.setProperty('--acento', mistura(ESCURO.acento, CLARO.acento, s));
}
function limparCores(): void {
  for (const v of ['--fundo', '--tinta', '--suave', '--linha', '--acento']) raiz.style.removeProperty(v);
}

let animTema: Alvo | null = null;
function mudarTema(claro: boolean): void {
  raiz.dataset.theme = claro ? 'light' : 'dark';
  try {
    localStorage.setItem('theme', claro ? 'light' : 'dark');
  } catch {}
  sincronizarRadios();
  const de = estado.analisador;
  const para = claro ? 0 : Math.PI / 2;
  if (animTema) ativos.delete(animTema);
  if (reduzido.matches || de === para) {
    estado.analisador = para;
    limparCores();
    redesenharTudo();
    return;
  }
  const t0 = performance.now();
  animTema = {
    quadro(agora) {
      const g = Math.min(1, (agora - t0) / 750);
      estado.analisador = de + (para - de) * vaiVolta(g);
      aplicarCores();
      redesenharTudo();
      if (g >= 1) {
        limparCores();
        animTema = null;
        return false;
      }
      return true;
    },
  };
  pedir(animTema);
}

function sincronizarRadios(): void {
  const claro = temaClaro();
  document.querySelectorAll<HTMLInputElement>('input[name="luz"]').forEach((r) => {
    r.checked = (r.value === 'light') === claro;
  });
}

function lerReceita(el: HTMLElement): Receita | null {
  try {
    return JSON.parse(el.dataset.amostra ?? '') as Receita;
  } catch {
    return null;
  }
}

function montar(): void {
  sincronizarRadios();
  document.querySelectorAll<HTMLInputElement>('input[name="luz"]').forEach((r) => {
    r.addEventListener('change', () => {
      if (r.checked) mudarTema(r.value === 'light');
    });
  });

  // Menu do celular.
  const botao = document.querySelector<HTMLButtonElement>('.menu-botao');
  const menu = document.getElementById('menu');
  if (botao && menu) {
    const fechar = () => {
      botao.setAttribute('aria-expanded', 'false');
      menu.hidden = true;
    };
    botao.addEventListener('click', () => {
      const abrir = botao.getAttribute('aria-expanded') !== 'true';
      botao.setAttribute('aria-expanded', String(abrir));
      menu.hidden = !abrir;
    });
    menu.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('a')) fechar();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        fechar();
        botao.focus();
      }
    });
  }

  const giro = document.querySelector<HTMLInputElement>('#giro');
  giro?.addEventListener('input', () => girarPolarizador((Number(giro.value) * Math.PI) / 180));

  // Sem WebGL a página continua inteira; só perde as amostras.
  const teste = document.createElement('canvas');
  const oficina = Optica.criar(teste);
  if (!oficina) {
    raiz.classList.add('sem-gl');
    return;
  }

  const observador = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        const alvo = (e.target as HTMLElement & { __alvo?: Campo | Lamina }).__alvo;
        if (!alvo) continue;
        alvo.visivel = e.isIntersecting;
        if (!e.isIntersecting) continue;
        if (alvo instanceof Lamina) {
          if (alvo.cresce) alvo.comecar();
          if (alvo.sujo) pedir(alvo);
        } else {
          alvo.comecar();
          pedir(alvo);
        }
      }
    },
    { rootMargin: '120px 0px' },
  );

  // Abertura e contato: cada um com seu contexto WebGL.
  const heroi = document.querySelector<HTMLElement>('.heroi');
  const contato = document.querySelector<HTMLElement>('.contato');
  const topo = Array.from(document.querySelectorAll('.topo [data-clareira]'));
  for (const [secao, extra] of [
    [heroi, true],
    [contato, false],
  ] as const) {
    if (!secao) continue;
    const canvas = secao.querySelector<HTMLCanvasElement>('canvas.campo');
    const receita = lerReceita(secao);
    if (!canvas || !receita) continue;
    const optica = Optica.criar(canvas);
    if (!optica) continue;
    const campo = new Campo(secao, canvas, optica, {
      receita,
      celula: extra ? (w) => Math.min(190, Math.max(104, w * 0.12)) : (w) => Math.min(230, Math.max(120, w * 0.15)),
      duracao: extra ? 2300 : 2000,
      glifo: extra ? secao.querySelector<HTMLElement>('.cristal') : null,
      ...(extra ? { extras: topo, alturaJanela: true } : {}),
    });
    campo.medir();
    campos.push(campo);
    // O que já está na tela começa a cristalizar sem esperar o observador.
    const r = secao.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) {
      campo.visivel = true;
      campo.comecar();
    }
    (secao as HTMLElement & { __alvo?: Campo }).__alvo = campo;
    observador.observe(secao);
  }

  document.querySelectorAll<HTMLCanvasElement>('canvas[data-amostra]').forEach((c) => {
    const receita = lerReceita(c);
    if (!receita) return;
    const lamina = new Lamina(c, receita, oficina, receita.modo !== 2);
    laminas.push(lamina);
    (c as HTMLCanvasElement & { __alvo?: Lamina }).__alvo = lamina;
    observador.observe(c);
    const peca = c.closest<HTMLElement>('[data-platina]');
    if (peca) {
      // Passar o mouse gira a platina: o cristal gira no shader e a graduação gira junto, em CSS.
      const graus = Number(peca.dataset.platina) || 45;
      let volta = 0;
      const entrar = () => {
        volta += 1;
        lamina.girar((volta * graus * Math.PI) / 180);
        peca.style.setProperty('--giro', `${volta * graus}deg`);
      };
      peca.addEventListener('pointerenter', entrar);
      peca.addEventListener('focusin', entrar);
    }
  });

  // Redimensionar: só quando a largura muda (barra do navegador no celular mexe só na altura).
  let largura = window.innerWidth;
  let espera = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(espera);
    espera = window.setTimeout(() => {
      if (window.innerWidth === largura) return;
      largura = window.innerWidth;
      for (const c of campos) {
        c.medir();
        pedir(c);
      }
      redesenharTudo();
    }, 180);
  });
}

async function iniciar(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {}
  montar();
}

void iniciar();
