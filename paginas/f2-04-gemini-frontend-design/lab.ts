/**
 * Scripts da home da fase 2 (reator, enchente, bomba, revelações, tema, menu).
 * Tudo respeita prefers-reduced-motion: sem enchente, sem voo de cacos, sem tremor.
 */
import { bindBubbles } from '@/scripts/animations';
import { initGosma } from './gosma';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* ---------- Reator: a gosma do hero sobe com o scroll e engole a tela ---------- */
function initReator() {
  const hero = document.querySelector<HTMLElement>('[data-reator]');
  const palco = document.querySelector<HTMLElement>('[data-reator-palco]');
  const canvas = document.querySelector<HTMLCanvasElement>('[data-reator-gosma]');
  const texto = document.querySelector<HTMLElement>('[data-reator-texto]');
  if (!hero || !palco || !canvas || !texto) return;

  const gosma = initGosma(canvas, palco, { restEl: texto });
  if (reduced) return;

  let raf = 0;
  const atualiza = () => {
    raf = 0;
    const total = hero.offsetHeight - innerHeight;
    const p = total > 0 ? clamp(-hero.getBoundingClientRect().top / total) : 0;
    const enchente = clamp((p - 0.05) / 0.8);
    gosma.flood(enchente);
    hero.style.setProperty('--p', enchente.toFixed(3));
  };
  const agenda = () => {
    if (!raf) raf = requestAnimationFrame(atualiza);
  };
  addEventListener('scroll', agenda, { passive: true });
  addEventListener('resize', agenda);
  atualiza();
}

/* ---------- Poça do contato ---------- */
function initPoca() {
  const host = document.querySelector<HTMLElement>('[data-poca]');
  const canvas = document.querySelector<HTMLCanvasElement>('[data-poca-gosma]');
  const texto = document.querySelector<HTMLElement>('[data-poca-texto]');
  if (host && canvas && texto) initGosma(canvas, host, { restEl: texto });
}

/* ---------- Barra ganha superfície ao rolar ---------- */
function initBarra() {
  const barra = document.querySelector<HTMLElement>('[data-barra]');
  const sentinela = document.querySelector<HTMLElement>('[data-sentinela]');
  if (!barra || !sentinela) return;
  new IntersectionObserver(([entry]) => {
    barra.classList.toggle('is-rolada', !entry?.isIntersecting);
  }).observe(sentinela);
}

/* ---------- Revelar no scroll ---------- */
function initRevela() {
  const alvos = [...document.querySelectorAll<HTMLElement>('[data-revela]')];
  if (reduced || !('IntersectionObserver' in window)) {
    alvos.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  alvos.forEach((el) => io.observe(el));
}

/* ---------- Bomba: o frasco que explode (e se remonta) ---------- */
function initBomba() {
  const bomba = document.querySelector<HTMLElement>('[data-bomba]');
  const botao = document.querySelector<HTMLButtonElement>('[data-bum]');
  const placar = document.querySelector<HTMLElement>('[data-placar]');
  const secao = bomba?.closest<HTMLElement>('section');
  if (!bomba || !botao || !placar || !secao) return;

  const CHAVE = 'f2g-explosoes';
  let n = 0;
  try {
    n = Number(localStorage.getItem(CHAVE)) || 0;
  } catch {
    /* sem localStorage */
  }
  const escreve = () => {
    placar.textContent =
      n === 0
        ? 'Você ainda não explodiu nada por aqui.'
        : `Você já explodiu este frasco ${n} ${n === 1 ? 'vez' : 'vezes'}.`;
  };
  escreve();

  let ocupado = false;
  botao.addEventListener('click', () => {
    if (ocupado) return;
    ocupado = true;
    n += 1;
    try {
      localStorage.setItem(CHAVE, String(n));
    } catch {
      /* segue sem persistir */
    }
    escreve();
    bomba.classList.remove('is-volta');
    bomba.classList.add('is-bum');
    if (!reduced) secao.classList.add('is-tremendo');
    const espera = reduced ? 1400 : 1500;
    setTimeout(() => {
      secao.classList.remove('is-tremendo');
      bomba.classList.remove('is-bum');
      bomba.classList.add('is-volta');
    }, espera);
    setTimeout(
      () => {
        bomba.classList.remove('is-volta');
        ocupado = false;
      },
      espera + (reduced ? 0 : 700),
    );
  });
}

/* ---------- Tema ---------- */
function initTema() {
  const botao = document.querySelector<HTMLButtonElement>('[data-tema]');
  if (!botao) return;
  const sync = () => {
    const claro = root.dataset['theme'] === 'light';
    botao.setAttribute('aria-label', (claro ? botao.dataset['labelDark'] : botao.dataset['labelLight']) ?? '');
  };
  botao.addEventListener('click', () => {
    const next = root.dataset['theme'] === 'light' ? 'dark' : 'light';
    root.dataset['theme'] = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* sem localStorage */
    }
    sync();
  });
  sync();

  document.querySelectorAll<HTMLElement>('[data-idioma]').forEach((link) => {
    link.addEventListener('click', () => {
      try {
        localStorage.setItem('lang', link.dataset['idioma'] ?? 'pt');
      } catch {
        /* sem localStorage */
      }
    });
  });
}

/* ---------- Menu mobile ---------- */
function initMenu() {
  const botao = document.querySelector<HTMLButtonElement>('[data-menu-botao]');
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  if (!botao || !menu) return;
  let focoAnterior: HTMLElement | null = null;
  const aberto = () => botao.getAttribute('aria-expanded') === 'true';
  const setMenu = (abrir: boolean) => {
    menu.hidden = !abrir;
    botao.setAttribute('aria-expanded', String(abrir));
    botao.setAttribute('aria-label', (abrir ? botao.dataset['labelClose'] : botao.dataset['labelOpen']) ?? '');
    root.classList.toggle('f2g-menu-aberto', abrir);
    if (abrir) {
      focoAnterior = document.activeElement as HTMLElement | null;
      menu.querySelector<HTMLElement>('a')?.focus();
    } else {
      (focoAnterior ?? botao).focus();
    }
  };
  botao.addEventListener('click', () => setMenu(!aberto()));
  menu.addEventListener('click', (e) => {
    if ((e.target as Element | null)?.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (!aberto()) return;
    if (e.key === 'Escape') {
      setMenu(false);
      return;
    }
    if (e.key !== 'Tab') return;
    const focaveis = [botao, ...menu.querySelectorAll<HTMLElement>('a, button')];
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) {
      e.preventDefault();
      ultimo?.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primeiro?.focus();
    }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', (e) => {
    if (e.matches && aberto()) setMenu(false);
  });
}

export function iniciar() {
  bindBubbles();
  initReator();
  initPoca();
  initBarra();
  initRevela();
  initBomba();
  initTema();
  initMenu();
}
