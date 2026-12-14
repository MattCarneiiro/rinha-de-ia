/**
 * "Bancada" (Rinha de IA · 05-ui-ux-pro-max): comportamento da página.
 *
 * - Proveta/barra de progresso e capítulo ativo: sempre (inclusive com movimento reduzido).
 * - Animações em loop (CSS) pausam quando saem da tela.
 * - GSAP, carregado sob demanda e só sem prefers-reduced-motion: entrada do hero,
 *   revelações por capítulo, frasco que inclina com o ponteiro e o botão "Agitar".
 * - Tudo é desfeito antes de cada troca de página do ClientRouter.
 */
import type { gsap as GSAP } from 'gsap';

type Gsap = typeof GSAP;

let limpezas: Array<() => void> = [];
let geracao = 0;

const reduzido = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
const limitar = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

export function iniciarLab(): void {
  pararLab();
  const raiz = document.querySelector<HTMLElement>('[data-r5]');
  if (!raiz) return;
  const atual = geracao;
  progresso(raiz);
  pausas(raiz);
  if (!reduzido()) void movimento(raiz, atual);
}

export function pararLab(): void {
  geracao++;
  for (const fn of limpezas.splice(0)) fn();
}

/* ---------- Progresso (proveta + barra) e capítulo ativo ---------- */
function progresso(raiz: HTMLElement): void {
  const niveis = [...raiz.querySelectorAll<HTMLElement>('[data-r5-nivel]')];
  const links = [...raiz.querySelectorAll<HTMLAnchorElement>('[data-r5-cap-link]')];
  const secoes = links.map((l) => document.getElementById(decodeURIComponent(l.hash.slice(1))));
  let quadro = 0;
  let max = 1;

  const medir = () => {
    max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    links.forEach((link, i) => {
      const secao = secoes[i];
      if (!secao) return;
      const topo = secao.getBoundingClientRect().top + scrollY;
      link.style.setProperty('--pos', limitar((topo - innerHeight * 0.5) / max, 0, 1).toFixed(4));
    });
  };
  const pintar = () => {
    quadro = 0;
    const p = limitar(scrollY / max, 0, 1).toFixed(4);
    for (const n of niveis) n.style.setProperty('--p', p);
  };
  const agendar = () => {
    if (!quadro) quadro = requestAnimationFrame(pintar);
  };
  const remedir = () => {
    medir();
    agendar();
  };

  medir();
  pintar();
  addEventListener('scroll', agendar, { passive: true });
  addEventListener('resize', remedir);
  // Fontes, imagens e revelações mudam a altura depois do primeiro cálculo.
  const ro = new ResizeObserver(remedir);
  ro.observe(document.body);

  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        for (const l of links) {
          if (l.hash === `#${e.target.id}`) l.setAttribute('aria-current', 'location');
          else l.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-45% 0px -54% 0px' },
  );
  for (const s of secoes) if (s) io.observe(s);

  limpezas.push(() => {
    removeEventListener('scroll', agendar);
    removeEventListener('resize', remedir);
    cancelAnimationFrame(quadro);
    ro.disconnect();
    io.disconnect();
  });
}

/* ---------- Pausa dos loops fora da tela ---------- */
function pausas(raiz: HTMLElement): void {
  const io = new IntersectionObserver((entradas) => {
    for (const e of entradas) e.target.classList.toggle('r5-pausado', !e.isIntersecting);
  });
  raiz.querySelectorAll('[data-r5-pausavel]').forEach((el) => io.observe(el));
  limpezas.push(() => io.disconnect());
}

