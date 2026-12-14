/**
 * O frasco do hero como objeto físico.
 * - Arrastar: segue o dedo 1:1 a partir de onde foi pego; resiste (rubber-band) fora do hero
 *   e contra a bancada.
 * - Soltar: volta para casa numa mola que herda a velocidade do arremesso.
 * - Inclina na direção do movimento (mola de rotação 0.8/0.4) e a gosma balança pela aceleração,
 *   ficando nivelada com o mundo, não com o vidro.
 * - Bolhas sobem no espaço do mundo (não giram com o frasco) e saem mais quando ele é sacudido.
 * - Movimento reduzido: sem molas nem bolhas subindo; ao soltar, o frasco some e reaparece em casa.
 */
import { MOLA, Mola, Rastro, animar, limitar, limitarElastico, menosMovimento } from './fisica';

/** Distância (px) a partir da qual um toque vira arrasto. */
const LIMIAR = 6;
/** Origem da rotação no frasco (fração da largura/altura) e distância até a boca. */
const ORIGEM_X = 0.5;
const ORIGEM_Y = 0.735;
const BOCA_Y = 0.03;
/** "Gravidade" que nivela a gosma: maior = balança menos. */
const GRAVIDADE = 2600;
const MAX_BOLHAS = 32;

interface Bolha {
  el: HTMLSpanElement;
  ativa: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  dur: number;
  fase: number;
}

