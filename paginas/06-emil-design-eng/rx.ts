/**
 * Interações da versão 06 (método emil-design-eng).
 *
 * Cada instrumento responde às perguntas da skill antes de animar:
 * com que frequência a pessoa vê isso, para que serve o movimento, qual easing e qual duração.
 * Tudo é montado no `astro:page-load` e desmontado no `astro:before-swap` (sem listener vazando).
 */

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

/** Multiplicador de tempo do "modo câmera lenta" (1 = normal, 5 = inspeção). */
let lento = 1;
const ms = (n: number) => n * lento;

const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ponteiroFino = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Mola (integração semi-implícita, com subpassos para estabilidade) ---------- */
class Mola {
  x: number;
  v = 0;
  alvo: number;
  k: number;
  c: number;

  constructor(x: number, rigidez: number, amortecimento: number) {
    this.x = x;
    this.alvo = x;
    this.k = rigidez;
    this.c = amortecimento;
  }

  passo(dt: number): void {
    const n = 4;
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const a = -this.k * (this.x - this.alvo) - this.c * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
  }

  get parada(): boolean {
    return Math.abs(this.v) < 0.02 && Math.abs(this.x - this.alvo) < 0.02;
  }
}

/** Laço de requestAnimationFrame que só roda enquanto `tick` devolver true. */
function laco(tick: (dt: number) => boolean) {
  let id = 0;
  let ultimo = 0;
  const quadro = (agora: number) => {
    const dt = Math.min((agora - ultimo) / 1000, 1 / 30) / lento;
    ultimo = agora;
    id = tick(dt) ? requestAnimationFrame(quadro) : 0;
  };
  return {
    iniciar() {
      if (id) return;
      ultimo = performance.now();
      id = requestAnimationFrame(quadro);
    },
    parar() {
      cancelAnimationFrame(id);
      id = 0;
    },
  };
}

type Limpeza = () => void;

/* ---------- Toasts (princípios do Sonner) ---------- */
type Tom = 'gosma' | 'plasma';
interface PedidoToast {
  titulo: string;
  descricao?: string;
  tom?: Tom;
}
type Toaster = (pedido: PedidoToast) => void;

const ICONE_OK =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>';
const ICONE_ERRO =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 7v6M12 17h.01"/></svg>';
const ICONE_X =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