/* ---------- GSAP ---------- */
async function movimento(raiz: HTMLElement, atual: number): Promise<void> {
  let gsap: Gsap;
  try {
    const [g, st] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
    gsap = g.gsap;
    gsap.registerPlugin(st.ScrollTrigger);
  } catch {
    // Sem GSAP: mostra tudo no estado final.
    raiz.setAttribute('data-r5-estatico', '');
    return;
  }
  // A página pode ter mudado enquanto o GSAP carregava.
  if (atual !== geracao) return;

  const ctx = gsap.context(() => {
    entrada(gsap, raiz);
    revelacoes(gsap, raiz);
    reator(gsap, raiz);
  }, raiz);
  limpezas.push(() => ctx.revert());
}

function entrada(gsap: Gsap, raiz: HTMLElement): void {
  const hero = raiz.querySelector<HTMLElement>('[data-r5-hero]');
  if (!hero) return;
  const palavras = hero.querySelectorAll('[data-r5-palavra]:not(.marca)');
  const marca = hero.querySelector('.marca');
  const depois = hero.querySelectorAll('[data-r5-depois]');
  const sobe = hero.querySelector('.reator__sobe');

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.fromTo(
    palavras,
    { opacity: 0, y: 28, rotation: 3 },
    { opacity: 1, y: 0, rotation: 0, duration: 0.5, stagger: 0.045, ease: 'back.out(1.6)' },
  );
  if (marca) {
    // "Carimbo": o marcador IA bate na página.
    tl.fromTo(
      marca,
      { opacity: 0, scale: 2.4, rotation: -18 },
      { opacity: 1, scale: 1, rotation: -3, duration: 0.45, ease: 'back.out(2.2)' },
      '-=0.2',
    );
  }
  tl.fromTo(depois, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.08 }, '-=0.15');
  // O frasco enche enquanto o título entra.
  if (sobe) tl.fromTo(sobe, { opacity: 1, y: 170 }, { opacity: 1, y: 0, duration: 1.6, ease: 'power2.out' }, 0.1);

  hero.querySelectorAll<HTMLElement>('[data-r5-contador]').forEach((el) => {
    const alvo = Number(el.dataset.valor ?? '0');
    const estado = { v: 0 };
    tl.to(
      estado,
      {
        v: alvo,
        duration: 0.9,
        ease: 'power1.out',
        onUpdate: () => {
          el.textContent = String(Math.round(estado.v)).padStart(2, '0');
        },
      },
      0.7,
    );
  });
}

function revelacoes(gsap: Gsap, raiz: HTMLElement): void {
  const gatilho = (trigger: Element, start = 'top 85%') => ({ trigger, start, once: true });

  raiz.querySelectorAll('[data-r5-numeral]').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, scale: 0.4, rotation: -14 },
      { opacity: 1, scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(2)', scrollTrigger: gatilho(el) },
    );
  });

  raiz.querySelectorAll('[data-r5-sobe]').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', scrollTrigger: gatilho(el, 'top 90%') },
    );
  });

  // Preset "Stagger List" da skill (back.out(1.4), grid: 'auto').
  raiz.querySelectorAll<HTMLElement>('[data-r5-grade]').forEach((el) => {
    gsap.fromTo(
      el.children,
      { opacity: 0, scale: 0.92, y: 16 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.5,
        ease: 'back.out(1.4)',
        stagger: { each: 0.08, grid: 'auto', from: 'start' },
        scrollTrigger: gatilho(el),
      },
    );
  });

  raiz.querySelectorAll<HTMLElement>('[data-r5-linhas]').forEach((el) => {
    gsap.fromTo(
      el.children,
      { opacity: 0, x: -20 },
      { opacity: 1, x: 0, duration: 0.45, ease: 'power2.out', stagger: 0.08, scrollTrigger: gatilho(el) },
    );
  });

  // O crachá cai do trilho e balança até parar.
  const cracha = raiz.querySelector('[data-r5-cracha]');
  if (cracha) {
    gsap.fromTo(
      cracha,
      { opacity: 0, y: -160, rotation: 12, transformOrigin: '50% 0%' },
      {
        opacity: 1,
        y: 0,
        rotation: 0,
        duration: 1.5,
        ease: 'elastic.out(1, 0.4)',
        scrollTrigger: gatilho(cracha, 'top 80%'),
      },
    );
  }
}

