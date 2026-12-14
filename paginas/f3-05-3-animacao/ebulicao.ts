/**
 * Estação 04 · Ebulição: o erlenmeyer que recebe a gosma no fim da tubulação.
 * Canvas 2D: nível do líquido, superfície com onda e bolhas que sobem e estouram.
 * A chapa aquece mais quando o botão de contato recebe ponteiro ou foco.
 */
export const LARGURA = 240;
export const ALTURA = 300;
/** Mesmo desenho do SVG do vidro, fechado no topo para servir de máscara. */
const FRASCO = 'M102 0 V94 L30 262 Q22 282 46 282 H194 Q218 282 210 262 L138 94 V0 Z';
const FUNDO = 280;
const NIVEL = 150;

interface Bolha {
  x: number;
  y: number;
  r: number;
  v: number;
  fase: number;
}

export interface Ebulicao {
  encher(duracao: number): void;
  calor(alvo: number): void;
  ligar(ligado: boolean): void;
  recolorir(): void;
  destruir(): void;
}

function token(nome: string, reserva: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(nome).trim() || reserva;
}

/** Meia largura do interior do cone na altura y. */
function meiaLargura(y: number): number {
  if (y < 94) return 18;
  const t = Math.min(1, (y - 94) / (262 - 94));
  return 18 + t * (90 - 18);
}

