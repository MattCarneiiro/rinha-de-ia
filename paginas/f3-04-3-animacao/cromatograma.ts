/**
 * Cromatograma dos artigos: uma pena traça a linha de base e, a cada pico,
 * revela o artigo que está embaixo dele. A altura do pico vem do tempo de leitura.
 * No desktop o gráfico corre na horizontal, acima das colunas; no celular, na vertical, à esquerda.
 */

const NS = 'http://www.w3.org/2000/svg';

interface Pico {
  el: HTMLElement;
  comp: number;
  area: SVGPathElement;
  visto: boolean;
}

function el<K extends keyof SVGElementTagNameMap>(nome: K, classe: string): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, nome);
  e.setAttribute('class', classe);
  return e;
}

/** Ruído suave e determinístico (o traço não muda a cada redimensionamento). */
function ruido(semente: number) {
  let s = semente;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647 - 0.5;
  };
}

export function iniciarCromatograma(raiz: HTMLElement, animar: boolean) {
  const svg = raiz.querySelector<SVGSVGElement>('.croma-svg');
  const itens = [...raiz.querySelectorAll<HTMLElement>('[data-pico]')];
  if (!svg || !itens.length) return;

  const traco = el('path', 'croma-traco');
  const pena = el('circle', 'croma-pena');
  pena.setAttribute('r', '4.5');
  const gAreas = el('g', 'croma-areas');
  const gGuias = el('g', 'croma-guias');
  svg.append(gAreas, gGuias, traco, pena);

  let pts: Float32Array = new Float32Array(0);
  let acum: Float32Array = new Float32Array(0);
  let total = 0;
  let picos: Pico[] = [];
  let estado: 'espera' | 'tracando' | 'pronto' = animar ? 'espera' : 'pronto';
  let inicio = 0;
  const DUR = 2.1;

  if (animar) raiz.classList.add('armado');

  function construir() {
    const caixa = raiz.getBoundingClientRect();
    const W = caixa.width;
    const H = caixa.height;
    svg!.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const rects = itens.map((i) => i.getBoundingClientRect());
    const horizontal = rects.every((r) => Math.abs(r.top - rects[0]!.top) < 4);

    // Picos: posição ao longo do eixo de tempo, altura e largura.
    const principais = itens.map((item, i) => {
      const r = rects[i]!;
      const alt = Number(item.dataset.altura ?? '0.5');
      return {
        pos: horizontal ? r.left - caixa.left + 1 : r.top - caixa.top + 16,
        alt: horizontal ? 96 + alt * 64 : 24 + alt * 20,
        sig: horizontal ? 8 + alt * 6 : 4 + alt * 2,
      };
    });
    const comprimentoEixo = horizontal ? W : H;
    const extras = [
      { pos: comprimentoEixo * 0.03, alt: horizontal ? 48 : 18, sig: horizontal ? 3.5 : 2.5 }, // frente do solvente
      { pos: comprimentoEixo * 0.53, alt: horizontal ? 14 : 6, sig: 6 },
      { pos: comprimentoEixo * 0.86, alt: horizontal ? 22 : 8, sig: 7 },
    ].filter((e) => principais.every((p) => Math.abs(p.pos - e.pos) > 50));
    const todos = [...principais, ...extras];

    const base = horizontal ? rects[0]!.top - caixa.top - 30 : 46;
    const rnd = ruido(9301);
    const passo = 2;
    const n = Math.ceil(comprimentoEixo / passo) + 1;
    pts = new Float32Array(n * 2);
    acum = new Float32Array(n);
    let deriva = 0;
    let d = '';
    total = 0;
    for (let i = 0; i < n; i++) {
      const s = Math.min(i * passo, comprimentoEixo);
      deriva = deriva * 0.92 + rnd() * 0.5;
      let h = deriva + Math.sin(s * 0.004) * 1.2;
      for (const p of todos) {
        const dx = s - p.pos;
        const sig = dx > 0 ? p.sig * 1.45 : p.sig; // cauda à direita, como nos picos reais
        h += p.alt * Math.exp(-(dx * dx) / (2 * sig * sig));
      }
      const x = horizontal ? s : base - h;
      const y = horizontal ? base - h : s;
      pts[i * 2] = x;
      pts[i * 2 + 1] = y;
      if (i > 0) total += Math.hypot(x - pts[i * 2 - 2]!, y - pts[i * 2 - 1]!);
      acum[i] = total;
      d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    traco.setAttribute('d', d);
    traco.style.strokeDasharray = `${total} ${total}`;

    gAreas.replaceChildren();
    gGuias.replaceChildren();
    picos = principais.map((p, i) => {
      const ini = Math.max(0, Math.floor((p.pos - p.sig * 3.2) / passo));
      const fim = Math.min(n - 1, Math.ceil((p.pos + p.sig * 4.6) / passo));
      let ad = '';
      for (let k = ini; k <= fim; k++) ad += `${k === ini ? 'M' : 'L'}${pts[k * 2]!.toFixed(1)} ${pts[k * 2 + 1]!.toFixed(1)}`;
      ad += horizontal
        ? `L${pts[fim * 2]!.toFixed(1)} ${base}L${pts[ini * 2]!.toFixed(1)} ${base}Z`
        : `L${base} ${pts[fim * 2 + 1]!.toFixed(1)}L${base} ${pts[ini * 2 + 1]!.toFixed(1)}Z`;
      const area = el('path', 'croma-area');
      area.setAttribute('d', ad);
      gAreas.append(area);
      const topo = Math.round(p.pos / passo);
      const guia = el('path', 'croma-guia');
      guia.setAttribute(
        'd',
        horizontal
          ? `M${p.pos} ${pts[topo * 2 + 1]!.toFixed(1)}V${base + 30}`
          : `M${pts[topo * 2]!.toFixed(1)} ${p.pos}H${base}`,
      );
      gGuias.append(guia);
      const anterior = picos[i];
      if (anterior?.visto || estado === 'pronto') area.classList.add('vis');
      return { el: itens[i]!, comp: acum[Math.min(topo, n - 1)]!, area, visto: anterior?.visto ?? estado === 'pronto' };
    });

    if (estado === 'pronto') desenharAte(total);
    else if (estado === 'espera') desenharAte(0);
  }

  function pontoEm(L: number): [number, number] {
    let a = 0;
    let b = acum.length - 1;
    while (a < b) {
      const m = (a + b) >> 1;
      if (acum[m]! < L) a = m + 1;
      else b = m;
    }
    return [pts[a * 2]!, pts[a * 2 + 1]!];
  }

  function desenharAte(L: number) {
    traco.style.strokeDashoffset = String(Math.max(0, total - L));
    const [x, y] = pontoEm(L);
    pena.setAttribute('cx', x.toFixed(1));
    pena.setAttribute('cy', y.toFixed(1));
    pena.classList.toggle('vis', estado === 'tracando');
    for (const p of picos) {
      if (!p.visto && p.comp <= L) {
        p.visto = true;
        p.el.classList.add('on');
        p.area.classList.add('vis');
      }
    }
  }

  const quadro = (ms: number) => {
    const t = Math.min(1, (ms / 1000 - inicio) / DUR);
    const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    desenharAte(e * total);
    if (t < 1) requestAnimationFrame(quadro);
    else {
      estado = 'pronto';
      desenharAte(total);
    }
  };

  construir();
  if (!animar) for (const p of picos) p.el.classList.add('on');

  new ResizeObserver(() => construir()).observe(raiz);
  document.fonts?.ready.then(() => construir());

  if (animar) {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting || estado !== 'espera') return;
        io.disconnect();
        estado = 'tracando';
        inicio = performance.now() / 1000;
        requestAnimationFrame(quadro);
      },
      { threshold: 0.12 },
    );
    io.observe(raiz);
  }

  // Destaque do pico ao passar o mouse ou focar o artigo.
  itens.forEach((item, i) => {
    const liga = (on: boolean) => () => picos[i]?.area.classList.toggle('hl', on);
    item.addEventListener('pointerenter', liga(true));
    item.addEventListener('pointerleave', liga(false));
    item.addEventListener('focusin', liga(true));
    item.addEventListener('focusout', liga(false));
  });
}