function reator(gsap: Gsap, raiz: HTMLElement): void {
  const hero = raiz.querySelector<HTMLElement>('[data-r5-hero]');
  const tilt = raiz.querySelector('.reator__tilt');
  const corpo = raiz.querySelector('.reator__corpo');
  const nivel = raiz.querySelector('.reator__nivel');
  const sobe = raiz.querySelector('.reator__sobe');
  const jatos = [...raiz.querySelectorAll('.reator__jato')];
  const botao = raiz.querySelector<HTMLButtonElement>('[data-r5-agitar]');
  const status = raiz.querySelector<HTMLElement>('[data-r5-status]');
  if (!hero || !tilt || !corpo || !nivel || !sobe) return;

  gsap.set(tilt, { svgOrigin: '160 380' });
  gsap.set(corpo, { svgOrigin: '160 380' });
  gsap.set(nivel, { svgOrigin: '160 250' });
  gsap.set(jatos, { transformOrigin: '50% 50%' });

  // Preset "Hover Micro-interaction" da skill, adaptado: o frasco inclina na direção
  // do ponteiro e o líquido gira ao contrário (fica nivelado, com um balanço elástico).
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const giraFrasco = gsap.quickTo(tilt, 'rotation', { duration: 0.8, ease: 'power3.out' });
    const giraLiquido = gsap.quickTo(nivel, 'rotation', { duration: 1.6, ease: 'elastic.out(1, 0.3)' });
    const mover = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      const centro = r.left + r.width * 0.72;
      const angulo = limitar(((e.clientX - centro) / (r.width * 0.5)) * 10, -9, 9);
      giraFrasco(angulo);
      giraLiquido(-angulo);
    };
    const soltar = () => {
      giraFrasco(0);
      giraLiquido(0);
    };
    hero.addEventListener('pointermove', mover);
    hero.addEventListener('pointerleave', soltar);
    limpezas.push(() => {
      hero.removeEventListener('pointermove', mover);
      hero.removeEventListener('pointerleave', soltar);
    });
  }

  if (!botao) return;
  let vezes = 0;
  let rodando: ReturnType<Gsap['timeline']> | null = null;

  const agitar = () => {
    if (rodando?.isActive()) return;
    vezes++;
    if (status) status.textContent = 'Reagindo…';
    const tl = gsap.timeline({
      onComplete: () => {
        if (status) status.textContent = `Estável de novo · agitado ${vezes} ${vezes === 1 ? 'vez' : 'vezes'}`;
      },
    });
    const giro = [-10, 9, -7, 5, -3, 0];
    giro.forEach((r, i) => {
      tl.to(corpo, { rotation: r, duration: i === giro.length - 1 ? 0.35 : 0.1, ease: 'sine.inOut' }, i === 0 ? 0 : '>');
    });
    tl.to(sobe, { y: -105, duration: 0.6, ease: 'power2.out' }, 0.05);
    tl.to(sobe, { y: 0, duration: 1.4, ease: 'elastic.out(1, 0.45)' }, 1);
    jatos.forEach((jato, i) => {
      const inicio = 0.3 + i * 0.035;
      tl.fromTo(
        jato,
        { x: 0, y: 0, scale: 0.4, opacity: 1 },
        {
          x: gsap.utils.random(-120, 120),
          y: gsap.utils.random(-170, -70),
          scale: gsap.utils.random(0.8, 1.5),
          duration: 0.55,
          ease: 'power2.out',
        },
        inicio,
      );
      tl.to(jato, { y: '+=60', opacity: 0, duration: 0.5, ease: 'power1.in' }, inicio + 0.55);
    });
    rodando = tl;
  };

  botao.addEventListener('click', agitar);
  limpezas.push(() => botao.removeEventListener('click', agitar));
}
