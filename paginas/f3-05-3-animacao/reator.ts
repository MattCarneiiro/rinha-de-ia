/**
 * Reator R-01: lâmpada de lava de gosma dentro de um balão de fundo redondo.
 *
 * - Metaballs desenhados num fragment shader WebGL feito à mão (contorno de tinta,
 *   sombreamento em dois tons e brilho), com recorte do vidro calculado no shader.
 * - Física simples de lâmpada de lava: a poça no fundo aquece as gotas, que sobem,
 *   esfriam no alto (ficam rosa) e afundam de novo.
 * - O ponteiro mexe o líquido; clicar no vidro ou no botão pinga uma gota nova.
 * - Sem WebGL: cai para Canvas 2D (círculos com contorno). Com movimento reduzido:
 *   um quadro parado.
 */

/** Unidades do viewBox do balão (o SVG do vidro usa o mesmo sistema). */
export const LARGURA = 240;
export const ALTURA = 320;
const BULBO = { x: 120, y: 170, r: 107 };
const GARGALO = { x0: 103, x1: 137, yMax: 66 };
const SAIDA = { x0: 115, x1: 125, y0: 268, y1: 318 };
const MAX = 16;
const POCAS = [
  { x: 84, y: 300, r: 50 },
  { x: 156, y: 300, r: 50 },
  { x: 120, y: 306, r: 58 },
];
const MAX_GOTAS = MAX - POCAS.length;

interface Gota {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  calor: number;
}

export interface Reator {
  adicionar(x?: number, y?: number): void;
  pausar(pausado: boolean): void;
  recolorir(): void;
  destruir(): void;
}

interface Opcoes {
  estatico: boolean;
  onLeitura?: (gotas: number, agitacao: number) => void;
}

/* ---------- Cores a partir dos tokens do tema ---------- */
type RGB = [number, number, number];

