/**
 * Gosma em WebGL (metaballs) no traço cartoon do site: contorno de 3px em ink,
 * sombra dura de 4px, brilho e bolhas-furo.
 *
 * Fase 2: a mesma gosma serve o reator do hero e a poça do contato.
 * - `restEl`: a superfície descansa logo abaixo desse elemento (o texto do hero).
 * - `flood(p)`: p de 0 a 1 sobe a superfície até cobrir a tela inteira (a enchente do scroll).
 * - Bolhas sobem e descem como numa lava lamp; o cursor puxa um fio; clique respinga gotas.
 * - prefers-reduced-motion: um quadro parado, sem loop, sem enchente e sem interação.
 * - Sem WebGL: fica o SVG estático do HTML. Pausa fora da tela e com a aba escondida.
 */

const MAX_BALLS = 24;
const MAX_HOLES = 8;

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;                 // tamanho do canvas em px CSS
uniform float uDpr;
uniform vec3 uBalls[${MAX_BALLS}];  // x, y (px CSS, y para baixo), raio
uniform vec3 uHoles[${MAX_HOLES}];  // bolhas-furo dentro do tanque
uniform float uFloor;              // nível da superfície
uniform float uTime;
uniform vec3 uGosma;
uniform vec3 uInk;
uniform vec3 uHole;
uniform vec3 uShine;

const float SOFT = 34.0;   // suavidade da superfície do tanque
const float HALF_W = 1.5;  // meio contorno: 3px no total
const vec2 SHADOW = vec2(4.0, 4.0);