export function iniciarFrasco(palco: HTMLElement): void {
  const frasco = palco.querySelector<HTMLButtonElement>('[data-frasco]');
  const liquido = palco.querySelector<SVGGElement>('[data-liquido]');
  const onda = palco.querySelector<SVGGElement>('[data-onda]');
  const sombra = palco.querySelector<HTMLElement>('[data-sombra]');
  const camada = palco.querySelector<HTMLElement>('[data-bolhas]');
  const dica = palco.querySelector<HTMLElement>('[data-dica]');
  const hero = palco.closest<HTMLElement>('[data-hero]') ?? palco;
  if (!frasco || !liquido || !onda || !sombra || !camada) return;

  const reduzido = menosMovimento();

  const x = new Mola(0, MOLA.padrao, 0.05);
  const y = new Mola(0, MOLA.padrao, 0.05);
  const giro = new Mola(0, MOLA.rotacao, 0.01);
  const gosma = new Mola(0, MOLA.liquido, 0.01);
  const escala = new Mola(1, MOLA.toque, 0.0005);
  const rastroX = new Rastro();
  const rastroY = new Rastro();

  let arrasto: {
    id: number;
    sx: number;
    sy: number;
    bx: number;
    by: number;
    movido: boolean;
    lim: { minX: number; maxX: number; minY: number; maxY: number; dim: number };
  } | null = null;
  let suprimirClique = false;
  let lado = 1;
  let visivel = true;

  // Estado derivado, atualizado a cada quadro.
  let antX = 0;
  let antY = 0;
  let vx = 0;
  let vy = 0;
  let vxAnt = 0;
  let vyAnt = 0;
  let ax = 0;
  let ay = 0;
  let energia = 0;
  let fase = 0;
  let proximaBolha = 0.5;

  /* ---------- Bolhas ---------- */
  const bolhas: Bolha[] = Array.from({ length: MAX_BOLHAS }, () => {
    const el = document.createElement('span');
    el.className = 'ap-bolha';
    camada.appendChild(el);
    return { el, ativa: false, x: 0, y: 0, vx: 0, vy: 0, vida: 0, dur: 1, fase: 0 };
  });

  /** Boca do frasco no espaço do palco, já com translação e rotação aplicadas. */
  function boca(): { bx: number; by: number; ux: number; uy: number } {
    const w = frasco!.offsetWidth;
    const h = frasco!.offsetHeight;
    const ox = frasco!.offsetLeft + w * ORIGEM_X + x.valor;
    const oy = frasco!.offsetTop + h * ORIGEM_Y + y.valor;
    const d = -(ORIGEM_Y - BOCA_Y) * h * escala.valor;
    const r = (giro.valor * Math.PI) / 180;
    // Vetor (0, d) girado por r (rotate() do CSS: horário com y para baixo).
    return { bx: ox - d * Math.sin(r), by: oy + d * Math.cos(r), ux: Math.sin(r), uy: -Math.cos(r) };
  }

  function emitir(quantas: number, forca: number): void {
    const { bx, by, ux, uy } = boca();
    for (let i = 0; i < quantas; i++) {
      const b = bolhas.find((b) => !b.ativa);
      if (!b) return;
      const abre = (Math.random() - 0.5) * 0.9; // ~±25°
      const dx = ux * Math.cos(abre) - uy * Math.sin(abre);
      const dy = ux * Math.sin(abre) + uy * Math.cos(abre);
      const v = forca * (0.55 + Math.random() * 0.6);
      const tam = 8 + Math.random() * 12;
      b.ativa = true;
      b.x = bx + (Math.random() - 0.5) * 14;
      b.y = by;
      // Herda metade da velocidade do frasco: as bolhas saem com o momento do gesto.
      b.vx = dx * v + vx * 0.5;
      b.vy = dy * v + vy * 0.5;
      b.vida = 0;
      b.dur = 1.3 + Math.random() * 0.8;
      b.fase = Math.random() * Math.PI * 2;
      b.el.style.setProperty('--tam', `${tam.toFixed(1)}px`);
      b.el.style.opacity = '0';
    }
  }

  function passoBolhas(dt: number): boolean {
    let alguma = false;
    for (const b of bolhas) {
      if (!b.ativa) continue;
      b.vida += dt;
      const t = b.vida / b.dur;
      if (t >= 1) {
        b.ativa = false;
        b.el.style.opacity = '0';
        continue;
      }
      alguma = true;
      b.vy += -110 * dt; // empuxo
      b.vx *= Math.exp(-2.2 * dt);
      b.vy *= Math.exp(-1.1 * dt);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const oscila = Math.sin(b.vida * 5 + b.fase) * 3;
      const s = t < 0.22 ? 0.4 + 0.6 * (t / 0.22) : t > 0.85 ? 1 + (t - 0.85) * 1.6 : 1;
      const o = t < 0.1 ? t / 0.1 : t > 0.8 ? Math.max(0, 1 - (t - 0.8) / 0.2) : 1;
      b.el.style.transform = `translate3d(${(b.x + oscila).toFixed(1)}px, ${b.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${s.toFixed(3)})`;
      b.el.style.opacity = o.toFixed(3);
    }
    return alguma;
  }

  /* ---------- Quadro ---------- */
  function desenhar(): void {
    frasco!.style.transform = `translate3d(${x.valor.toFixed(2)}px, ${y.valor.toFixed(2)}px, 0) rotate(${giro.valor.toFixed(2)}deg) scale(${escala.valor.toFixed(4)})`;
    // Gosma nivelada com o mundo: compensa a rotação do vidro e soma o balanço.
    liquido!.setAttribute('transform', `rotate(${(gosma.valor - giro.valor).toFixed(2)} 120 214)`);
    onda!.setAttribute('transform', `translate(${fase.toFixed(2)} 0)`);
    const altura = Math.max(0, -y.valor);
    const s = (1 - Math.min(altura / 520, 0.55)) * (2 - escala.valor);
    sombra!.style.transform = `translate3d(${x.valor.toFixed(2)}px, 0, 0) scale(${s.toFixed(3)})`;
    sombra!.style.opacity = (1 - Math.min(altura / 420, 0.7)).toFixed(3);
  }

  const laco = (dt: number): boolean => {
    if (!arrasto) {
      x.passo(dt);
      y.passo(dt);
    }
    // Velocidade e aceleração do frasco na tela (servem para arrasto e para mola).
    const nvx = (x.valor - antX) / dt;
    const nvy = (y.valor - antY) / dt;
    antX = x.valor;
    antY = y.valor;
    vx += (nvx - vx) * 0.35;
    vy += (nvy - vy) * 0.35;
    const nax = (vx - vxAnt) / dt;
    const nay = (vy - vyAnt) / dt;
    vxAnt = vx;
    vyAnt = vy;
    ax += (nax - ax) * 0.25;
    ay += (nay - ay) * 0.25;

    // Inclina para onde vai (antecipação de desenho animado) e a gosma se atrasa.
    giro.ir(limitar(vx * 0.024, -24, 24));
    giro.passo(dt);
    gosma.ir(limitar((Math.atan2(ax, GRAVIDADE) * 180) / Math.PI, -38, 38));
    gosma.passo(dt);
    escala.passo(dt);

    energia = energia * Math.exp(-2.4 * dt) + Math.min(Math.hypot(ax, ay), 30000) * dt * 0.00018;
    fase = (fase + (Math.abs(vx) * 0.12 + Math.abs(gosma.velocidade) * 0.5) * dt) % 80;

    // Bolhas: ritmo calmo parado, chiado quando sacode.
    proximaBolha -= dt * (1 + energia * 9);
    if (proximaBolha <= 0 && visivel) {
      emitir(1 + Math.floor(energia * 1.5), 60 + energia * 260);
      proximaBolha = 0.75 + Math.random() * 0.45;
    }
    const temBolha = passoBolhas(dt);

    desenhar();
    const emMovimento = !x.parada || !y.parada || !giro.parada || !gosma.parada || !escala.parada;
    return visivel || Boolean(arrasto) || emMovimento || temBolha;
  };

  /* ---------- Gestos ---------- */
  function medirLimites() {
    const r = hero.getBoundingClientRect();
    const p = palco.getBoundingClientRect();
    const esq = p.left + frasco!.offsetLeft;
    const topo = p.top + frasco!.offsetTop;
    const w = frasco!.offsetWidth;
    const h = frasco!.offsetHeight;
    return {
      minX: r.left + 8 - esq,
      maxX: r.right - 8 - (esq + w),
      minY: Math.min(0, r.top + 96 - topo),
      maxY: 0, // a bancada: empurrar para baixo só afunda um pouco
      dim: Math.max(h, 240),
    };
  }

  function esconderDica(): void {
    dica?.classList.add('is-feito');
  }

  frasco.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    frasco.setPointerCapture(e.pointerId);
    // Interrompe no meio do voo: segura no valor que está na tela, sem pulo.
    x.fixar(x.valor);
    y.fixar(y.valor);
    arrasto = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      bx: x.valor,
      by: y.valor,
      movido: false,
      lim: medirLimites(),
    };
    rastroX.limpar();
    rastroY.limpar();
    rastroX.marcar(x.valor, e.timeStamp);
    rastroY.marcar(y.valor, e.timeStamp);
    // Resposta no toque, não no soltar: o frasco "sobe" para a mão.
    if (!reduzido) escala.ir(1.05);
    animar(laco);
  });

  frasco.addEventListener('pointermove', (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const dx = e.clientX - arrasto.sx;
    const dy = e.clientY - arrasto.sy;
    if (!arrasto.movido && Math.hypot(dx, dy) < LIMIAR) return;
    arrasto.movido = true;
    esconderDica();
    const { lim } = arrasto;
    const brutoX = arrasto.bx + dx;
    const brutoY = arrasto.by + dy;
    x.fixar(limitarElastico(brutoX, lim.minX, lim.maxX, lim.dim));
    y.fixar(limitarElastico(brutoY, lim.minY, lim.maxY, lim.dim * 0.35));
    rastroX.marcar(brutoX, e.timeStamp);
    rastroY.marcar(brutoY, e.timeStamp);
    if (reduzido) desenhar();
  });

  function soltar(e: PointerEvent): void {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const { movido } = arrasto;
    arrasto = null;
    if (frasco!.hasPointerCapture(e.pointerId)) frasco!.releasePointerCapture(e.pointerId);
    escala.ir(1);
    if (!movido) {
      animar(laco);
      return;
    }
    suprimirClique = true;
    if (reduzido) {
      // Grande reposicionamento sem deslizar: some, volta para casa, reaparece.
      const saida = frasco!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'ease-out' });
      saida.onfinish = () => {
        x.fixar(0);
        y.fixar(0);
        desenhar();
        frasco!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
      };
      return;
    }
    // Passa a velocidade do dedo para a mola: sem emenda entre arrastar e animar.
    const vX = rastroX.velocidade(e.timeStamp);
    const vY = rastroY.velocidade(e.timeStamp);
    const cfg = Math.hypot(vX, vY) > 150 ? MOLA.momento : MOLA.padrao;
    x.configurar(cfg).ir(0, vX);
    y.configurar(cfg).ir(0, vY);
    animar(laco);
  }

  frasco.addEventListener('pointerup', soltar);
  frasco.addEventListener('pointercancel', soltar);
  frasco.addEventListener('lostpointercapture', (e) => {
    if (arrasto && e.pointerId === arrasto.id) soltar(e);
  });

  // Toque curto, Enter ou Espaço: sacode.
  frasco.addEventListener('click', (e) => {
    if (suprimirClique) {
      suprimirClique = false;
      e.preventDefault();
      return;
    }
    sacudir();
  });

  function sacudir(): void {
    esconderDica();
    if (reduzido) {
      // Equivalente sem deslocamento: as bolhas paradas piscam (só opacidade).
      palco.querySelectorAll<HTMLElement>('.ap-frasco__parada').forEach((b, i) => {
        b.animate([{ opacity: 1 }, { opacity: 0.1 }, { opacity: 1 }], { duration: 520, delay: i * 90, easing: 'ease-in-out' });
      });
      return;
    }
    lado = -lado;
    x.configurar(MOLA.momento).ir(x.alvo, x.velocidade + 560 * lado);
    giro.velocidade += 420 * lado;
    escala.velocidade += 0.9;
    gosma.velocidade += 320 * lado;
    energia += 1.1;
    emitir(7, 300);
    animar(laco);
  }

  /* ---------- Ciclo de vida ---------- */
  if (reduzido) {
    desenhar();
    return;
  }

  new IntersectionObserver(([entrada]) => {
    visivel = Boolean(entrada?.isIntersecting) && !document.hidden;
    if (visivel) animar(laco);
  }).observe(hero);

  document.addEventListener('visibilitychange', () => {
    visivel = !document.hidden;
    if (visivel) animar(laco);
  });

  // Entrada: o frasco cai na bancada. Quique só porque há momento (a queda).
  y.fixar(-90);
  antY = -90;
  y.configurar(MOLA.momento).ir(0, 320);
  animar(laco);
}