function criarToaster(raiz: HTMLElement, signal: AbortSignal, limpezas: Limpeza[]): Toaster {
  const lista = raiz.querySelector<HTMLOListElement>('[data-toaster]');
  if (!lista) return () => {};

  interface Item {
    el: HTMLLIElement;
    restante: number;
    inicio: number;
    timer: number;
    saindo: boolean;
  }
  const itens: Item[] = [];
  const pausas = new Set<string>();
  const DURACAO = 4500;
  const VISIVEIS = 3;

  /** Empilhamento: o mais novo na frente, os de trás menores e um pouco acima. */
  const arrumar = () => {
    const vivos = itens.filter((i) => !i.saindo);
    vivos.forEach((item, idx) => {
      const pos = vivos.length - 1 - idx;
      item.el.toggleAttribute('data-frente', pos === 0);
      item.el.style.zIndex = String(10 - pos);
      if (item.el.hasAttribute('data-arrastando')) return;
      item.el.style.transform = `translateY(${-pos * 14}px) scale(${1 - pos * 0.05})`;
      item.el.style.opacity = pos >= VISIVEIS ? '0' : '1';
    });
  };

  const agendar = (item: Item) => {
    clearTimeout(item.timer);
    if (pausas.size || item.saindo) return;
    item.inicio = performance.now();
    item.timer = window.setTimeout(() => remover(item), Math.max(item.restante, 600));
  };

  const pausar = (motivo: string) => {
    if (pausas.has(motivo)) return;
    if (pausas.size === 0) {
      for (const i of itens) {
        clearTimeout(i.timer);
        i.restante -= performance.now() - i.inicio;
      }
    }
    pausas.add(motivo);
  };

  const retomar = (motivo: string) => {
    if (!pausas.delete(motivo) || pausas.size) return;
    itens.forEach(agendar);
  };

  const remover = (item: Item, deslize = 0) => {
    if (item.saindo) return;
    item.saindo = true;
    clearTimeout(item.timer);
    item.el.removeAttribute('data-arrastando');
    item.el.setAttribute('data-saindo', '');
    // Sai na mesma direção em que entrou (consistência espacial), partindo de onde o dedo soltou.
    item.el.style.transform = `translateY(calc(${Math.max(deslize, 0)}px + 100% + 24px))`;
    item.el.style.opacity = '0';
    const fim = () => {
      if (!item.el.isConnected) return;
      item.el.remove();
      const i = itens.indexOf(item);
      if (i >= 0) itens.splice(i, 1);
    };
    item.el.addEventListener('transitionend', (e) => e.propertyName === 'opacity' && fim());
    window.setTimeout(fim, ms(700));
    arrumar();
  };

  /** Arrastar para baixo dispensa. Um peteleco rápido basta (velocidade > 0,11 px/ms). */
  const arrastavel = (item: Item) => {
    const el = item.el;
    let id = -1;
    let y0 = 0;
    let t0 = 0;
    let dy = 0;
    el.addEventListener('pointerdown', (e) => {
      if (id !== -1 || item.saindo || e.button !== 0) return; // proteção multitoque
      if ((e.target as Element).closest('button')) return;
      id = e.pointerId;
      y0 = e.clientY;
      t0 = performance.now();
      dy = 0;
      el.setPointerCapture(id);
      el.setAttribute('data-arrastando', '');
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const bruto = e.clientY - y0;
      // Para cima não há para onde ir: atrito crescente em vez de parede.
      dy = bruto >= 0 ? bruto : -12 * (1 - 1 / (1 + -bruto / 40));
      el.style.transform = `translateY(${dy}px)`;
    });
    const soltar = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      const velocidade = Math.abs(dy) / Math.max(performance.now() - t0, 1);
      el.removeAttribute('data-arrastando');
      if (dy > 48 || (dy > 6 && velocidade > 0.11)) remover(item, dy);
      else arrumar();
    };
    el.addEventListener('pointerup', soltar);
    el.addEventListener('pointercancel', soltar);
  };

  lista.addEventListener('pointerenter', () => pausar('hover'), { signal });
  lista.addEventListener('pointerleave', () => retomar('hover'), { signal });
  // Aba escondida: o tempo do toast para de correr (ninguém está vendo).
  document.addEventListener(
    'visibilitychange',
    () => (document.hidden ? pausar('aba') : retomar('aba')),
    { signal },
  );
  limpezas.push(() => {
    for (const i of itens) {
      clearTimeout(i.timer);
      i.el.remove();
    }
    itens.length = 0;
  });

  return ({ titulo, descricao, tom = 'gosma' }) => {
    const el = document.createElement('li');
    el.className = 'toast';
    el.dataset['tom'] = tom;
    el.innerHTML = `<span class="toast__icone" aria-hidden="true">${tom === 'gosma' ? ICONE_OK : ICONE_ERRO}</span><div class="toast__texto"><p class="toast__titulo"></p><p class="toast__desc"></p></div><button type="button" class="toast__fechar" aria-label="Fechar aviso">${ICONE_X}</button>`;
    el.querySelector('.toast__titulo')!.textContent = titulo;
    const desc = el.querySelector<HTMLElement>('.toast__desc')!;
    if (descricao) desc.textContent = descricao;
    else desc.remove();

    el.style.transform = 'translateY(calc(100% + 24px))';
    el.style.opacity = '0';
    lista.append(el);
    void el.offsetHeight; // fixa o estado inicial antes de transicionar

    const item: Item = { el, restante: DURACAO, inicio: performance.now(), timer: 0, saindo: false };
    itens.push(item);
    el.querySelector('.toast__fechar')!.addEventListener('click', () => remover(item));
    arrastavel(item);

    const vivos = itens.filter((i) => !i.saindo);
    if (vivos.length > VISIVEIS + 1) remover(vivos[0]!);
    arrumar();
    agendar(item);
  };
}

/* ---------- Câmera lenta + notas de bancada ---------- */
function montarInspecao(raiz: HTMLElement, signal: AbortSignal) {
  const chaves = [...raiz.querySelectorAll<HTMLInputElement>('[data-inspect-toggle]')];
  const desligar = raiz.querySelector<HTMLButtonElement>('[data-inspect-off]');
  const definir = (ligado: boolean) => {
    lento = ligado ? 5 : 1;
    raiz.toggleAttribute('data-inspect', ligado);
    chaves.forEach((c) => (c.checked = ligado));
  };
  chaves.forEach((c) => c.addEventListener('change', () => definir(c.checked), { signal }));
  desligar?.addEventListener(
    'click',
    () => {
      definir(false);
      chaves[0]?.focus({ preventScroll: true });
    },
    { signal },
  );
}