// Distância assinada aproximada (positiva dentro), normal para fora e valor do campo.
vec4 slime(vec2 p) {
  float wave = 3.0 * sin(p.x * 0.012 + uTime * 1.3) + 2.0 * sin(p.x * 0.027 - uTime * 0.8);
  float dwave = 0.036 * cos(p.x * 0.012 + uTime * 1.3) + 0.054 * cos(p.x * 0.027 - uTime * 0.8);
  float sy = uFloor + wave;
  float e = exp(clamp((p.y - sy) / SOFT, -18.0, 10.0));
  float f = e;
  vec2 g = vec2(-dwave, 1.0) * (e / SOFT);
  for (int i = 0; i < ${MAX_BALLS}; i++) {
    vec3 b = uBalls[i];
    if (b.z <= 0.0) continue;
    // Núcleo suavizado: borda continua no raio r, mas a estimativa de distância
    // não desaba perto do centro (senão o contorno aparece como um pontinho no meio).
    vec2 d = p - b.xy;
    float r2 = b.z * b.z;
    float d2 = dot(d, d) + 0.25 * r2;
    float fi = (1.25 * r2) / d2;
    f += fi;
    g -= (2.0 * fi / d2) * d;
  }
  float gl = max(length(g), 1e-4);
  return vec4((f - 1.0) / gl, -g / gl, f);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float aa = 0.8 / uDpr;

  vec4 s = slime(p);
  vec4 sh = slime(p - SHADOW);

  // Sombra dura (inclui o contorno da forma deslocada)
  float shadowA = smoothstep(-aa, aa, sh.x + HALF_W);
  vec4 col = vec4(uInk, 1.0) * shadowA;

  float outer = smoothstep(-aa, aa, s.x + HALF_W);
  float inner = smoothstep(-aa, aa, s.x - HALF_W);
  vec3 c = mix(uInk, uGosma, inner);

  // Brilho em meia-lua do lado de cima/esquerda das bolhas
  float facing = dot(s.yz, normalize(vec2(-0.8, -1.0)));
  float band = smoothstep(5.0 - aa, 5.0 + aa, s.x) * (1.0 - smoothstep(9.0 - aa, 9.0 + aa, s.x));
  // Só perto da borda de verdade (campo baixo); no fundo do tanque o gradiente engana a distância.
  float shine = band * smoothstep(0.82, 0.9, facing) * (1.0 - smoothstep(1.5, 1.9, s.w));
  c = mix(c, uShine, shine);

  // Bolhas-furo dentro do tanque (mostram o fundo, como no frasco do site)
  for (int i = 0; i < ${MAX_HOLES}; i++) {
    vec3 h = uHoles[i];
    if (h.z <= 0.0) continue;
    float dh = h.z - length(p - h.xy);
    float hole = smoothstep(-aa, aa, dh) * smoothstep(h.z + 2.0 - aa, h.z + 2.0 + aa, s.x);
    c = mix(c, uHole, hole);
  }

  col = mix(col, vec4(c, 1.0), outer);
  gl_FragColor = col;
}
`;

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  /** Posição base, fase e período da subida (lava lamp). */
  x0: number;
  phase: number;
  period: number;
  rise: number;
}

interface Drop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface Hole {
  x: number;
  y: number;
  r: number;
  speed: number;
}

type RGB = [number, number, number];

function hexToRgb(value: string): RGB {
  const hex = value.trim().replace('#', '');
  const full = hex.length === 3 ? [...hex].map((ch) => ch + ch).join('') : hex;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [0.7, 1, 0.23];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const mixRgb = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Gerador pseudoaleatório com semente: o quadro parado (reduced motion) sai sempre igual. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export interface GosmaOpts {
  /** A superfície descansa abaixo deste elemento. */
  restEl?: HTMLElement;
  /** Sem restEl: altura da superfície em fração do canvas. */
  rest?: number;
}

export interface Gosma {
  flood: (p: number) => void;
  destroy: () => void;
}

const NOOP: Gosma = { flood: () => {}, destroy: () => {} };

export function initGosma(canvas: HTMLCanvasElement, host: HTMLElement, opts: GosmaOpts = {}): Gosma {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return NOOP;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('[gosma]', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return NOOP;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return NOOP;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(prog, name);
  const uRes = u('uRes');
  const uDpr = u('uDpr');
  const uBalls = u('uBalls');
  const uHoles = u('uHoles');
  const uFloor = u('uFloor');
  const uTime = u('uTime');
  const uGosma = u('uGosma');
  const uInk = u('uInk');
  const uHole = u('uHole');
  const uShine = u('uShine');

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ballData = new Float32Array(MAX_BALLS * 3);
  const holeData = new Float32Array(MAX_HOLES * 3);

  let W = 0;
  let H = 0;
  let dpr = 1;
  let floorY = 0;
  let restFloor = 0;
  let floodP = 0;
  let ceiling = 0;
  let balls: Ball[] = [];
  const drops: Drop[] = [];
  let holes: Hole[] = [];
  const pointer = { x: 0, y: 0, inside: false, r: 0 };

  function applyColors() {
    const css = getComputedStyle(document.documentElement);
    const gosma = hexToRgb(css.getPropertyValue('--gosma'));
    gl!.uniform3fv(uGosma, gosma);
    gl!.uniform3fv(uInk, hexToRgb(css.getPropertyValue('--ink')));
    gl!.uniform3fv(uHole, hexToRgb(css.getPropertyValue('--surface')));
    gl!.uniform3fv(uShine, mixRgb(gosma, [1, 1, 1], 0.62));
  }

  function layout() {
    const rect = canvas.getBoundingClientRect();
    W = Math.max(1, rect.width);
    H = Math.max(1, rect.height);
    // Resolução limitada: a gosma tem bordas grossas, não precisa de 2x e poupa a GPU.
    dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.5 : 1.25);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform2f(uRes, W, H);
    gl!.uniform1f(uDpr, dpr);

    // Superfície logo abaixo do texto (ou numa fração fixa); as bolhas sobem até um pouco acima dela.
    if (opts.restEl) {
      const textBottom = opts.restEl.getBoundingClientRect().bottom - rect.top;
      restFloor = Math.min(H - 70, Math.max(H * 0.5, textBottom + 100));
    } else {
      restFloor = H * (opts.rest ?? 0.6);
    }
    floorY = floodTarget();
    // Em repouso as bolhas só estufam a superfície: não sobem por cima do texto.
    ceiling = Math.max(0, restFloor - Math.min(130, H * 0.16));

    const rand = seeded(7);
    const count = Math.max(4, Math.min(9, Math.round(W / 160)));
    const scale = Math.min(1, Math.max(0.62, W / 1200));
    balls = Array.from({ length: count }, (_, i) => {
      const x0 = ((i + 0.5) / count) * W + (rand() - 0.5) * (W / count) * 0.6;
      const r = (30 + rand() * 30) * scale;
      return {
        x: x0,
        y: floorY + r,
        vx: 0,
        vy: 0,
        r,
        x0,
        phase: rand() * Math.PI * 2,
        period: 9 + rand() * 8,
        rise: (floorY - ceiling - r) * (0.55 + rand() * 0.45),
      };
    });
    holes = Array.from({ length: MAX_HOLES }, () => ({
      x: rand() * W,
      y: restFloor + 20 + rand() * (H - restFloor),
      r: (4 + rand() * 6) * scale,
      speed: 14 + rand() * 22,
    }));
  }

  /** Enchente: a superfície sobe de restFloor até acima do topo. */
  function floodTarget() {
    const e = floodP * floodP * (3 - 2 * floodP);
    return restFloor - e * (restFloor + 160);
  }

  function targetY(b: Ball, t: number) {
    const k = 0.5 - 0.5 * Math.cos((t / b.period) * Math.PI * 2 + b.phase);
    return floorY + b.r * 0.7 - b.rise * k ** 1.6;
  }

  function step(t: number, dt: number) {
    floorY += (floodTarget() - floorY) * Math.min(1, dt * 9);
    for (const b of balls) {
      const tx = b.x0 + Math.sin(t * 0.25 + b.phase) * 36;
      const ty = targetY(b, t);
      let ax = (tx - b.x) * 5 - b.vx * 3.6;
      let ay = (ty - b.y) * 5 - b.vy * 3.6;
      if (pointer.r > 1) {
        const dx = pointer.x - b.x;
        const dy = pointer.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < 200) {
          const pull = (1 - d / 200) * 14;
          ax += dx * pull;
          ay += dy * pull;
        }
      }
      b.vx += ax * dt;
      b.vy += ay * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }

    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i]!;
      d.vy += 1300 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.vy > 0 && d.y > floorY + d.r * 1.5) drops.splice(i, 1);
    }

    for (const h of holes) {
      h.y -= h.speed * dt;
      h.x += Math.sin(t * 1.7 + h.r) * 6 * dt;
      if (h.y < Math.max(floorY, -h.r * 2) + h.r + 8) {
        h.y = H + h.r;
        h.x = Math.random() * W;
      }
    }

    // O cursor vira uma gota que puxa um fio da superfície.
    // Raio diminui conforme o cursor se afasta da superfície: o fio afina e arrebenta.
    const reach = pointer.inside ? 1 - (floorY - pointer.y) / 150 : 0;
    const targetR = Math.max(0, Math.min(1, reach)) * Math.min(30, 14 + W / 90);
    pointer.r += (targetR - pointer.r) * Math.min(1, dt * 8);
  }

  function upload(t: number) {
    ballData.fill(0);
    let n = 0;
    const push = (x: number, y: number, r: number) => {
      if (n >= MAX_BALLS || r <= 0.5) return;
      ballData[n * 3] = x;
      ballData[n * 3 + 1] = y;
      ballData[n * 3 + 2] = r;
      n++;
    };
    for (const b of balls) push(b.x, b.y, b.r);
    if (pointer.r > 0.5) push(pointer.x, pointer.y, pointer.r);
    for (const d of drops) push(d.x, d.y, d.r);

    holeData.fill(0);
    holes.forEach((h, i) => {
      holeData[i * 3] = h.x;
      holeData[i * 3 + 1] = h.y;
      holeData[i * 3 + 2] = h.r;
    });

    gl!.uniform3fv(uBalls, ballData);
    gl!.uniform3fv(uHoles, holeData);
    gl!.uniform1f(uFloor, floorY);
    gl!.uniform1f(uTime, t);
  }

  function draw(t: number) {
    upload(t);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  /** Quadro parado: bolhas em alturas variadas, sem física. */
  function drawStill() {
    const t = 3.2;
    for (const b of balls) {
      b.x = b.x0;
      b.y = targetY(b, t);
    }
    draw(t);
  }

  applyColors();
  layout();
  host.classList.add('gosma-live');

  let raf = 0;
  let running = false;
  let visible = true;
  let last = performance.now();
  const start = last;

  const frame = (now: number) => {
    const dt = Math.min(1 / 30, (now - last) / 1000);
    last = now;
    const t = (now - start) / 1000;
    step(t, dt);
    draw(t);
    raf = requestAnimationFrame(frame);
  };

  const play = () => {
    if (reduced || running || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const pause = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  if (reduced) drawStill();
  else play();

  // Voltando de fora da tela: a cena pula direto para o estado atual (ninguém viu a transição).
  const snap = () => {
    const t = (performance.now() - start) / 1000;
    floorY = floodTarget();
    for (const b of balls) {
      b.x = b.x0;
      b.y = targetY(b, t);
      b.vx = 0;
      b.vy = 0;
    }
    drops.length = 0;
  };

  const io = new IntersectionObserver(([entry]) => {
    const was = visible;
    visible = Boolean(entry?.isIntersecting);
    if (visible && !was && !reduced) snap();
    if (visible) play();
    else pause();
  });
  io.observe(canvas);

  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener('visibilitychange', onVisibility);

  const ro = new ResizeObserver(() => {
    layout();
    if (reduced || !running) drawStill();
  });
  ro.observe(canvas);
  // O texto muda de altura quando as fontes carregam: a superfície acompanha.
  if (opts.restEl) ro.observe(opts.restEl);

  const themeObserver = new MutationObserver(() => {
    applyColors();
    if (reduced || !running) drawStill();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const toLocal = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, rect };
  };

  const onMove = (e: PointerEvent) => {
    const { x, y, rect } = toLocal(e);
    pointer.x = x;
    pointer.y = y;
    pointer.inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
  };
  const onLeave = () => {
    pointer.inside = false;
  };
  const onDown = (e: PointerEvent) => {
    const target = e.target as Element | null;
    if (target?.closest('a, button')) return;
    const { x, y, rect } = toLocal(e);
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) return;
    // As gotas sempre saem da superfície, logo abaixo do clique.
    const scale = Math.min(1, Math.max(0.6, W / 1200));
    const lift = Math.min(1, Math.max(0.65, floorY / 360));
    for (let i = 0; i < 7 && drops.length < 14; i++) {
      drops.push({
        x: x + (Math.random() - 0.5) * 40,
        y: floorY - 6,
        vx: (Math.random() - 0.5) * 460,
        vy: -(460 + Math.random() * 420) * lift,
        r: (8 + Math.random() * 11) * scale,
      });
    }
  };

  if (!reduced) {
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('pointerdown', onDown);
  }

  const onLost = (e: Event) => {
    e.preventDefault();
    pause();
    host.classList.remove('gosma-live');
  };
  canvas.addEventListener('webglcontextlost', onLost);

  const destroy = () => {
    pause();
    io.disconnect();
    ro.disconnect();
    themeObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerleave', onLeave);
    host.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('webglcontextlost', onLost);
  };

  return {
    flood(p: number) {
      floodP = Math.max(0, Math.min(1, p));
    },
    destroy,
  };
}