export function criarEbulicao(
  caixa: HTMLElement,
  opcoes: { estatico: boolean; onCalor?: (calor: number) => void },
): Ebulicao | null {
  const canvas = caixa.querySelector<HTMLCanvasElement>('[data-ebulicao-canvas]');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return null;
  const forma = new Path2D(FRASCO);

  let cores = { liquido: '', tinta: '', bolha: '' };
  const recolorir = () => {
    cores = {
      liquido: token('--gosma', '#b6ff3b'),
      tinta: token('--ink', '#edefe6'),
      bolha: token('--surface-raised', '#181c25'),
    };
  };
  recolorir();

  let escala = 1;
  let nivel = opcoes.estatico ? NIVEL : FUNDO + 4;
  let alvoNivel = nivel;
  let velNivel = (FUNDO - NIVEL) / 1.2;
  let calor = opcoes.estatico ? 0.4 : 0;
  let alvoCalor = 0;
  let ligado = true;
  let raf = 0;
  let ultimo = 0;
  let t = 0;
  let visivel = false;
  let avisoEm = 0;
  const bolhas: Bolha[] = opcoes.estatico
    ? [
        { x: 104, y: 250, r: 6, v: 0, fase: 0 },
        { x: 132, y: 224, r: 4, v: 0, fase: 0 },
        { x: 118, y: 196, r: 8, v: 0, fase: 0 },
        { x: 150, y: 258, r: 3, v: 0, fase: 0 },
        { x: 92, y: 182, r: 3.5, v: 0, fase: 0 },
      ]
    : [];
  const respingos: { x: number; y: number; vx: number; vy: number; vida: number }[] = [];

  const desenhar = () => {
    const w = canvas.width;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, canvas.height);
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    ctx.save();
    ctx.clip(forma);

    if (nivel < FUNDO) {
      const amp = 1.2 + calor * 3.2;
      ctx.beginPath();
      ctx.moveTo(0, ALTURA);
      for (let x = 0; x <= LARGURA; x += 6) {
        const y = nivel + Math.sin(x * 0.07 + t * 3.1) * amp + Math.sin(x * 0.17 - t * 4.3) * amp * 0.45;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(LARGURA, ALTURA);
      ctx.closePath();
      ctx.fillStyle = cores.liquido;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = cores.tinta;
      ctx.stroke();
    }

    ctx.lineWidth = 1.8;
    for (const b of bolhas) {
      if (b.y < nivel) continue;
      ctx.beginPath();
      ctx.arc(b.x + Math.sin(b.fase) * 1.6, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = cores.bolha;
      ctx.globalAlpha = 0.55;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = cores.tinta;
      ctx.stroke();
    }
    for (const r of respingos) {
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = cores.liquido;
      ctx.fill();
      ctx.strokeStyle = cores.tinta;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  };

  const passo = (dt: number) => {
    t += dt;
    if (nivel > alvoNivel) nivel = Math.max(alvoNivel, nivel - velNivel * dt);
    const alvo = ligado ? alvoCalor : 0;
    calor += (alvo - calor) * (1 - Math.exp(-dt * 2.2));

    const cheio = nivel < FUNDO - 30;
    if (cheio && Math.random() < calor * 16 * dt) {
      const y = FUNDO - 6 - Math.random() * 10;
      const mw = meiaLargura(y) - 10;
      bolhas.push({ x: 120 + (Math.random() * 2 - 1) * mw, y, r: 1.5 + Math.random() * 2.5, v: 18 + Math.random() * 26, fase: Math.random() * 6 });
    }
    for (let i = bolhas.length - 1; i >= 0; i--) {
      const b = bolhas[i]!;
      b.v += 40 * dt;
      b.y -= b.v * dt;
      b.r = Math.min(9, b.r + dt * (1.4 + calor * 3));
      b.fase += dt * 7;
      const mw = meiaLargura(b.y) - b.r - 3;
      b.x = Math.max(120 - mw, Math.min(120 + mw, b.x));
      if (b.y - b.r < nivel) {
        bolhas.splice(i, 1);
        if (calor > 0.55 && respingos.length < 24) {
          for (let k = 0; k < 2; k++) respingos.push({ x: b.x, y: nivel, vx: (Math.random() - 0.5) * 50, vy: -40 - Math.random() * 50 * calor, vida: 1 });
        }
      }
    }
    for (let i = respingos.length - 1; i >= 0; i--) {
      const r = respingos[i]!;
      r.vy += 220 * dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vida -= dt;
      if (r.y > nivel + 2 || r.vida <= 0) respingos.splice(i, 1);
    }
  };

  const quadro = (agora: number) => {
    raf = 0;
    const dt = Math.min((agora - (ultimo || agora)) / 1000, 1 / 30);
    ultimo = agora;
    passo(dt);
    desenhar();
    if (agora - avisoEm > 200) {
      avisoEm = agora;
      opcoes.onCalor?.(calor);
    }
    const parado = !ligado && calor < 0.01 && bolhas.length === 0 && respingos.length === 0 && nivel <= alvoNivel;
    if (!parado) agendar();
  };

  const agendar = () => {
    if (opcoes.estatico || !visivel || document.hidden || raf) return;
    raf = requestAnimationFrame(quadro);
  };
  const parar = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    ultimo = 0;
  };

  const medir = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    escala = canvas.width / LARGURA;
    desenhar();
  };

  const io = new IntersectionObserver(([e]) => {
    visivel = Boolean(e?.isIntersecting);
    if (visivel) agendar();
    else parar();
  });
  const ro = new ResizeObserver(medir);
  const aoVisibilidade = () => (document.hidden ? parar() : agendar());
  io.observe(canvas);
  ro.observe(canvas);
  document.addEventListener('visibilitychange', aoVisibilidade);
  medir();

  return {
    encher(duracao) {
      alvoNivel = NIVEL;
      velNivel = (FUNDO - NIVEL) / Math.max(duracao, 0.1);
      if (alvoCalor < 0.35) alvoCalor = 0.35;
      // Ninguém está vendo (ou movimento reduzido): o frasco já aparece cheio.
      if (opcoes.estatico || !visivel) {
        nivel = NIVEL;
        desenhar();
      }
      agendar();
    },
    calor(alvo) {
      alvoCalor = alvo;
      agendar();
    },
    ligar(l) {
      ligado = l;
      agendar();
    },
    recolorir() {
      recolorir();
      desenhar();
    },
    destruir() {
      parar();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', aoVisibilidade);
    },
  };
}
