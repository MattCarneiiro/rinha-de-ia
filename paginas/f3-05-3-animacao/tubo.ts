/**
 * A tubulação: um único tubo de vidro que sai do reator, desce pelo trilho da
 * página e termina no erlenmeyer do contato. O traçado é medido no DOM (pontos
 * `[data-no]`), então acompanha qualquer largura de tela.
 *
 * A gosma avança com a rolagem, com um pouco de viscosidade (segue a rolagem com
 * atraso). Quando chega a uma válvula, a estação daquele trecho reage.
 */
interface Ponto {
  x: number;
  y: number;
}

export interface Tubo {
  destruir(): void;
}

interface Opcoes {
  estatico: boolean;
  onAtivar: (estacao: number) => void;
  onProgresso: (fracao: number, marcas: number[]) => void;
}

const RAIO = 30;
/** O tubo já começa com um fio de gosma saindo do reator. */
const GOTEJO = 26;
/** A gosma alcança uma válvula quando ela passa por esta altura da janela. */
const LINHA = 0.64;

const fmt = (n: number) => Math.round(n * 10) / 10;
const dist = (a: Ponto, b: Ponto) => Math.hypot(b.x - a.x, b.y - a.y);

function tracado(entrada: Ponto[]): string {
  const p = entrada.filter((q, i) => i === 0 || dist(q, entrada[i - 1]!) > 0.5);
  if (p.length < 2) return p.length ? `M${fmt(p[0]!.x)} ${fmt(p[0]!.y)}` : '';
  let d = `M${fmt(p[0]!.x)} ${fmt(p[0]!.y)}`;
  for (let i = 1; i < p.length - 1; i++) {
    const a = p[i - 1]!;
    const b = p[i]!;
    const c = p[i + 1]!;
    const l1 = dist(a, b);
    const l2 = dist(b, c);
    const cruz = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (Math.abs(cruz) < 0.01 * l1 * l2) {
      d += ` L${fmt(b.x)} ${fmt(b.y)}`;
      continue;
    }
    const r = Math.min(RAIO, l1 / 2, l2 / 2);
    const p1 = { x: b.x - ((b.x - a.x) / l1) * r, y: b.y - ((b.y - a.y) / l1) * r };
    const p2 = { x: b.x + ((c.x - b.x) / l2) * r, y: b.y + ((c.y - b.y) / l2) * r };
    d += ` L${fmt(p1.x)} ${fmt(p1.y)} Q${fmt(b.x)} ${fmt(b.y)} ${fmt(p2.x)} ${fmt(p2.y)}`;
  }
  const u = p[p.length - 1]!;
  return `${d} L${fmt(u.x)} ${fmt(u.y)}`;
}