function corDoToken(nome: string, reserva: RGB): RGB {
  const v = getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  const m = /^#?([0-9a-f]{6})$/i.exec(v);
  if (!m?.[1]) return reserva;
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function paleta() {
  return {
    quente: corDoToken('--gosma', [0.71, 1, 0.23]),
    frio: corDoToken('--plasma', [1, 0.24, 0.55]),
    tinta: corDoToken('--ink', [0.93, 0.94, 0.9]),
  };
}

const css = (c: RGB, a = 1) => `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${a})`;

/* ---------- Shaders ---------- */
const VERTICE = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAGMENTO = `precision highp float;
#define MAX ${MAX}
uniform vec2 uRes;
uniform vec4 uB[MAX];
uniform int uN;
uniform vec3 uFrio;
uniform vec3 uQuente;
uniform vec3 uTinta;
uniform vec4 uBulbo;   // cx, cy, r (px), escala (px por unidade)
uniform vec4 uGargalo; // x0, x1, yMax, espessura do contorno (px)
uniform vec4 uSaida;   // x0, x1, y0, y1
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float f = 0.0;
  float h = 0.0;
  vec2 g = vec2(0.0);
  for (int i = 0; i < MAX; i++) {
    if (i >= uN) break;
    vec4 b = uB[i];
    vec2 d = p - b.xy;
    // Núcleo compacto (alcance 2r): uma gota sozinha tem raio r no limiar 0.75^3.
    float r2 = b.z * b.z;
    float q = dot(d, d) / (4.0 * r2);
    if (q < 1.0) {
      float w = 1.0 - q;
      float v = w * w * w;
      f += v;
      h += v * b.w;
      g += -1.5 * w * w * d / r2;
    }
  }
  float calor = clamp(h / max(f, 0.0001), 0.0, 1.0);
  float gl = max(length(g), 0.0001);
  float dist = (f - 0.421875) / gl;
  float dentro = smoothstep(-0.8, 0.8, dist);
  float miolo = smoothstep(uGargalo.w - 0.8, uGargalo.w + 0.8, dist);
  vec3 n = normalize(vec3(-g * uBulbo.w * 36.0, 1.0));
  vec3 L = normalize(vec3(-0.55, -0.65, 0.75));
  float tom = mix(0.78, 1.0, smoothstep(0.38, 0.46, dot(n, L)));
  float brilho = smoothstep(0.9, 0.93, reflect(-L, n).z);
  vec3 cor = mix(uFrio, uQuente, smoothstep(0.42, 0.58, calor)) * tom;
  cor = mix(cor, vec3(1.0), brilho * 0.8);
  cor = mix(uTinta, cor, miolo);
  float db = length(p - uBulbo.xy);
  float mb = 1.0 - smoothstep(uBulbo.z - 1.0, uBulbo.z + 1.0, db);
  float mg = step(uGargalo.x, p.x) * step(p.x, uGargalo.y) * step(p.y, uGargalo.z);
  float ms = step(uSaida.x, p.x) * step(p.x, uSaida.y) * step(uSaida.z, p.y) * step(p.y, uSaida.w);
  float a = dentro * max(mb, max(mg, ms));
  gl_FragColor = vec4(cor * a, a);
}`;

function compilar(gl: WebGLRenderingContext, tipo: number, fonte: string): WebGLShader | null {
  const s = gl.createShader(tipo);
  if (!s) return null;
  gl.shaderSource(s, fonte);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn('[reator] shader:', gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

interface Pintor {
  desenhar(gotas: Gota[], escala: number, dpr: number): void;
  cores(c: ReturnType<typeof paleta>): void;
}

function pintorWebGL(canvas: HTMLCanvasElement): Pintor | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return null;
  const vs = compilar(gl, gl.VERTEX_SHADER, VERTICE);
  const fs = compilar(gl, gl.FRAGMENT_SHADER, FRAGMENTO);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const uRes = u('uRes');
  const uB = u('uB');
  const uN = u('uN');
  const uFrio = u('uFrio');
  const uQuente = u('uQuente');
  const uTinta = u('uTinta');
  const uBulbo = u('uBulbo');
  const uGargalo = u('uGargalo');
  const uSaida = u('uSaida');
  const dados = new Float32Array(MAX * 4);

  return {
    cores(c) {
      gl.uniform3fv(uFrio, c.frio);
      gl.uniform3fv(uQuente, c.quente);
      gl.uniform3fv(uTinta, c.tinta);
    },
    desenhar(gotas, s, dpr) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const n = Math.min(gotas.length, MAX);
      for (let i = 0; i < n; i++) {
        const g = gotas[i]!;
        dados[i * 4] = g.x * s;
        dados[i * 4 + 1] = g.y * s;
        dados[i * 4 + 2] = g.r * s;
        dados[i * 4 + 3] = g.calor;
      }
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform4fv(uB, dados);
      gl.uniform1i(uN, n);
      gl.uniform4f(uBulbo, BULBO.x * s, BULBO.y * s, BULBO.r * s, s);
      gl.uniform4f(uGargalo, GARGALO.x0 * s, GARGALO.x1 * s, GARGALO.yMax * s, 2.6 * dpr);
      gl.uniform4f(uSaida, SAIDA.x0 * s, SAIDA.x1 * s, SAIDA.y0 * s, SAIDA.y1 * s);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

function pintor2D(canvas: HTMLCanvasElement): Pintor | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let c = paleta();
  return {
    cores(nova) {
      c = nova;
    },
    desenhar(gotas, s, dpr) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.arc(BULBO.x, BULBO.y, BULBO.r, 0, Math.PI * 2);
      ctx.rect(SAIDA.x0, SAIDA.y0, SAIDA.x1 - SAIDA.x0, SAIDA.y1 - SAIDA.y0);
      ctx.clip();
      ctx.lineWidth = (2.6 * dpr) / s;
      for (const g of gotas) {
        const t = g.calor;
        const mix = t > 0.5 ? c.quente : c.frio;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fillStyle = css(mix);
        ctx.fill();
        ctx.strokeStyle = css(c.tinta);
        ctx.stroke();
      }
      ctx.restore();
    },
  };
}

/* ---------- Simulação ---------- */
function gotasIniciais(): Gota[] {
  // Posições fixas: o quadro parado (movimento reduzido) também fica bonito.
  const base: [number, number, number, number][] = [
    [92, 228, 22, 0.85],
    [150, 196, 19, 0.7],
    [118, 150, 24, 0.55],
    [70, 168, 15, 0.35],
    [168, 130, 17, 0.25],
    [104, 96, 16, 0.1],
    [140, 84, 13, 0.05],
    [60, 226, 13, 0.9],
    [178, 238, 15, 0.95],
  ];
  return base.map(([x, y, r, calor]) => ({ x, y, r, calor, vx: 0, vy: 0 }));
}

export function criarReator(figura: HTMLElement, opcoes: Opcoes): Reator | null {
  const canvas = figura.querySelector<HTMLCanvasElement>('[data-reator-canvas]');
  if (!canvas) return null;
  const pintor = pintorWebGL(canvas) ?? pintor2D(canvas);
  if (!pintor) return null;
  pintor.cores(paleta());
  figura.dataset['motor'] = canvas.getContext('webgl') ? 'webgl' : '2d';

  const gotas: Gota[] = gotasIniciais();
  const pocas: Gota[] = POCAS.map((p) => ({ ...p, vx: 0, vy: 0, calor: 1 }));
  let escala = 1;
  let dpr = 1;
  let raf = 0;
  let ultimo = 0;
  let pausado = false;
  let visivel = true;
  let leituraEm = 0;
  const ponteiro = { x: 0, y: 0, vx: 0, vy: 0, ativo: false, t: 0 };

  const desenhar = () => pintor.desenhar([...pocas, ...gotas], escala, dpr);

  const medir = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    escala = canvas.width / LARGURA;
    desenhar();
  };

  const passo = (dt: number) => {
    let somaVel = 0;
    // Repulsão leve: as gotas encostam e se fundem na borda, mas não viram uma massa só.
    for (let i = 0; i < gotas.length; i++) {
      for (let j = i + 1; j < gotas.length; j++) {
        const a = gotas[i]!;
        const b = gotas[j]!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const min = (a.r + b.r) * 1.15;
        if (d < min) {
          const k = ((min - d) / min) * 220 * dt;
          a.vx -= (dx / d) * k;
          a.vy -= (dy / d) * k;
          b.vx += (dx / d) * k;
          b.vy += (dy / d) * k;
        }
      }
    }
    for (const g of gotas) {
      // Aquece no fundo, esfria no alto: a lâmpada de lava.
      if (g.y > 232) g.calor += dt * 0.55;
      else if (g.y < 118) g.calor -= dt * 0.32;
      else g.calor -= dt * 0.03;
      g.calor = Math.min(1, Math.max(0, g.calor));
      g.vy += (0.5 - g.calor) * 70 * dt;
      g.vx += (Math.random() - 0.5) * 18 * dt;

      if (ponteiro.ativo) {
        const d = Math.hypot(g.x - ponteiro.x, g.y - ponteiro.y);
        const raio = 74;
        if (d < raio) {
          const k = (1 - d / raio) * 5 * dt;
          g.vx += (ponteiro.vx - g.vx) * k;
          g.vy += (ponteiro.vy - g.vy) * k;
        }
      }

      const atrito = Math.exp(-1.5 * dt);
      g.vx *= atrito;
      g.vy *= atrito;
      g.x += g.vx * dt;
      g.y += g.vy * dt;

      // Paredes do vidro (o gargalo deixa a gota nova entrar).
      const noGargalo = g.y < GARGALO.yMax + 8 && g.x > GARGALO.x0 && g.x < GARGALO.x1;
      const dx = g.x - BULBO.x;
      const dy = g.y - BULBO.y;
      const d = Math.hypot(dx, dy) || 1;
      const limite = BULBO.r - g.r * 0.55;
      if (!noGargalo && d > limite) {
        const nx = dx / d;
        const ny = dy / d;
        g.x = BULBO.x + nx * limite;
        g.y = BULBO.y + ny * limite;
        const vn = g.vx * nx + g.vy * ny;
        if (vn > 0) {
          g.vx -= 1.4 * vn * nx;
          g.vy -= 1.4 * vn * ny;
        }
      }
      somaVel += Math.hypot(g.vx, g.vy);
    }
    ponteiro.vx *= Math.exp(-6 * dt);
    ponteiro.vy *= Math.exp(-6 * dt);
    if (performance.now() - ponteiro.t > 400) ponteiro.ativo = false;
    return gotas.length ? somaVel / gotas.length : 0;
  };

  const quadro = (agora: number) => {
    raf = 0;
    const dt = Math.min((agora - (ultimo || agora)) / 1000, 1 / 30);
    ultimo = agora;
    const media = passo(dt);
    desenhar();
    if (agora - leituraEm > 250) {
      leituraEm = agora;
      opcoes.onLeitura?.(gotas.length, Math.min(100, Math.round((media / 60) * 100)));
    }
    agendar();
  };

  const agendar = () => {
    if (opcoes.estatico || pausado || !visivel || document.hidden || raf) return;
    raf = requestAnimationFrame(quadro);
  };

  const parar = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    ultimo = 0;
  };

  const paraUnidades = (e: MouseEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * LARGURA, y: ((e.clientY - r.top) / r.height) * ALTURA };
  };

  const aoMover = (e: PointerEvent) => {
    const p = paraUnidades(e);
    const agora = performance.now();
    const dt = Math.max((agora - ponteiro.t) / 1000, 1 / 120);
    if (ponteiro.ativo) {
      ponteiro.vx = ponteiro.vx * 0.5 + ((p.x - ponteiro.x) / dt) * 0.5;
      ponteiro.vy = ponteiro.vy * 0.5 + ((p.y - ponteiro.y) / dt) * 0.5;
    }
    ponteiro.x = p.x;
    ponteiro.y = p.y;
    ponteiro.t = agora;
    ponteiro.ativo = true;
  };

  const aoClicar = (e: MouseEvent) => {
    const p = paraUnidades(e);
    if (Math.hypot(p.x - BULBO.x, p.y - BULBO.y) < BULBO.r) reator.adicionar(p.x, p.y);
  };

  const io = new IntersectionObserver(([entrada]) => {
    visivel = Boolean(entrada?.isIntersecting);
    if (visivel) agendar();
    else parar();
  });
  const aoVisibilidade = () => (document.hidden ? parar() : agendar());
  const ro = new ResizeObserver(medir);

  const reator: Reator = {
    adicionar(x, y) {
      const nova: Gota =
        x === undefined || y === undefined
          ? { x: 120 + (Math.random() - 0.5) * 8, y: 8, vx: 0, vy: 90, r: 11 + Math.random() * 7, calor: 0.15 }
          : { x, y, vx: 0, vy: 0, r: 11 + Math.random() * 8, calor: 0.9 };
      gotas.push(nova);
      if (gotas.length > MAX_GOTAS) gotas.shift();
      if (opcoes.estatico || pausado) {
        // Sem movimento: a gota aparece já assentada no balão.
        if (nova.y < 80) nova.y = 120 + Math.random() * 100;
        desenhar();
      }
      opcoes.onLeitura?.(gotas.length, 0);
    },
    pausar(p) {
      pausado = p;
      if (p) parar();
      else agendar();
    },
    recolorir() {
      pintor.cores(paleta());
      desenhar();
    },
    destruir() {
      parar();
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('pointermove', aoMover);
      canvas.removeEventListener('click', aoClicar);
      document.removeEventListener('visibilitychange', aoVisibilidade);
    },
  };

  ro.observe(canvas);
  io.observe(canvas);
  document.addEventListener('visibilitychange', aoVisibilidade);
  if (!opcoes.estatico) {
    canvas.addEventListener('pointermove', aoMover);
    canvas.addEventListener('click', aoClicar);
  }
  medir();
  opcoes.onLeitura?.(gotas.length, 0);
  agendar();
  return reator;
}
