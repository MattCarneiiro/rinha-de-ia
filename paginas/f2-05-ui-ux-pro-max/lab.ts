/**
 * "Instalação 05" (Rinha de IA · fase 2 · ui-ux-pro-max): comportamento da página.
 *
 * Sempre (inclusive com movimento reduzido):
 * - Elevador: andar atual (aria-current + visor), cabine/progresso e seta de direção;
 *   a pílula do celular sai de cena quando o rodapé aparece.
 * - Relógio real dos monitores e o passe de visitante (hora de entrada).
 * - Loops em CSS pausam fora da tela.
 * - Alarme: com movimento reduzido só avisa por texto; sem, inunda a tela de gosma (GSAP).
 * Só sem prefers-reduced-motion (GSAP sob demanda): entrada do hero, portas do elevador em scrub,
 * revelações, impressão dos registros e o reator da CAM 02.
 * Tudo é desfeito antes de cada troca de página do ClientRouter.
 */
import type { gsap as GSAP } from 'gsap';

type Gsap = typeof GSAP;
type Linha = ReturnType<Gsap['timeline']>;

let limpezas: Array<() => void> = [];
let geracao = 0;
let gsapPromessa: Promise<Gsap | null> | null = null;

const reduzido = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
const limitar = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));
const doisDigitos = (n: number): string => String(n).padStart(2, '0');

function carregarGsap(): Promise<Gsap | null> {
  gsapPromessa ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
    .then(([g, st]) => {
      g.gsap.registerPlugin(st.ScrollTrigger);
      return g.gsap;
    })
    .catch(() => null);
  return gsapPromessa;
}

export function iniciarLab(): void {
  pararLab();
  const raiz = document.querySelector<HTMLElement>('[data-r5]');
  if (!raiz) return;
  const atual = geracao;
  elevador(raiz);
  relogios(raiz);
  pausas(raiz);
  alarme(raiz);
  if (!reduzido()) void movimento(raiz, atual);
}

export function pararLab(): void {
  geracao++;
  for (const fn of limpezas.splice(0)) fn();
}

/* ---------- Elevador ---------- */
function elevador(raiz: HTMLElement): void {
  const painel = raiz.querySelector<HTMLElement>('[data-r5-elevador]');
  if (!painel) return;
  const botoes = [...painel.querySelectorAll<HTMLAnchorElement>('[data-r5-botao]')];
  const visor = painel.querySelector<HTMLElement>('[data-r5-visor]');
  const visorNome = painel.querySelector<HTMLElement>('[data-r5-visor-nome]');
  const seta = painel.querySelector<SVGElement>('[data-r5-seta]');
  const secoes = [...raiz.querySelectorAll<HTMLElement>('[data-r5-andar]')];

  let quadro = 0;
  let max = 1;
  let ultimoY = scrollY;

  const medir = () => {
    max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  };
  const pintar = () => {
    quadro = 0;
    painel.style.setProperty('--p', limitar(scrollY / max, 0, 1).toFixed(4));
    // Na pílula do celular, o elevador só chega depois que o hero (e seus botões) passa.
    painel.classList.toggle('elevador--topo', scrollY < innerHeight * 0.6);
    if (seta && Math.abs(scrollY - ultimoY) > 2) {
      seta.toggleAttribute('data-sobe', scrollY < ultimoY);
      ultimoY = scrollY;
    }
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
  const ro = new ResizeObserver(remedir);
  ro.observe(document.body);

  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        for (const b of botoes) {
          const ativo = b.hash === `#${e.target.id}`;
          b.toggleAttribute('aria-current', ativo);
          if (ativo) b.setAttribute('aria-current', 'location');
          if (ativo && visor) visor.textContent = b.dataset.num ?? '';
          if (ativo && visorNome) visorNome.textContent = b.dataset.nome ?? '';
        }
      }
    },
    { rootMargin: '-45% 0px -54% 0px' },
  );
  for (const s of secoes) io.observe(s);

  // A pílula do celular não cobre o rodapé.
  const rodape = document.querySelector('footer');
  const ioRodape = new IntersectionObserver(([e]) => painel.classList.toggle('elevador--fora', Boolean(e?.isIntersecting)));
  if (rodape) ioRodape.observe(rodape);

  limpezas.push(() => {
    removeEventListener('scroll', agendar);
    removeEventListener('resize', remedir);
    cancelAnimationFrame(quadro);
    ro.disconnect();
    io.disconnect();
    ioRodape.disconnect();
  });
}