export function criarTubo(raiz: HTMLElement, opcoes: Opcoes): Tubo | null {
  const svg = raiz.querySelector<SVGSVGElement>('[data-tubo]');
  const casca = svg?.querySelector<SVGPathElement>('[data-tubo-casca]');
  const vazio = svg?.querySelector<SVGPathElement>('[data-tubo-vazio]');
  const liquido = svg?.querySelector<SVGPathElement>('[data-tubo-liquido]');
  const medida = svg?.querySelector<SVGPathElement>('[data-tubo-medida]');
  const cabeca = svg?.querySelector<SVGCircleElement>('[data-tubo-cabeca]');
  const nos = [0, 1, 2, 3, 4].map((i) => raiz.querySelector<HTMLElement>(`[data-no="${i}"]`));
  const secoes = [1, 4].map((i) => raiz.querySelector<HTMLElement>(`[data-estacao="${i}"]`));
  if (!svg || !casca || !vazio || !liquido || !medida || !cabeca || nos.some((n) => !n) || secoes.some((s) => !s)) return null;

  let total = 0;
  let nosL: number[] = [];
  let nosS: number[] = [];
  let atual = 0;
  let alvo = 0;
  let raf = 0;
  let ultimo = 0;
  let pronto = false;
  const ativos = new Set<number>();
  const esperando = new Map<number, number>();

  const centro = (el: HTMLElement, base: DOMRect): Ponto => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top };
  };

  const medir = () => {
    const base = raiz.getBoundingClientRect();
    if (!base.width) return;
    svg.setAttribute('width', String(Math.round(base.width)));
    svg.setAttribute('height', String(Math.round(base.height)));
    svg.setAttribute('viewBox', `0 0 ${Math.round(base.width)} ${Math.round(base.height)}`);

    const [n0, n1, n2, n3, n4] = nos.map((n) => centro(n!, base)) as [Ponto, Ponto, Ponto, Ponto, Ponto];
    const topoProjetos = secoes[0]!.getBoundingClientRect().top - base.top;
    const topoContato = secoes[1]!.getBoundingClientRect().top - base.top;
    const yA = Math.max(n0.y + RAIO + 8, topoProjetos + 6);
    const yB = Math.max(n3.y + RAIO + 8, topoContato + 6);
    const pts: Ponto[] = [n0, { x: n0.x, y: yA }, { x: n1.x, y: yA }, n1, n2, n3, { x: n3.x, y: yB }, { x: n4.x, y: yB }, n4];
    const indices = [0, 3, 4, 5, 8];

    const d = tracado(pts);
    casca.setAttribute('d', d);
    vazio.setAttribute('d', d);
    liquido.setAttribute('d', d);
    total = liquido.getTotalLength();
    nosL = indices.map((k) => {
      if (k === 0) return 0;
      medida.setAttribute('d', tracado(pts.slice(0, k + 1)));
      return medida.getTotalLength();
    });

    const topoRaiz = base.top + window.scrollY;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    nosS = indices.map((k) => Math.min(maxScroll, Math.max(0, topoRaiz + pts[k]!.y - window.innerHeight * LINHA)));
    for (let i = 1; i < nosS.length; i++) nosS[i] = Math.max(nosS[i]!, nosS[i - 1]!);

    if (opcoes.estatico) atual = total;
    pronto = true;
    alvo = calcularAlvo();
    if (!ultimo && !opcoes.estatico) atual = Math.min(atual, alvo);
    pintar();
    acordar();
  };

  const calcularAlvo = (): number => {
    if (opcoes.estatico) return total;
    const s = window.scrollY;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (s >= maxScroll - 2) return total;
    let k = 0;
    for (let i = 0; i < nosS.length; i++) if (nosS[i]! <= s) k = i;
    const inicio = k === 0 ? Math.min(nosL[0]! + GOTEJO, nosL[1]!) : nosL[k]!;
    if (k >= nosS.length - 1) return nosL[k]!;
    const s0 = nosS[k]!;
    const s1 = nosS[k + 1]!;
    const f = s1 > s0 ? Math.min(1, Math.max(0, (s - s0) / (s1 - s0))) : 1;
    return inicio + (nosL[k + 1]! - inicio) * f;
  };

  const pintar = () => {
    if (!pronto) return;
    liquido.style.strokeDasharray = `${fmt(atual)} ${fmt(total + 10)}`;
    const p = liquido.getPointAtLength(Math.max(0, Math.min(atual, total)));
    cabeca.setAttribute('cx', String(fmt(p.x)));
    cabeca.setAttribute('cy', String(fmt(p.y)));
    const agora = performance.now();
    for (let i = 1; i < nosL.length; i++) {
      if (ativos.has(i)) continue;
      // A estação reage quando a gosma chega; se a rolagem foi rápida demais, reage
      // pouco depois de a rolagem ter passado por ela (nada fica escondido).
      const chegou = atual >= nosL[i]! - 1;
      if (!chegou && alvo >= nosL[i]! && !esperando.has(i)) esperando.set(i, agora);
      if (chegou || (esperando.has(i) && agora - esperando.get(i)! > 450)) {
        esperando.delete(i);
        ativos.add(i);
        opcoes.onAtivar(i);
      }
    }
    opcoes.onProgresso(total ? atual / total : 0, nosL.map((l) => (total ? l / total : 0)));
  };

  const quadro = (agora: number) => {
    raf = 0;
    const dt = Math.min((agora - (ultimo || agora)) / 1000, 1 / 20);
    ultimo = agora;
    alvo = calcularAlvo();
    atual += (alvo - atual) * (1 - Math.exp(-dt * 4.2));
    if (Math.abs(alvo - atual) < 0.4) atual = alvo;
    pintar();
    if (atual !== alvo || esperando.size) acordar();
    else ultimo = 0;
  };

  const acordar = () => {
    if (opcoes.estatico || raf) return;
    raf = requestAnimationFrame(quadro);
  };

  let medirRaf = 0;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(medirRaf);
    medirRaf = requestAnimationFrame(medir);
  });
  ro.observe(raiz);
  window.addEventListener('scroll', acordar, { passive: true });
  medir();
  if (opcoes.estatico) {
    for (let i = 1; i < 5; i++) {
      ativos.add(i);
      opcoes.onAtivar(i);
    }
  }

  return {
    destruir() {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(medirRaf);
      ro.disconnect();
      window.removeEventListener('scroll', acordar);
    },
  };
}
