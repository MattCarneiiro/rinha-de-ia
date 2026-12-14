/**
 * Comportamento do atlas no navegador: luz (tema), semeadura do nome, culturas dos projetos,
 * plano focal das lâminas e foco da tese. Cada cultura cresce por um número finito de gerações
 * e para sozinha; nada roda para sempre.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Cultura, type Desenho } from './cultura';
import { REGIMES, num } from './regimes';

const raiz = document.documentElement;
const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function iniciarAtlas(): void {
  const culturas: Cultura[] = [];
  luz(culturas);
  void semeadura(culturas).catch(() => raiz.classList.add('sem-gl'));
  placas(culturas);
  gsap.registerPlugin(ScrollTrigger, SplitText);
  laminas();
  void tese();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) for (const c of culturas) if (c.crescendo && !c.pausadaPeloUsuario) c.tocar();
  });
}

/* ---------- Luz: campo escuro / campo claro ---------- */
function luz(culturas: Cultura[]): void {
  const botao = document.querySelector<HTMLButtonElement>('[data-luz]');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!botao) return;
  const sincronizar = () => {
    const claro = raiz.dataset.theme === 'light';
    botao.setAttribute('aria-checked', String(claro));
    meta?.setAttribute('content', claro ? '#ece8dc' : '#05070a');
  };
  sincronizar();
  botao.addEventListener('click', () => {
    const claro = raiz.dataset.theme !== 'light';
    raiz.dataset.theme = claro ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', claro ? 'light' : 'dark');
    } catch {}
    sincronizar();
    for (const c of culturas) {
      c.lerPaleta();
      c.desenhar();
    }
  });
}

