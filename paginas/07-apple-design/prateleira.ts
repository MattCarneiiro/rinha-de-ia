/**
 * Prateleira de projetos: carrossel com a física de uma scroll view do iOS.
 * - Arrasto 1:1 depois de ~10px de histerese; se o gesto começar vertical, a página rola normal.
 * - Rubber-band nas pontas.
 * - Ao soltar, projeta o momento (desaceleração 0.998) e escolhe o encaixe mais perto do ponto
 *   projetado; a mola parte com a velocidade do dedo.
 * - Pegar a prateleira no meio do movimento a segura onde está. Botões e setas redirecionam a
 *   mola sem esperar ela terminar.
 * - Movimento reduzido: sem deslizar sozinho; troca com um cross-fade curto.
 */
import { MOLA, Mola, Rastro, animar, limitar, limitarElastico, menosMovimento, projetar } from './fisica';

const HISTERESE = 10;

export function iniciarPrateleira(raiz: HTMLElement): void {
  const janela = raiz.querySelector<HTMLElement>('[data-janela]');
  const trilho = raiz.querySelector<HTMLElement>('[data-trilho]');
  const tubo = raiz.querySelector<HTMLElement>('[data-tubo]');
  const voltar = raiz.querySelector<HTMLButtonElement>('[data-voltar]');
  const avancar = raiz.querySelector<HTMLButtonElement>('[data-avancar]');
  const aviso = raiz.querySelector<HTMLElement>('[data-aviso]');
  if (!janela || !trilho) return;
  const slides = [...trilho.children] as HTMLElement[];
  const reduzido = menosMovimento();

  const x = new Mola(0, MOLA.padrao, 0.1);
  const inclina = new Mola(0, MOLA.toque, 0.005);
  const rastro = new Rastro();

  let min = 0;
  let pontos: number[] = [0];
  let indice = 0;
  let velTela = 0;
  let antX = 0;
  let arrasto: { id: number; sx: number; sy: number; base: number; ativo: boolean } | null = null;
  let suprimirClique = false;

  function medir(): void {
    const pad = parseFloat(getComputedStyle(trilho!).paddingLeft) || 0;
    min = Math.min(0, janela!.clientWidth - trilho!.scrollWidth);
    const brutos = slides.map((s) => limitar(-(s.offsetLeft - pad), min, 0));
    pontos = brutos.filter((p, i) => i === 0 || Math.abs(p - brutos[i - 1]!) > 2);
    indice = Math.min(indice, pontos.length - 1);
  }

  function maisPerto(valor: number): number {
    let melhor = 0;
    pontos.forEach((p, i) => {
      if (Math.abs(p - valor) < Math.abs(pontos[melhor]! - valor)) melhor = i;
    });
    return melhor;
  }

  function desenhar(): void {
    trilho!.style.transform = `translate3d(${x.valor.toFixed(2)}px, 0, 0) skewX(${inclina.valor.toFixed(3)}deg)`;
    const p = min === 0 ? 1 : limitar(x.valor / min, 0, 1);
    if (tubo) tubo.style.transform = `scaleX(${(0.06 + p * 0.94).toFixed(4)})`;
  }

  function atualizarBotoes(): void {
    voltar?.setAttribute('aria-disabled', String(indice <= 0));
    avancar?.setAttribute('aria-disabled', String(indice >= pontos.length - 1));
  }

  const laco = (dt: number): boolean => {
    const moveu = arrasto?.ativo ? false : x.passo(dt);
    // Velocidade na tela → leve inclinação: o desenho "estica" com a pressa (some quando para).
    const v = (x.valor - antX) / dt;
    antX = x.valor;
    velTela += (v - velTela) * 0.3;
    inclina.ir(reduzido ? 0 : limitar(-velTela * 0.0011, -2.2, 2.2));
    const inclinando = inclina.passo(dt);
    const segue = moveu || inclinando || Boolean(arrasto?.ativo) || Math.abs(velTela) > 1;
    if (!segue) {
      // Parou: zera de vez a inclinação residual.
      inclina.fixar(0);
      velTela = 0;
    }
    desenhar();
    return segue;
  };

  function irPara(i: number, velocidade?: number, momento = false): void {
    const anterior = indice;
    indice = limitar(i, 0, pontos.length - 1);
    const alvo = pontos[indice]!;
    atualizarBotoes();
    if (aviso && anterior !== indice) aviso.textContent = slides[indice]?.dataset['anuncio'] ?? '';
    if (reduzido) {
      const longe = Math.abs(alvo - x.valor) > 40;
      x.fixar(alvo);
      desenhar();
      if (longe) trilho!.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
      return;
    }
    x.configurar(momento ? MOLA.momento : MOLA.padrao).ir(alvo, velocidade);
    animar(laco);
  }

  /* ---------- Arrasto ---------- */
  janela.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    suprimirClique = false;
    arrasto = { id: e.pointerId, sx: e.clientX, sy: e.clientY, base: x.valor, ativo: false };
    // Pegou no meio do voo? Segura onde está (valor de tela, não o alvo).
    if (!x.parada) {
      x.fixar(x.valor);
      arrasto.base = x.valor;
    }
  });

  janela.addEventListener('pointermove', (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const dx = e.clientX - arrasto.sx;
    const dy = e.clientY - arrasto.sy;
    if (!arrasto.ativo) {
      if (Math.hypot(dx, dy) < HISTERESE) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        // Gesto vertical: é da página, a prateleira desiste.
        arrasto = null;
        return;
      }
      arrasto.ativo = true;
      arrasto.sx = e.clientX; // começa 1:1 a partir daqui, sem pulo
      janela.setPointerCapture(e.pointerId);
      raiz.classList.add('is-arrastando');
      rastro.limpar();
      rastro.marcar(arrasto.base, e.timeStamp);
      animar(laco);
      return;
    }
    const bruto = arrasto.base + (e.clientX - arrasto.sx);
    x.fixar(limitarElastico(bruto, min, 0, janela.clientWidth));
    rastro.marcar(bruto, e.timeStamp);
  });

  function soltar(e: PointerEvent): void {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const { ativo } = arrasto;
    arrasto = null;
    if (!ativo) {
      // Toque sem arrasto numa prateleira que estava andando: assenta no encaixe mais perto.
      if (x.alvo !== pontos[indice]) irPara(maisPerto(x.valor));
      return;
    }
    suprimirClique = true;
    raiz.classList.remove('is-arrastando');
    if (janela!.hasPointerCapture(e.pointerId)) janela!.releasePointerCapture(e.pointerId);
    const v = rastro.velocidade(e.timeStamp);
    // Escolhe o destino pelo ponto projetado, não pelo ponto onde soltou.
    let i = maisPerto(x.valor + projetar(v));
    // Um peteleco sempre avança ao menos um, na direção do gesto.
    const aqui = maisPerto(x.valor);
    if (i === aqui && Math.abs(v) > 350) i = aqui + (v < 0 ? 1 : -1);
    irPara(i, v, Math.abs(v) > 300);
  }

  janela.addEventListener('pointerup', soltar);
  janela.addEventListener('pointercancel', soltar);
  // Depois de arrastar, o clique que vem junto não abre o link.
  janela.addEventListener(
    'click',
    (e) => {
      if (!suprimirClique) return;
      suprimirClique = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
  // Link e imagem não viram "arrastar e soltar" nativo.
  trilho.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---------- Trackpad (rolagem horizontal) ---------- */
  let rodaBruto = 0;
  let rodaAtiva = false;
  let rodaFim = 0;
  janela.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!rodaAtiva) {
        rodaAtiva = true;
        rodaBruto = x.valor;
      }
      rodaBruto -= e.deltaX * (e.deltaMode === 1 ? 16 : 1);
      rodaBruto = limitar(rodaBruto, min - 400, 400);
      x.fixar(limitarElastico(rodaBruto, min, 0, janela.clientWidth));
      animar(laco);
      clearTimeout(rodaFim);
      rodaFim = window.setTimeout(() => {
        rodaAtiva = false;
        irPara(maisPerto(x.valor));
      }, 140);
    },
    { passive: false },
  );

  /* ---------- Teclado e foco ---------- */
  voltar?.addEventListener('click', () => {
    if (voltar.getAttribute('aria-disabled') !== 'true') irPara(indice - 1);
  });
  avancar?.addEventListener('click', () => {
    if (avancar.getAttribute('aria-disabled') !== 'true') irPara(indice + 1);
  });

  raiz.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    irPara(indice + (e.key === 'ArrowRight' ? 1 : -1));
  });

  // Tab num link de um card fora da vista: a prateleira traz o card.
  trilho.addEventListener('focusin', (e) => {
    const slide = (e.target as Element).closest<HTMLElement>('[data-slide]');
    if (!slide) return;
    janela.scrollLeft = 0;
    const visivel = slide.offsetLeft + x.valor >= 0 && slide.offsetLeft + slide.offsetWidth + x.valor <= janela.clientWidth;
    if (!visivel) irPara(maisPerto(-(slide.offsetLeft - (parseFloat(getComputedStyle(trilho).paddingLeft) || 0))));
  });

  new ResizeObserver(() => {
    medir();
    x.fixar(pontos[indice] ?? 0);
    antX = x.valor;
    atualizarBotoes();
    desenhar();
  }).observe(janela);

  medir();
  atualizarBotoes();
  desenhar();
}