/* ---------- Bancada: frasco, chama e o botão "segure para destilar" ---------- */
const SVG_NS = 'http://www.w3.org/2000/svg';
const pad3 = (n: number) => String(n).padStart(3, '0');

function montarBancada(raiz: HTMLElement, signal: AbortSignal, limpezas: Limpeza[], toast: Toaster) {
  const bancada = raiz.querySelector<HTMLElement>('[data-bench]');
  const botao = bancada?.querySelector<HTMLButtonElement>('[data-hold]');
  const cheio = bancada?.querySelector<HTMLElement>('[data-hold-fill]');
  const corpo = bancada?.querySelector<SVGGElement>('[data-flask-body]');
  const nivelG = bancada?.querySelector<SVGGElement>('[data-liquid-level]');
  const estouro = bancada?.querySelector<SVGGElement>('[data-burst]');
  if (!bancada || !botao || !cheio || !corpo || !nivelG || !estouro) return;
  const lerNivel = bancada.querySelector<HTMLElement>('[data-read-level]');
  const lerTemp = bancada.querySelector<HTMLElement>('[data-read-temp]');
  const lerExp = bancada.querySelector<HTMLElement>('[data-read-exp]');

  type Estado = 'idle' | 'holding' | 'done';
  let estado: Estado = 'idle';
  let experimento = 1;
  let progresso = 0;
  let timerReset = 0;
  let timerSeguro = 0;
  let timerBolhas = 0;
  let timerDreno = 0;

  /* Leituras do painel (simulam o mesmo tempo do CSS: sobe linear, desce rápido). */
  const escrever = () => {
    const nivel = String(Math.round(34 + progresso * 66));
    const temp = String(Math.round(21 + progresso * 79));
    if (lerNivel && lerNivel.textContent !== nivel) lerNivel.textContent = nivel;
    if (lerTemp && lerTemp.textContent !== temp) lerTemp.textContent = temp;
  };
  const leituras = laco((dt) => {
    const alvo = estado === 'idle' ? 0 : 1;
    const vel = estado === 'holding' ? 1 / 1.6 : estado === 'done' ? 99 : bancada.hasAttribute('data-drain') ? 1 / 0.7 : 1 / 0.3;
    progresso = alvo > progresso ? Math.min(alvo, progresso + vel * dt) : Math.max(alvo, progresso - vel * dt);
    escrever();
    return progresso !== alvo;
  });

  const definir = (e: Estado) => {
    estado = e;
    bancada.dataset['state'] = e;
    leituras.iniciar();
  };

  /* Inclinação com mola: o frasco "olha" para o cursor; o líquido gira ao contrário e fica no nível. */
  const inclinacao = new Mola(0, 120, 14);
  const liquido = new Mola(0, 60, 4.5); // atrasa em relação ao vidro: é isso que faz a gosma balançar
  const fisica = laco((dt) => {
    inclinacao.passo(dt);
    liquido.alvo = inclinacao.x;
    liquido.passo(dt);
    corpo.setAttribute('transform', `rotate(${inclinacao.x.toFixed(2)} 120 284)`);
    nivelG.setAttribute('transform', `rotate(${(-liquido.x).toFixed(2)} 120 230)`);
    return !(inclinacao.parada && liquido.parada);
  });
  const chacoalhar = (vidro: number, gosma: number) => {
    if (reduzido()) return;
    inclinacao.v += vidro;
    liquido.v += gosma;
    fisica.iniciar();
  };

  /* Bolhas extras (WAAPI: controle por JS, desempenho de CSS). */
  const bolha = (explosao: boolean, angulo = 0) => {
    const c = document.createElementNS(SVG_NS, 'circle');
    const r = explosao ? 4 + Math.random() * 7 : 3 + Math.random() * 5;
    c.setAttribute('cx', (110 + Math.random() * 20).toFixed(1));
    c.setAttribute('cy', '34');
    c.setAttribute('r', r.toFixed(1));
    c.setAttribute('class', 'bolha-extra');
    estouro.append(c);
    const dx = explosao ? Math.sin(angulo) * (36 + Math.random() * 46) : (Math.random() - 0.5) * 18;
    const dy = explosao ? -Math.cos(angulo) * (46 + Math.random() * 30) - 8 : -(56 + Math.random() * 34);
    const anim = c.animate(
      [
        { transform: 'translate(0px, 0px) scale(0.5)', opacity: 1 },
        { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1)`, opacity: 0 },
      ],
      { duration: ms(explosao ? 650 + Math.random() * 400 : 900 + Math.random() * 500), easing: EASE_OUT, fill: 'forwards' },
    );
    anim.onfinish = () => c.remove();
    anim.oncancel = () => c.remove();
  };

  const concluir = () => {
    if (estado !== 'holding') return;
    clearInterval(timerBolhas);
    clearTimeout(timerSeguro);
    definir('done');
    progresso = 1;
    escrever();
    if (!reduzido()) {
      for (let i = 0; i < 14; i++) bolha(true, (i / 13 - 0.5) * 2.3 + (Math.random() - 0.5) * 0.2);
    }
    chacoalhar(-14, 140);
    toast({
      titulo: `Experimento nº ${pad3(experimento)} concluído`,
      descricao: 'Frasco cheio a 100 °C. Agora é escrever o artigo.',
    });
    experimento++;
    timerReset = window.setTimeout(() => {
      // Esvaziar é movimento na tela: ease-in-out e mais devagar que o "soltar".
      bancada.setAttribute('data-drain', '');
      definir('idle');
      if (lerExp) lerExp.textContent = pad3(experimento);
      timerDreno = window.setTimeout(() => bancada.removeAttribute('data-drain'), ms(800));
    }, ms(2400));
  };

  const comecar = () => {
    if (estado !== 'idle') return;
    clearTimeout(timerDreno);
    bancada.removeAttribute('data-drain');
    definir('holding');
    chacoalhar(18, 0);
    if (!reduzido()) timerBolhas = window.setInterval(() => bolha(false), ms(150));
    // Rede de segurança caso o transitionend não chegue (aba em segundo plano etc.).
    timerSeguro = window.setTimeout(concluir, ms(1600) + 300);
  };

  const soltar = () => {
    if (estado !== 'holding') return;
    clearInterval(timerBolhas);
    clearTimeout(timerSeguro);
    definir('idle');
  };

  cheio.addEventListener(
    'transitionend',
    (e) => {
      if (e.propertyName === 'clip-path' && estado === 'holding') concluir();
    },
    { signal },
  );

  botao.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0) return;
      comecar();
    },
    { signal },
  );
  for (const tipo of ['pointerup', 'pointerleave', 'pointercancel', 'blur'] as const) {
    botao.addEventListener(tipo, soltar, { signal });
  }
  botao.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      if (!e.repeat) comecar();
    },
    { signal },
  );
  botao.addEventListener(
    'keyup',
    (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      soltar();
    },
    { signal },
  );
  // Toque longo não abre menu de contexto nem seleciona texto.
  botao.addEventListener('contextmenu', (e) => e.preventDefault(), { signal });

  // Fora da tela, as bolhas contínuas param (ninguém vê, ninguém paga).
  const io = new IntersectionObserver(([entrada]) => {
    bancada.toggleAttribute('data-offscreen', !(entrada?.isIntersecting ?? true));
  });
  io.observe(bancada);

  if (ponteiroFino() && !reduzido()) {
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse' || bancada.hasAttribute('data-offscreen')) return;
        const r = bancada.getBoundingClientRect();
        const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
        inclinacao.alvo = nx * 6;
        fisica.iniciar();
      },
      { signal, passive: true },
    );
  }

  limpezas.push(() => {
    io.disconnect();
    fisica.parar();
    leituras.parar();
    clearInterval(timerBolhas);
    clearTimeout(timerSeguro);
    clearTimeout(timerReset);
    clearTimeout(timerDreno);
  });
}

/* ---------- Filtro de projetos: aba ativa recortada com clip-path ---------- */
function montarFiltros(raiz: HTMLElement, signal: AbortSignal, limpezas: Limpeza[]) {
  const grupo = raiz.querySelector<HTMLElement>('[data-filter-group]');
  const trilho = grupo?.querySelector<HTMLElement>('[data-filter-track]');
  const copia = grupo?.querySelector<HTMLElement>('[data-filter-overlay]');
  const botoes = grupo ? [...grupo.querySelectorAll<HTMLButtonElement>('[data-filter]')] : [];
  if (!grupo || !trilho || !copia || !botoes.length) return;
  const cards = [...raiz.querySelectorAll<HTMLElement>('[data-card]')];
  const aviso = raiz.querySelector<HTMLElement>('[data-filter-status]');
  let ativo = botoes.find((b) => b.getAttribute('aria-pressed') === 'true') ?? botoes[0]!;
  let animacoes: Animation[] = [];

  const recortar = (animar: boolean) => {
    const esq = ativo.offsetLeft;
    const topo = ativo.offsetTop;
    const dir = copia.clientWidth - esq - ativo.offsetWidth;
    const baixo = copia.clientHeight - topo - ativo.offsetHeight;
    copia.style.transition = animar ? '' : 'none';
    copia.style.clipPath = `inset(${topo}px ${dir}px ${baixo}px ${esq}px round 7px)`;
    if (!animar) {
      void copia.offsetWidth;
      copia.style.transition = '';
    }
  };

  const ATRASOS = [0, 45, 80, 110, 135, 155];
  const aplicar = (filtro: string, animar: boolean) => {
    animacoes.forEach((a) => a.cancel());
    animacoes = [];
    let n = 0;
    for (const card of cards) {
      const mostra = filtro === 'todos' || card.dataset['status'] === filtro;
      card.hidden = !mostra;
      if (!mostra) continue;
      if (animar) {
        animacoes.push(
          card.animate(
            [
              { opacity: 0, transform: 'translateY(8px) scale(0.98)', filter: 'blur(4px)' },
              { opacity: 1, transform: 'none', filter: 'blur(0px)' },
            ],
            { duration: ms(340), delay: ms(ATRASOS[n] ?? 170), easing: EASE_OUT, fill: 'backwards' },
          ),
        );
      }
      n++;
    }
    if (aviso) aviso.textContent = `${n} ${n === 1 ? 'projeto' : 'projetos'}`;
  };

  botoes.forEach((b) =>
    b.addEventListener(
      'click',
      (e) => {
        if (b === ativo) return;
        // Ação pelo teclado não anima: quem navega por teclado repete muito e quer resposta seca.
        const animar = e.detail !== 0 && !reduzido();
        ativo.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-pressed', 'true');
        ativo = b;
        recortar(animar);
        aplicar(b.dataset['filter'] ?? 'todos', animar);
      },
      { signal },
    ),
  );

  recortar(false);
  grupo.setAttribute('data-ready', '');
  const ro = new ResizeObserver(() => recortar(false));
  ro.observe(trilho);
  limpezas.push(() => {
    ro.disconnect();
    animacoes.forEach((a) => a.cancel());
  });
}

/* ---------- Artigos: um só destaque que desliza entre as linhas ---------- */
function montarDestaque(raiz: HTMLElement, signal: AbortSignal, limpezas: Limpeza[]) {
  const lista = raiz.querySelector<HTMLElement>('[data-hl-list]');
  const destaque = lista?.querySelector<HTMLElement>('[data-hl]');
  if (!lista || !destaque) return;
  const linhas = [...lista.querySelectorAll<HTMLElement>('[data-hl-row]')];
  let atual: HTMLElement | null = null;

  const mover = (linha: HTMLElement, modo: 'mouse' | 'teclado') => {
    const topo = linha.offsetTop;
    const baixo = lista.clientHeight - topo - linha.offsetHeight;
    // Primeira vez: aparece no lugar (só opacidade). Depois: desliza. Pelo teclado: na hora.
    destaque.dataset['modo'] = modo === 'teclado' ? 'instantaneo' : atual ? 'desliza' : 'aparece';
    destaque.style.clipPath = `inset(${topo}px 0px ${baixo}px 0px round 14px)`;
    destaque.setAttribute('data-visivel', '');
    atual = linha;
  };
  const esconder = () => {
    atual = null;
    destaque.removeAttribute('data-visivel');
  };

  for (const linha of linhas) {
    linha.addEventListener(
      'pointerenter',
      (e) => {
        if (e.pointerType === 'mouse') mover(linha, 'mouse');
      },
      { signal },
    );
  }
  lista.addEventListener('pointerleave', esconder, { signal });
  lista.addEventListener(
    'focusin',
    (e) => {
      const alvo = e.target as HTMLElement;
      const linha = alvo.closest<HTMLElement>('[data-hl-row]');
      if (linha && alvo.matches(':focus-visible')) mover(linha, 'teclado');
    },
    { signal },
  );
  lista.addEventListener(
    'focusout',
    (e) => {
      if (!lista.contains(e.relatedTarget as Node | null)) esconder();
    },
    { signal },
  );
  const ro = new ResizeObserver(() => atual && mover(atual, 'teclado'));
  ro.observe(lista);
  limpezas.push(() => ro.disconnect());
}

/* ---------- Crachá pendurado: arrastar com mola ---------- */
function montarCracha(raiz: HTMLElement, signal: AbortSignal, limpezas: Limpeza[]) {
  const rig = raiz.querySelector<HTMLElement>('[data-badge]');
  const suporte = raiz.querySelector<HTMLElement>('[data-badge-mount]');
  if (!rig || !suporte || reduzido()) return;

  const mola = new Mola(0, 160, 8.5); // pouco amortecida de propósito: é um brinquedo
  const aplicar = () => {
    rig.style.transform = `rotate(${mola.x.toFixed(2)}deg)`; // transform direto, não variável CSS
  };
  const fisica = laco((dt) => {
    mola.passo(dt);
    aplicar();
    return !mola.parada;
  });

  const LIMITE = 28;
  // Depois do limite, cada grau de arraste rende menos: atrito em vez de parede.
  const elastico = (a: number) => {
    const m = Math.abs(a);
    if (m <= LIMITE) return a;
    return Math.sign(a) * (LIMITE + 34 * (1 - 1 / (1 + (m - LIMITE) / 34)));
  };
  const anguloDo = (e: PointerEvent) => {
    const r = suporte.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = Math.max(e.clientY - r.top, 24);
    return (-Math.atan2(dx, dy) * 180) / Math.PI;
  };

  let id = -1;
  let deslocamento = 0;
  let amostras: { a: number; t: number }[] = [];

  rig.addEventListener(
    'pointerdown',
    (e) => {
      if (id !== -1 || e.button !== 0) return; // ignora o segundo dedo
      id = e.pointerId;
      rig.setPointerCapture(id);
      fisica.parar();
      deslocamento = mola.x - anguloDo(e);
      mola.v = 0;
      amostras = [{ a: mola.x, t: e.timeStamp }];
      rig.setAttribute('data-arrastando', '');
    },
    { signal },
  );
  rig.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerId !== id) return;
      mola.x = elastico(anguloDo(e) + deslocamento);
      aplicar();
      amostras.push({ a: mola.x, t: e.timeStamp });
      while (amostras.length > 2 && e.timeStamp - amostras[0]!.t > 90) amostras.shift();
    },
    { signal },
  );
  const soltar = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = -1;
    rig.removeAttribute('data-arrastando');
    const a = amostras[0];
    const b = amostras[amostras.length - 1];
    const dt = a && b ? (b.t - a.t) / 1000 : 0;
    // A mola herda a velocidade do gesto: soltar no meio do balanço continua o balanço.
    mola.v = a && b && dt > 0.008 ? Math.max(-900, Math.min(900, (b.a - a.a) / dt)) : 0;
    mola.alvo = 0;
    fisica.iniciar();
  };
  rig.addEventListener('pointerup', soltar, { signal });
  rig.addEventListener('pointercancel', soltar, { signal });

  // Quando aparece pela primeira vez, o crachá dá um balanço curto (raro: pode ter graça).
  const io = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada?.isIntersecting) return;
      io.disconnect();
      if (id === -1) {
        mola.v = 70;
        fisica.iniciar();
      }
    },
    { rootMargin: '0px 0px -25% 0px' },
  );
  io.observe(suporte);
  limpezas.push(() => {
    io.disconnect();
    fisica.parar();
  });
}

/* ---------- Copiar e-mail: troca de estado com blur + toast ---------- */
function montarCopiar(raiz: HTMLElement, signal: AbortSignal, limpezas: Limpeza[], toast: Toaster) {
  const botao = raiz.querySelector<HTMLButtonElement>('[data-copy]');
  if (!botao) return;
  let timer = 0;
  botao.addEventListener(
    'click',
    async () => {
      const email = botao.dataset['copy'] ?? '';
      try {
        await navigator.clipboard.writeText(email);
        botao.setAttribute('data-copied', '');
        clearTimeout(timer);
        timer = window.setTimeout(() => botao.removeAttribute('data-copied'), ms(2000));
        toast({ titulo: 'E-mail copiado', descricao: email });
      } catch {
        toast({ titulo: 'Não deu para copiar', descricao: 'Selecione o endereço e copie à mão.', tom: 'plasma' });
      }
    },
    { signal },
  );
  limpezas.push(() => clearTimeout(timer));
}

/* ---------- Tooltips: o primeiro espera, os vizinhos abrem na hora ---------- */
function montarDicas(raiz: HTMLElement, signal: AbortSignal, limpezas: Limpeza[]) {
  const grupo = raiz.querySelector<HTMLElement>('[data-tips]');
  if (!grupo) return;
  const itens = [...grupo.querySelectorAll<HTMLElement>('[data-tip-item]')];
  let aberto: HTMLElement | null = null;
  let timer = 0;
  let mornoAte = 0;

  const abrir = (el: HTMLElement, instantaneo: boolean) => {
    if (aberto && aberto !== el) aberto.removeAttribute('data-tip-open');
    grupo.toggleAttribute('data-instant', instantaneo);
    el.setAttribute('data-tip-open', '');
    aberto = el;
  };
  const fechar = () => {
    clearTimeout(timer);
    if (!aberto) return;
    aberto.removeAttribute('data-tip-open');
    aberto = null;
    mornoAte = performance.now() + 400;
  };

  for (const el of itens) {
    el.addEventListener(
      'pointerenter',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(timer);
        const morno = aberto !== null || performance.now() < mornoAte;
        if (morno) abrir(el, true);
        else timer = window.setTimeout(() => abrir(el, false), ms(400));
      },
      { signal },
    );
    el.addEventListener('pointerleave', fechar, { signal });
  }
  document.addEventListener('keydown', (e) => e.key === 'Escape' && fechar(), { signal });
  limpezas.push(() => clearTimeout(timer));
}

/* ---------- Entradas no scroll: uma por contêiner, sem esconder o que já está na tela ---------- */
function montarEntradas(raiz: HTMLElement, signal: AbortSignal, limpezas: Limpeza[]) {
  if (reduzido()) return;
  const els = [...raiz.querySelectorAll<HTMLElement>('[data-rx-reveal]')];
  // O que já está na tela (ou acima dela) aparece sem animação: nunca esconder o que a pessoa já viu.
  const jaVistos = () => {
    for (const el of els) {
      if (el.hasAttribute('data-revealed')) continue;
      if (el.getBoundingClientRect().top < innerHeight - 40) {
        el.setAttribute('data-revealed', '');
        io.unobserve(el);
      }
    }
  };
  const io = new IntersectionObserver(
    (entradas) => {
      if (entradas.some((e) => e.isIntersecting)) jaVistos();
    },
    { rootMargin: '0px 0px -64px 0px' },
  );
  jaVistos();
  raiz.setAttribute('data-rx-ready', '');
  els.filter((el) => !el.hasAttribute('data-revealed')).forEach((el) => io.observe(el));
  // Pulo de rolagem (âncora, Home/End): quem ficou para trás aparece também.
  window.addEventListener('scroll', jaVistos, { passive: true, signal });
  limpezas.push(() => io.disconnect());
}

export function montar(raiz: HTMLElement): () => void {
  const controle = new AbortController();
  const { signal } = controle;
  const limpezas: Limpeza[] = [];
  lento = 1;

  const toast = criarToaster(raiz, signal, limpezas);
  montarInspecao(raiz, signal);
  montarBancada(raiz, signal, limpezas, toast);
  montarFiltros(raiz, signal, limpezas);
  montarDestaque(raiz, signal, limpezas);
  montarCracha(raiz, signal, limpezas);
  montarCopiar(raiz, signal, limpezas, toast);
  montarDicas(raiz, signal, limpezas);
  montarEntradas(raiz, signal, limpezas);

  return () => {
    controle.abort();
    limpezas.forEach((fn) => fn());
    lento = 1;
  };
}