/* ---------- Relógio dos monitores e passe de visitante ---------- */
function relogios(raiz: HTMLElement): void {
  const agora = new Date();
  const passe = raiz.querySelector<HTMLElement>('[data-r5-passe]');
  if (passe) {
    const hh = doisDigitos(agora.getHours());
    const mm = doisDigitos(agora.getMinutes());
    passe.textContent = `nº ${hh}${mm} · entrada às ${hh}:${mm}`;
  }

  const relogios = [...raiz.querySelectorAll<HTMLElement>('[data-r5-relogio]')];
  if (!relogios.length) return;
  const tique = () => {
    if (document.hidden) return;
    const d = new Date();
    const texto = `${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}:${doisDigitos(d.getSeconds())}`;
    for (const r of relogios) r.textContent = texto;
  };
  tique();
  const id = setInterval(tique, 1000);
  limpezas.push(() => clearInterval(id));
}

/* ---------- Pausa dos loops fora da tela ---------- */
function pausas(raiz: HTMLElement): void {
  const io = new IntersectionObserver((entradas) => {
    for (const e of entradas) e.target.classList.toggle('r5-pausado', !e.isIntersecting);
  });
  raiz.querySelectorAll('[data-r5-pausavel]').forEach((el) => io.observe(el));
  limpezas.push(() => io.disconnect());
}

/* ---------- Alarme de vazamento ---------- */
function alarme(raiz: HTMLElement): void {
  const botao = raiz.querySelector<HTMLButtonElement>('[data-r5-alarme]');
  const status = raiz.querySelector<HTMLElement>('[data-r5-alarme-status]');
  const mar = raiz.querySelector<HTMLElement>('[data-r5-inundacao]');
  if (!botao || !status || !mar) return;
  let tocando = false;
  let vezes = 0;

  const tocar = async () => {
    if (tocando) return;
    vezes++;
    if (reduzido()) {
      status.textContent = `Alarme testado (${vezes}). Nada vazou: a inundação fica desligada com movimento reduzido.`;
      return;
    }
    const gsap = await carregarGsap();
    if (!gsap || !botao.isConnected) return;
    tocando = true;
    botao.setAttribute('aria-busy', 'true');
    status.textContent = 'Alarme acionado: vazamento de gosma em curso.';
    mar.classList.add('is-ativa');
    const texto = mar.querySelector('.inundacao__corpo > *');
    gsap
      .timeline({
        onComplete: () => {
          mar.classList.remove('is-ativa');
          gsap.set(mar, { clearProps: 'transform' });
          botao.removeAttribute('aria-busy');
          tocando = false;
          status.textContent = 'Vazamento contido. Obrigado por testar o alarme.';
        },
      })
      .fromTo(mar, { yPercent: 105 }, { yPercent: 0, duration: 1.1, ease: 'power2.inOut' })
      .fromTo(texto, { scale: 0.6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.5, ease: 'back.out(2)' }, '-=0.3')
      .to(mar, { yPercent: 105, duration: 0.9, ease: 'power2.in' }, '+=1.1');
  };
  const clicar = () => void tocar();
  botao.addEventListener('click', clicar);
  limpezas.push(() => {
    botao.removeEventListener('click', clicar);
    mar.classList.remove('is-ativa');
  });
}

/* ---------- GSAP ---------- */
async function movimento(raiz: HTMLElement, atual: number): Promise<void> {
  const gsap = await carregarGsap();
  if (!gsap) {
    raiz.setAttribute('data-r5-estatico', '');
    return;
  }
  if (atual !== geracao) return;

  const ctx = gsap.context(() => {
    entrada(gsap, raiz);
    portas(gsap, raiz);
    revelacoes(gsap, raiz);
    impressao(gsap, raiz);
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

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.fromTo(
    palavras,
    { opacity: 0, yPercent: 60, rotation: 4 },
    { opacity: 1, yPercent: 0, rotation: 0, duration: 0.55, stagger: 0.05, ease: 'back.out(1.6)' },
  );
  if (marca) {
    tl.fromTo(
      marca,
      { opacity: 0, scale: 2.6, rotation: -20 },
      { opacity: 1, scale: 1, rotation: -3, duration: 0.5, ease: 'back.out(2.2)' },
      '-=0.25',
    );
  }
  tl.fromTo(depois, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.07 }, '-=0.2');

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
      0.8,
    );
  });
}

/** Depois de aberta (portas) ou impressa (papel), a cena fica pronta: voltar a rolagem não fecha de novo. */
function fixar(st: { kill: () => void }, tl: Linha): void {
  st.kill();
  tl.progress(1);
}

