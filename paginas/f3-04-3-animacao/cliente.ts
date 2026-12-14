import { Camara } from './camara';
import { iniciarCromatograma } from './cromatograma';

const raiz = document.documentElement;
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const camaras: Camara[] = [];

/* ---------- cabeçalho ---------- */

const topo = document.querySelector<HTMLElement>('.topo');
const marcarTopo = () => topo?.classList.toggle('rolou', scrollY > 24);
addEventListener('scroll', marcarTopo, { passive: true });
marcarTopo();

/* ---------- menu no celular ---------- */

const btnMenu = document.querySelector<HTMLButtonElement>('.menu-btn');
const painel = document.getElementById('menu-painel');
function abrirMenu(abrir: boolean) {
  if (!btnMenu || !painel) return;
  btnMenu.setAttribute('aria-expanded', String(abrir));
  btnMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
  raiz.classList.toggle('menu-aberto', abrir);
  if (abrir) {
    painel.hidden = false;
    requestAnimationFrame(() => painel.classList.add('aberto'));
  } else {
    painel.classList.remove('aberto');
    setTimeout(() => {
      if (!painel.classList.contains('aberto')) painel.hidden = true;
    }, reduz ? 0 : 260);
  }
}
btnMenu?.addEventListener('click', () => abrirMenu(btnMenu.getAttribute('aria-expanded') !== 'true'));
painel?.addEventListener('click', (e) => {
  if ((e.target as Element).closest('a')) abrirMenu(false);
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && btnMenu?.getAttribute('aria-expanded') === 'true') {
    abrirMenu(false);
    btnMenu.focus();
  }
});

/* ---------- câmaras ---------- */

const heroEl = document.querySelector<HTMLElement>('.camara');
const heroCanvas = heroEl?.querySelector<HTMLCanvasElement>('.camara-canvas');
const campo = document.querySelector<HTMLInputElement>('#campo');
let hero: Camara | undefined;
if (heroEl && heroCanvas) {
  hero = new Camara({
    canvas: heroCanvas,
    alvo: heroEl,
    campo: campo ? Number(campo.value) / 100 : 0.4,
    estatica: reduz,
    clareiras: () => [...heroEl.querySelectorAll('[data-clareira]')],
  });
  camaras.push(hero);
}

const fimEl = document.querySelector<HTMLElement>('.fim');
const fimCanvas = fimEl?.querySelector<HTMLCanvasElement>('.camara-canvas');
let fim: Camara | undefined;
if (fimEl && fimCanvas) {
  fim = new Camara({
    canvas: fimCanvas,
    alvo: fimEl,
    campo: 0.9,
    taxa: 0.75,
    pares: 2.6,
    estatica: reduz,
    clareiras: () => [...fimEl.querySelectorAll('[data-clareira]')],
  });
  camaras.push(fim);
}

if (campo) {
  const pintar = () => campo.style.setProperty('--v', `${campo.value}%`);
  campo.addEventListener('input', () => {
    hero?.setCampo(Number(campo.value) / 100);
    pintar();
  });
  pintar();
}

document.fonts?.ready.then(() => camaras.forEach((c) => c.remedir()));

/* ---------- tema: o claro é o negativo da foto ---------- */

const btnTema = document.querySelector<HTMLButtonElement>('.tema');
const corMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
function rotularTema() {
  const claro = raiz.dataset.theme === 'light';
  btnTema?.setAttribute('aria-label', claro ? 'Alternar para o tema escuro' : 'Alternar para o tema claro');
  btnTema?.setAttribute('title', claro ? 'Tema escuro' : 'Tema claro');
  corMeta?.setAttribute('content', claro ? '#DADFE2' : '#05070A');
}
function aplicarTema(novo: 'light' | 'dark') {
  raiz.dataset.theme = novo;
  try {
    localStorage.setItem('theme', novo);
  } catch {}
  rotularTema();
  camaras.forEach((c) => c.repintar());
}
btnTema?.addEventListener('click', () => {
  const novo = raiz.dataset.theme === 'light' ? 'dark' : 'light';
  if (reduz || !document.startViewTransition) {
    aplicarTema(novo);
    return;
  }
  raiz.classList.add('vt-tema');
  const vt = document.startViewTransition(() => aplicarTema(novo));
  vt.finished.finally(() => raiz.classList.remove('vt-tema'));
});
rotularTema();

/* ---------- abertura: o título condensa e o "IA" decai ---------- */

const titulo = document.querySelector<HTMLElement>('.camara h1');
if (titulo) {
  requestAnimationFrame(() => requestAnimationFrame(() => titulo.classList.add('on')));
  if (!reduz) {
    setTimeout(() => hero?.chuveiro(7), 250);
    const ia = titulo.querySelector('.ia');
    if (ia) {
      setTimeout(() => hero?.explodir(ia, 9), 1050);
      let ultimo = 0;
      ia.addEventListener('pointerenter', () => {
        const agora = performance.now();
        if (agora - ultimo < 600) return;
        ultimo = agora;
        hero?.explodir(ia, 7);
      });
    }
  }
}

// Os botões principais também "disparam" partículas na câmara em que estão.
for (const [btn, cam] of [
  [document.querySelector('.camara .btn'), hero],
  [document.querySelector('.fim .btn'), fim],
] as const) {
  if (!btn || !cam) continue;
  let ultimo = 0;
  const disparar = () => {
    const agora = performance.now();
    if (agora - ultimo < 500) return;
    ultimo = agora;
    cam.explodir(btn, 8);
  };
  btn.addEventListener('pointerenter', disparar);
  btn.addEventListener('focus', disparar);
}

/* ---------- revelações ao rolar ---------- */

const io = new IntersectionObserver(
  (entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('on');
      io.unobserve(e.target);
    }
  },
  { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
);
document.querySelectorAll('[data-revela], .condensa:not(.camara h1), .evento').forEach((el) => io.observe(el));

// Passar o mouse (ou focar) numa placa refaz o evento.
document.querySelectorAll<HTMLElement>('.placa').forEach((placa) => {
  const ev = placa.querySelector<SVGSVGElement>('.evento');
  if (!ev || reduz) return;
  let ultimo = 0;
  const refazer = () => {
    const agora = performance.now();
    if (!ev.classList.contains('on') || agora - ultimo < 2600) return;
    ultimo = agora;
    ev.classList.remove('on');
    void ev.getBoundingClientRect();
    ev.classList.add('on');
  };
  placa.addEventListener('pointerenter', refazer);
  placa.addEventListener('focusin', refazer);
});

/* ---------- cromatograma ---------- */

const croma = document.querySelector<HTMLElement>('.croma');
if (croma) iniciarCromatograma(croma, !reduz);