/* ---------- Prancha I: o nome cresce ---------- */
async function semeadura(culturas: Cultura[]): Promise<void> {
  const heroi = document.querySelector<HTMLElement>('[data-semeadura]');
  if (!heroi) return;
  const tela = heroi.querySelector<HTMLCanvasElement>('canvas')!;
  const nome = heroi.querySelector<HTMLElement>('[data-nome]')!;
  const linhas = [...nome.querySelectorAll<HTMLElement>('[data-linha]')];
  const fkEl = heroi.querySelector<HTMLElement>('[data-fk]');
  const el = <T extends HTMLElement>(s: string) => heroi.querySelector<T>(s)!;
  const geracaoEl = el('[data-geracao]');
  const estadoEl = el('[data-estado]');
  const celulasEl = el('[data-celulas]');
  const anuncio = el('[data-anuncio]');
  const bPingar = el<HTMLButtonElement>('[data-pingar]');
  const bPausar = el<HTMLButtonElement>('[data-pausar]');
  const bRecomecar = el<HTMLButtonElement>('[data-recomecar]');
  const imediato = reduzido();

  try {
    await document.fonts.load('800 100px "Bricolage Grotesque"');
  } catch {}

  const celulaPara = () => {
    const r = heroi.getBoundingClientRect();
    let c = r.width >= 1024 ? 2 : r.width >= 640 ? 1.6 : 1.25;
    while ((r.width / c) * (r.height / c) > 340_000) c += 0.25;
    return c;
  };
  let celula = celulaPara();

  const caixa = (alvo: Element) => {
    const b = tela.getBoundingClientRect();
    const r = alvo.getBoundingClientRect();
    return { x: (r.left - b.left) / celula, y: (r.top - b.top) / celula, w: r.width / celula, h: r.height / celula };
  };

  /** Escreve o nome no contexto, no mesmo lugar e tamanho do texto da página (linha por linha). */
  const palavra = (ctx: CanvasRenderingContext2D) => {
    const b = tela.getBoundingClientRect();
    const estilo = getComputedStyle(nome);
    const tamanho = parseFloat(estilo.fontSize) / celula;
    const espaco = parseFloat(estilo.letterSpacing);
    ctx.font = `800 ${tamanho}px "Bricolage Grotesque"`;
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${Number.isNaN(espaco) ? 0 : espaco / celula}px`;
    ctx.textBaseline = 'alphabetic';
    for (const linha of linhas) {
      const no = linha.firstChild;
      const marca = linha.querySelector('[data-linha-base]');
      if (!no || !marca) continue;
      const faixa = document.createRange();
      faixa.selectNodeContents(no);
      const rt = faixa.getBoundingClientRect();
      const base = marca.getBoundingClientRect();
      ctx.fillText((no.textContent ?? '').trim(), (rt.left - b.left) / celula, (base.top - b.top) / celula);
    }
    return tamanho;
  };

  const estereis = () => [...document.querySelectorAll('[data-esteril]')];

  const desenho: Desenho = {
    mascara(ctx) {
      ctx.filter = `blur(${Math.max(0.8, 1.6 / celula)}px)`;
      palavra(ctx);
      ctx.filter = 'none';
    },
    sementes(ctx, w, h, sorte) {
      palavra(ctx);
      const d = ctx.getImageData(0, 0, w, h).data;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      const dentro: number[] = [];
      for (let i = 0, n = w * h; i < n; i++) if (d[i * 4]! > 200) dentro.push(i);
      const quantas = Math.max(8, Math.round(dentro.length * 0.0016));
      for (let s = 0; s < quantas; s++) {
        const i = dentro[Math.floor(sorte() * dentro.length)];
        if (i === undefined) break;
        ctx.fillRect((i % w) - 3, Math.floor(i / w) - 3, 6, 6);
      }
    },
    esterilizar(ctx) {
      ctx.save();
      ctx.filter = `blur(${Math.max(2, 8 / celula)}px)`;
      ctx.fillStyle = '#000';
      const folga = 16 / celula;
      for (const alvo of estereis()) {
        const c = caixa(alvo);
        ctx.fillRect(c.x - folga, c.y - folga, c.w + folga * 2, c.h + folga * 2);
      }
      ctx.restore();
    },
  };

  const formatar = (g: number) => String(Math.min(g, 999_999)).padStart(6, '0').replace(/^(\d{3})(\d{3})$/, '$1 $2');
  let contador = 0;

  const marcar = (estado: 'crescendo' | 'pausada' | 'estável') => {
    estadoEl.textContent = estado;
    bPausar.disabled = estado === 'estável';
    bPausar.setAttribute('aria-pressed', String(estado === 'pausada'));
  };

  const c = Cultura.criar({
    canvas: tela,
    celula,
    dentro: REGIMES.coral,
    desenho,
    semente: 1952,
    passos: 16,
    limite: 3200,
    imediato,
    aoQuadro: (g) => {
      if (contador++ % 3 === 0) geracaoEl.textContent = formatar(g);
    },
    aoEstabilizar: () => {
      geracaoEl.textContent = formatar(c?.geracao ?? 0);
      marcar('estável');
    },
  });
  if (!c) {
    raiz.classList.add('sem-gl');
    return;
  }
  culturas.push(c);
  heroi.classList.add('viva');
  if (imediato) bPausar.hidden = true;
  celulasEl.textContent = String(Math.round(64 / celula));
  c.medir();
  marcar(imediato ? 'estável' : 'crescendo');

  const pingar = (x: number, y: number) => {
    c.pausadaPeloUsuario = false;
    c.pingar(x, y);
    if (!imediato) marcar('crescendo');
  };

  // Mouse: clicar e arrastar pinga uma trilha. Toque: só o toque simples (o arrasto rola a página).
  let tipo = 'mouse';
  let ultimo: { x: number; y: number } | null = null;
  tela.addEventListener('pointerdown', (e) => {
    tipo = e.pointerType;
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    ultimo = { x: e.offsetX, y: e.offsetY };
    pingar(e.offsetX, e.offsetY);
  });
  tela.addEventListener('pointermove', (e) => {
    if (!ultimo) return;
    if (!(e.buttons & 1)) {
      ultimo = null;
      return;
    }
    if (Math.hypot(e.offsetX - ultimo.x, e.offsetY - ultimo.y) > 36) {
      ultimo = { x: e.offsetX, y: e.offsetY };
      pingar(e.offsetX, e.offsetY);
    }
  });
  addEventListener('pointerup', () => (ultimo = null));
  tela.addEventListener('click', (e) => {
    if (tipo !== 'mouse') pingar(e.offsetX, e.offsetY);
  });

  // Teclado: o botão pinga num ponto livre (fora das áreas de texto).
  bPingar.addEventListener('click', () => {
    const b = tela.getBoundingClientRect();
    const livres = estereis().map((a) => a.getBoundingClientRect());
    let x = 0;
    let y = 0;
    for (let tentativa = 0; tentativa < 30; tentativa++) {
      x = b.width * (0.08 + Math.random() * 0.84);
      y = b.height * (0.15 + Math.random() * 0.7);
      const px = b.left + x;
      const py = b.top + y;
      if (!livres.some((r) => px > r.left - 40 && px < r.right + 40 && py > r.top - 40 && py < r.bottom + 40)) break;
    }
    pingar(x, y);
    anuncio.textContent = 'Reagente pingado. Uma nova colônia está crescendo na placa.';
  });

  bPausar.addEventListener('click', () => {
    if (!c.crescendo) return;
    if (c.pausadaPeloUsuario) {
      c.pausadaPeloUsuario = false;
      c.tocar();
      marcar('crescendo');
      anuncio.textContent = 'Cultura crescendo.';
    } else {
      c.pausadaPeloUsuario = true;
      c.pausar();
      marcar('pausada');
      anuncio.textContent = 'Cultura pausada.';
    }
  });

  // As regras dentro das letras: trocar o regime reorganiza a forma a partir de onde ela está.
  for (const radio of heroi.querySelectorAll<HTMLInputElement>('input[name="regime"]')) {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      const f = Number(radio.dataset.f);
      const k = Number(radio.dataset.k);
      c.pausadaPeloUsuario = false;
      c.mudarRegime({ nome: radio.value, f, k });
      if (fkEl) fkEl.textContent = `${num(f)} · ${num(k)}`;
      if (!imediato) marcar('crescendo');
      anuncio.textContent = `Regime ${radio.value}: as letras estão mudando de forma.`;
    });
  }

  bRecomecar.addEventListener('click', () => {
    c.pausadaPeloUsuario = false;
    c.semear();
    if (!imediato) marcar('crescendo');
    anuncio.textContent = 'Placa limpa. O nome está crescendo de novo.';
  });

  // Mudou a largura (ou muito a altura): mede e semeia de novo.
  let largura = heroi.clientWidth;
  let altura = heroi.clientHeight;
  let espera = 0;
  new ResizeObserver(() => {
    clearTimeout(espera);
    espera = window.setTimeout(() => {
      const w = heroi.clientWidth;
      const h = heroi.clientHeight;
      if (w === largura && Math.abs(h - altura) < 140) return;
      largura = w;
      altura = h;
      celula = celulaPara();
      c.celula = celula;
      celulasEl.textContent = String(Math.round(64 / celula));
      c.pausadaPeloUsuario = false;
      c.medir();
      if (!imediato) marcar('crescendo');
    }, 240);
  }).observe(heroi);
}

/* ---------- Prancha III: uma cultura por projeto ---------- */
function placas(culturas: Cultura[]): void {
  for (const fig of document.querySelectorAll<HTMLElement>('[data-placa]')) {
    const canvas = fig.querySelector('canvas');
    if (!canvas) continue;
    const lado = canvas.getBoundingClientRect().width || 400;
    const c = Cultura.criar({
      canvas,
      celula: Math.max(1.4, lado / 190),
      dentro: { nome: 'placa', f: Number(fig.dataset.f), k: Number(fig.dataset.k) },
      circulo: true,
      semente: Number(fig.dataset.semente) || 1,
      passos: 12,
      limite: 2800,
      imediato: reduzido(),
      desenho: {
        mascara(ctx, w, h) {
          ctx.filter = 'blur(2px)';
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.43, 0, Math.PI * 2);
          ctx.fill();
          ctx.filter = 'none';
        },
        sementes(ctx, w, h, sorte) {
          const n = Math.max(8, Math.round(w * h * 0.0032));
          for (let i = 0; i < n; i++) {
            const a = sorte() * Math.PI * 2;
            const r = Math.sqrt(sorte()) * Math.min(w, h) * 0.38;
            ctx.fillRect(Math.round(w / 2 + Math.cos(a) * r) - 3, Math.round(h / 2 + Math.sin(a) * r) - 3, 6, 6);
          }
        },
      },
    });
    if (!c) continue; // fica o retrato estático, crescido no servidor
    fig.classList.add('viva');
    culturas.push(c);
    // Semeia quando a placa aparece; depois cresce até estabilizar, mesmo fora da tela.
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        obs.disconnect();
        c.medir();
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    obs.observe(fig);
  }
}

/* ---------- Prancha IV: plano focal ---------- */
function laminas(): void {
  const lista = document.querySelector<HTMLElement>('.laminas__lista');
  if (!lista) return;
  // O modo microscópio só liga com a lista na tela; fora dela, todas as lâminas ficam nítidas.
  ScrollTrigger.create({ trigger: lista, start: 'top 75%', end: 'bottom 25%', toggleClass: { targets: lista, className: 'microscopio' } });
  for (const li of lista.querySelectorAll<HTMLElement>('[data-lamina]')) {
    ScrollTrigger.create({ trigger: li, start: 'top 62%', end: 'bottom 38%', toggleClass: { targets: li, className: 'em-foco' } });
  }
}

/* ---------- Prancha II: a frase entra em foco ---------- */
async function tese(): Promise<void> {
  const frase = document.querySelector<HTMLElement>('[data-foco]');
  if (!frase || reduzido()) return;
  try {
    await document.fonts.ready;
  } catch {}
  const partes = SplitText.create(frase, { type: 'words', wordsClass: 'palavra' });
  gsap.from(partes.words, {
    filter: 'blur(14px)',
    opacity: 0.2,
    duration: 1.4,
    ease: 'power2.out',
    stagger: 0.09,
    scrollTrigger: { trigger: frase, start: 'top 82%', toggleActions: 'play none none none' },
    clearProps: 'filter,opacity',
  });
}