/** Preset "Scroll Reveal · Complex" da skill (scrub, sem pin): as portas fecham e abrem com a rolagem. */
function portas(gsap: Gsap, raiz: HTMLElement): void {
  raiz.querySelectorAll<HTMLElement>('[data-r5-poco]').forEach((poco) => {
    const esq = poco.querySelector('[data-r5-porta="esq"]');
    const dir = poco.querySelector('[data-r5-porta="dir"]');
    const numero = poco.querySelector('[data-r5-numero]');
    if (esq && dir) {
      const tl: Linha = gsap.timeline({
        scrollTrigger: { trigger: poco, start: 'top 85%', end: 'top 20%', scrub: 0.6, onLeave: (st) => fixar(st, tl) },
      });
      tl.fromTo(esq, { xPercent: 101 }, { xPercent: 0, ease: 'power2.inOut' }, 0).fromTo(
        dir,
        { xPercent: -101 },
        { xPercent: 0, ease: 'power2.inOut' },
        0,
      );
    }
    if (numero) {
      gsap.fromTo(
        numero,
        { yPercent: 10 },
        { yPercent: -10, ease: 'none', scrollTrigger: { trigger: poco, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    }
  });
}

function revelacoes(gsap: Gsap, raiz: HTMLElement): void {
  const gatilho = (trigger: Element, start = 'top 85%') => ({ trigger, start, once: true });

  raiz.querySelectorAll('[data-r5-sobe]').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', scrollTrigger: gatilho(el, 'top 92%') },
    );
  });

  // Preset "Stagger List" da skill; os tanques descem pendurados, como se viessem de um guindaste.
  raiz.querySelectorAll<HTMLElement>('[data-r5-grade]').forEach((el) => {
    gsap.fromTo(
      el.children,
      { opacity: 0, y: -70 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'back.out(1.3)',
        stagger: { each: 0.12, from: 'start' },
        scrollTrigger: gatilho(el),
      },
    );
  });
}

/** Os registros "saem impressos": o papel desliza da fenda e cada linha aparece em passos. */
function impressao(gsap: Gsap, raiz: HTMLElement): void {
  const papel = raiz.querySelector('[data-r5-papel]');
  if (!papel) return;
  const tl: Linha = gsap.timeline({
    scrollTrigger: { trigger: papel, start: 'top bottom', end: 'top 45%', scrub: 0.5, onLeave: (st) => fixar(st, tl) },
  });
  tl.fromTo(papel, { y: -120 }, { y: 0, ease: 'none' });
  papel.querySelectorAll('[data-r5-registro]').forEach((reg) => {
    gsap.fromTo(
      reg,
      { clipPath: 'inset(0 0 100% 0)' },
      {
        clipPath: 'inset(0 0 0% 0)',
        duration: 0.9,
        ease: 'steps(12)',
        clearProps: 'clipPath',
        scrollTrigger: { trigger: reg, start: 'top 88%', once: true },
      },
    );
  });
}

function reator(gsap: Gsap, raiz: HTMLElement): void {
  const area = raiz.querySelector<HTMLElement>('.reator');
  const tilt = raiz.querySelector('.reator__tilt');
  const corpo = raiz.querySelector('.reator__corpo');
  const nivel = raiz.querySelector('.reator__nivel');
  const sobe = raiz.querySelector('.reator__sobe');
  const jatos = [...raiz.querySelectorAll('.reator__jato')];
  const botao = raiz.querySelector<HTMLButtonElement>('[data-r5-agitar]');
  const status = raiz.querySelector<HTMLElement>('[data-r5-status]');
  const hero = raiz.querySelector<HTMLElement>('[data-r5-hero]');
  if (!area || !tilt || !corpo || !nivel || !sobe || !hero) return;

  gsap.set(tilt, { svgOrigin: '160 380' });
  gsap.set(corpo, { svgOrigin: '160 380' });
  gsap.set(nivel, { svgOrigin: '160 250' });
  gsap.set(jatos, { transformOrigin: '50% 50%' });
  // O frasco enche ao abrir a página.
  gsap.fromTo(sobe, { y: 170 }, { y: 0, duration: 1.6, ease: 'power2.out', delay: 0.4 });

  // O frasco inclina na direção do ponteiro e o líquido fica nivelado (balanço elástico).
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const giraFrasco = gsap.quickTo(tilt, 'rotation', { duration: 0.8, ease: 'power3.out' });
    const giraLiquido = gsap.quickTo(nivel, 'rotation', { duration: 1.6, ease: 'elastic.out(1, 0.3)' });
    const mover = (e: PointerEvent) => {
      const r = area.getBoundingClientRect();
      const centro = r.left + r.width / 2;
      const angulo = limitar(((e.clientX - centro) / (innerWidth * 0.4)) * 12, -10, 10);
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
  let rodando: Linha | null = null;

  const agitar = () => {
    if (rodando?.isActive()) return;
    vezes++;
    if (status) status.textContent = 'Reagindo…';
    const tl = gsap.timeline({
      onComplete: () => {
        if (status) status.textContent = `Estável · agitado ${vezes} ${vezes === 1 ? 'vez' : 'vezes'}`;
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
