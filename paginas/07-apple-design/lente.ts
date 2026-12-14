/**
 * Lente: um destaque que desliza de um item para outro, como o ponteiro do iPadOS.
 * - Ao chegar no grupo, aparece no lugar (materializa: escala + opacidade), sem vir de longe.
 * - Entre itens, as molas são redirecionadas a partir do valor de tela, então trocar de item
 *   no meio do caminho nunca dá pulo.
 * - Segue ponteiro, toque e foco do teclado. No toque, aparece já no "pointerdown".
 * - Um grupo pode ter mais de uma camada (fundo atrás do texto, moldura na frente).
 */
import { MOLA, Mola, animar, menosMovimento } from './fisica';

export function iniciarLente(grupo: HTMLElement, eixo: 'x' | 'y'): void {
  const camadas = [...grupo.querySelectorAll<HTMLElement>('[data-lente]')];
  if (!camadas.length) return;
  const reduzido = menosMovimento();
  /** Px a mais por cima (ex.: cobrir o separador do item anterior). */
  const folga = Number(grupo.dataset['lenteFolga'] ?? 0) || 0;

  const pos = new Mola(0, MOLA.padrao, 0.05);
  const tam = new Mola(0, MOLA.padrao, 0.05);
  const opacidade = new Mola(0, MOLA.toque, 0.002);
  const escala = new Mola(0.96, MOLA.toque, 0.0005);
  let item: HTMLElement | null = null;
  let apertado = false;

  pos.configurar({ response: 0.32, damping: 1 });
  tam.configurar({ response: 0.32, damping: 1 });

  function desenhar(): void {
    const t = eixo === 'y' ? `translate3d(0, ${pos.valor.toFixed(2)}px, 0)` : `translate3d(${pos.valor.toFixed(2)}px, 0, 0)`;
    for (const c of camadas) {
      c.style.transform = `${t} scale(${escala.valor.toFixed(4)})`;
      c.style.opacity = Math.max(0, Math.min(1, opacidade.valor)).toFixed(3);
      if (eixo === 'y') c.style.height = `${tam.valor.toFixed(2)}px`;
      else c.style.width = `${tam.valor.toFixed(2)}px`;
    }
  }

  const laco = (dt: number): boolean => {
    const a = pos.passo(dt);
    const b = tam.passo(dt);
    const c = opacidade.passo(dt);
    const d = escala.passo(dt);
    desenhar();
    return a || b || c || d;
  };

  function medida(el: HTMLElement): [number, number] {
    return eixo === 'y' ? [el.offsetTop - folga, el.offsetHeight + folga] : [el.offsetLeft - folga, el.offsetWidth + folga];
  }

  function mostrar(alvo: HTMLElement): void {
    const [p, t] = medida(alvo);
    const escondida = opacidade.alvo === 0 && opacidade.valor < 0.2;
    item = alvo;
    if (escondida || reduzido) {
      // Aparece onde está o item, sem atravessar a lista.
      pos.fixar(p);
      tam.fixar(t);
      if (!reduzido) escala.fixar(0.96);
    } else {
      pos.ir(p);
      tam.ir(t);
    }
    opacidade.ir(1);
    escala.ir(apertado ? 0.985 : 1);
    if (reduzido) escala.fixar(1);
    animar(laco);
  }

  function esconder(): void {
    item = null;
    apertado = false;
    opacidade.ir(0);
    if (!reduzido) escala.ir(0.96);
    animar(laco);
  }

  const alvoDe = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('[data-lente-item]') : null);

  grupo.addEventListener('pointerover', (e) => {
    const alvo = alvoDe(e.target);
    if (alvo && alvo !== item) mostrar(alvo);
  });
  grupo.addEventListener('pointerleave', () => {
    if (!grupo.contains(document.activeElement)) esconder();
  });
  grupo.addEventListener('pointerdown', (e) => {
    const alvo = alvoDe(e.target);
    if (!alvo) return;
    apertado = true;
    if (alvo !== item) mostrar(alvo);
    // Resposta no aperto: afunda na hora, sem esperar o soltar.
    escala.ir(0.985);
    animar(laco);
  });
  const soltar = () => {
    if (!apertado) return;
    apertado = false;
    if (item) escala.ir(1);
    animar(laco);
  };
  grupo.addEventListener('pointerup', soltar);
  grupo.addEventListener('pointercancel', () => {
    soltar();
    esconder();
  });
  grupo.addEventListener('focusin', (e) => {
    const alvo = alvoDe(e.target);
    if (alvo) mostrar(alvo);
  });
  grupo.addEventListener('focusout', (e) => {
    if (!(e.relatedTarget instanceof Node) || !grupo.contains(e.relatedTarget)) esconder();
  });

  // Se o layout mudar (fonte carregou, janela mudou), a lente acompanha o item atual.
  new ResizeObserver(() => {
    if (!item) return;
    const [p, t] = medida(item);
    pos.fixar(p);
    tam.fixar(t);
    desenhar();
  }).observe(grupo);

  desenhar();
}
