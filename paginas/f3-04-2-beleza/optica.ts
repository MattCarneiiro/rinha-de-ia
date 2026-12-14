/**
 * Óptica de luz polarizada, feita à mão em WebGL 1.
 *
 * Cada pixel é um cristal birrefringente entre dois polarizadores. A cor não vem de paleta:
 * o shader soma 16 comprimentos de onda (400 a 700 nm), passa a luz por cálculo de Jones
 * (amostra e, se houver, placa de gipsita de 530 nm) e converte o espectro em RGB pelas
 * curvas de cor CIE 1931 (ajuste analítico de Wyman, Sloan e Shirley, 2013).
 *
 * Crescimento: tesselação de Johnson-Mehl. Núcleos nascem em tempos diferentes e crescem
 * à mesma velocidade; a fronteira entre dois esferulitos é onde as frentes se encontram.
 */

const N = 16;
const LAMBDAS = Array.from({ length: N }, (_, k) => 400 + 20 * k);

/** Fundo com polarizadores cruzados (vidro amorfo = escuro) e papel com paralelos (claro). */
export const PISO: [number, number, number] = [5, 6, 7];
export const TETO: [number, number, number] = [243, 244, 242];

/** Tempo de crescimento (em células) a partir do qual o campo está completo. */
export const TEMPO_FINAL = 3.2;

function lobo(x: number, mu: number, s1: number, s2: number): number {
  const t = (x - mu) / (x < mu ? s1 : s2);
  return Math.exp(-0.5 * t * t);
}

function cie(l: number): [number, number, number] {
  const x = 1.056 * lobo(l, 599.8, 37.9, 31.0) + 0.362 * lobo(l, 442.0, 16.0, 26.7) - 0.065 * lobo(l, 501.1, 20.4, 26.2);
  const y = 0.821 * lobo(l, 568.8, 46.9, 40.5) + 0.286 * lobo(l, 530.9, 16.3, 31.1);
  const z = 1.217 * lobo(l, 437.0, 11.8, 36.0) + 0.681 * lobo(l, 459.0, 26.0, 13.8);
  return [x, y, z];
}

/** Peso de cada comprimento de onda em RGB linear, normalizado: transmissão total = branco. */
const PESOS: Float32Array = (() => {
  const rgb = LAMBDAS.map((l) => {
    const [x, y, z] = cie(l);
    return [
      3.2406 * x - 1.5372 * y - 0.4986 * z,
      -0.9689 * x + 1.8758 * y + 0.0415 * z,
      0.0557 * x - 0.204 * y + 1.057 * z,
    ] as const;
  });
  const branco = [0, 1, 2].map((c) => rgb.reduce((s, v) => s + (v[c] ?? 0), 0));
  const out = new Float32Array(N * 3);
  rgb.forEach((v, k) => {
    for (let c = 0; c < 3; c++) out[k * 3 + c] = (v[c] ?? 0) / (branco[c] ?? 1);
  });
  return out;
})();

/**
 * Cor do vidro amorfo (retardo zero) para um ângulo entre polarizador e analisador,
 * com ou sem placa de 530 nm a 45°. RGB linear.
 */
export function corDoVidro(analisador: number, placa: boolean): [number, number, number] {
  const c2 = Math.cos(analisador) ** 2;
  const s2 = Math.sin(analisador) ** 2;
  const cor: [number, number, number] = [0, 0, 0];
  LAMBDAS.forEach((l, k) => {
    let i = c2;
    if (placa) {
      const h = (Math.PI * 530) / l;
      i = c2 * Math.cos(h) ** 2 + s2 * Math.sin(h) ** 2;
    }
    for (let c = 0; c < 3; c++) cor[c] += (PESOS[k * 3 + c] ?? 0) * i;
  });
  return cor;
}

/** Fração (0 a 1) entre o fundo escuro e o claro para um analisador, sem placa. Igual ao shader. */
export function claridade(analisador: number): number {
  return Math.pow(Math.min(1, Math.max(0, Math.cos(analisador) ** 2)), 1 / 2.2);
}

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

uniform vec2 uRes;
uniform float uTempo;
uniform float uCelula;
uniform float uSemente;
uniform float uModo;
uniform vec2 uRetardo;
uniform float uAnel;
uniform float uDensidade;
uniform float uDispersao;
uniform float uTempera;
uniform float uPlatina;
uniform float uPolar;
uniform float uAnalis;
uniform float uPlaca;
uniform float uCirculo;
uniform float uSat;
uniform vec3 uVidro;
uniform vec3 uPiso;
uniform vec3 uTeto;
uniform vec3 uW[16];
uniform vec4 uRet[16];
uniform float uNRet;
uniform float uFolga;
uniform sampler2D uGlifo;
uniform float uTemGlifo;
uniform float uCelGlifo;
uniform vec4 uSem[8];
uniform float uNSem;

const float PI = 3.14159265;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec3 hash32(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yzz) * p3.zyx);
}
float ruido(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * ruido(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return s;
}

// Luz que atravessa polarizador, amostra (eixo alfa, retardo G em nm), placa opcional e analisador.
vec3 espectro(float alfa, float G) {
  float ca = cos(alfa), sa = sin(alfa);
  float cp = cos(uPolar), sp = sin(uPolar);
  float pl = uPolar + 0.78539816;
  float cq = cos(pl), sq = sin(pl);
  vec2 n = vec2(cos(uPolar + uAnalis), sin(uPolar + uAnalis));
  float pa = ca * cp + sa * sp;
  float pb = -sa * cp + ca * sp;
  vec3 cor = vec3(0.0);
  for (int k = 0; k < 16; k++) {
    float lam = 400.0 + 20.0 * float(k);
    float h = PI * G / lam;
    float ch = cos(h), sh = sin(h);
    vec2 a = vec2(pa * ch, -pa * sh);
    vec2 b = vec2(pb * ch, pb * sh);
    vec2 ex = ca * a - sa * b;
    vec2 ey = sa * a + ca * b;
    if (uPlaca > 0.5) {
      float hp = PI * 530.0 / lam;
      float c2 = cos(hp), s2 = sin(hp);
      vec2 a2 = cq * ex + sq * ey;
      vec2 b2 = -sq * ex + cq * ey;
      a2 = vec2(a2.x * c2 + a2.y * s2, a2.y * c2 - a2.x * s2);
      b2 = vec2(b2.x * c2 - b2.y * s2, b2.y * c2 + b2.x * s2);
      ex = cq * a2 - sq * b2;
      ey = sq * a2 + cq * b2;
    }
    vec2 amp = n.x * ex + n.y * ey;
    cor += uW[k] * dot(amp, amp);
  }
  return cor;
}

// Johnson-Mehl: chegada = tempo de nucleação + distância. Devolve (a1, a2, centro).
vec4 crescer(vec2 x, float sem, float dens, float disp, out vec2 cid) {
  vec2 i = floor(x);
  vec2 f = fract(x);
  float a1 = 1e4;
  float a2 = 1e4;
  vec2 cen = vec2(0.0);
  cid = vec2(0.0);
  for (int j = -2; j <= 2; j++) {
    for (int k = -2; k <= 2; k++) {
      vec2 g = vec2(float(k), float(j));
      vec2 id = i + g;
      vec3 h = hash32(id + sem * 1.618);
      if (h.z > dens) continue;
      vec2 pos = g + 0.1 + 0.8 * h.xy;
      float tn = hash12(id * 1.37 + sem * 0.71) * disp;
      float a = tn + length(pos - f);
      if (a < a1) { a2 = a1; a1 = a; cen = i + pos; cid = id; }
      else if (a < a2) { a2 = a; }
    }
  }
  return vec4(a1, a2, cen);
}

vec3 cristal(vec2 q, float cel, vec4 g, vec2 cid, float sem, vec2 ret, float anel, float modo) {
  vec2 d = q - g.zw * cel;
  float r = length(d) / cel;
  float th = atan(d.y, d.x);
  vec3 h = hash32(cid * 1.13 + sem + 7.0);
  float filme = fbm(q / (cel * 2.5) + sem);
  float G = ret.x + ret.y * (0.45 * h.x + 0.55 * filme);
  float alfa;
  if (modo < 0.5) {
    vec2 dir = vec2(cos(th), sin(th));
    float fib = ruido(dir * 15.0 + vec2(r * 2.2, -r * 1.4) + h.yz * 40.0) - 0.5;
    float fino = ruido(dir * 70.0 + h.zx * 30.0) - 0.5;
    alfa = th + (h.y > 0.5 ? 1.5707963 : 0.0) + fib * 0.16;
    G *= 1.0 + fib * 0.16 + fino * 0.05;
    G *= mix(0.55, 1.0, smoothstep(0.0, 0.35, r));
    if (anel > 0.0) { float b = cos(PI * r / anel); G *= 0.8 + 0.2 * b * b; }
  } else {
    alfa = h.y * PI + (fbm(q / (cel * 0.9) + h.zx * 9.0) - 0.5) * 0.35;
    G = ret.x + ret.y * h.x;
    G *= 1.0 + 0.14 * (fbm(q / (cel * 0.6) + h.xz * 5.0) - 0.5);
  }
  return espectro(alfa + uPlatina, G);
}

float clareira(vec2 p) {
  float d = 1e5;
  for (int i = 0; i < 16; i++) {
    if (float(i) >= uNRet) break;
    vec4 r = uRet[i];
    vec2 c = 0.5 * (r.xy + r.zw);
    vec2 h = 0.5 * (r.zw - r.xy);
    vec2 q = abs(p - c) - h;
    d = min(d, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0));
  }
  return d - uFolga;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 ctr = 0.5 * uRes;
  float cs = cos(uPlatina), sn = sin(uPlatina);
  vec2 o = p - ctr;
  vec2 q = vec2(cs * o.x + sn * o.y, -sn * o.x + cs * o.y) + ctr;
  vec3 cor;

  if (uModo > 1.5) {
    float G = (p.x / uRes.x) * 1700.0;
    cor = espectro(uPolar + 0.78539816, G);
  } else {
    vec2 cid;
    vec4 g = crescer(q / uCelula, uSemente, uDensidade, uDispersao, cid);
    float px = 1.0 / uCelula;
    float lim = min(uTempo, uTempera);
    float k = smoothstep(-px, px, lim - g.x);
    if (uNRet > 0.0) {
      // Cada esferulito para de crescer antes de alcançar o texto: o limite vem da distância
      // do seu núcleo até a clareira, então a borda do campo é feita de arcos, não de recorte.
      float clc = clareira(g.zw * uCelula) * (0.86 + 0.1 * hash12(cid + 3.0)) / uCelula;
      float r = length(q / uCelula - g.zw);
      k *= smoothstep(-px, px, clc - 0.08 - r) * step(0.24, clc);
    }
    cor = uVidro;
    if (k > 0.0) {
      vec3 c = cristal(q, uCelula, g, cid, uSemente, uRetardo, uAnel, uModo);
      float borda = smoothstep(0.0, 2.5 * px, g.y - g.x);
      c = mix(uVidro, c, mix(0.3, 1.0, borda));
      cor = mix(uVidro, c, k);
    }

    for (int i = 0; i < 8; i++) {
      if (float(i) >= uNSem) break;
      vec4 s = uSem[i];
      float d = length(p - s.xy);
      if (d < s.w + 1.5) {
        float dentro = 1.0 - smoothstep(s.w - 1.5, s.w + 1.5, d);
        float kk = smoothstep(-1.0, 1.0, s.z * uCelula - d);
        vec3 c = uVidro;
        if (kk > 0.0) {
          vec3 cc = cristal(p, uCelula, vec4(0.0, 0.0, s.xy / uCelula), vec2(91.0 + float(i) * 17.0, 3.0),
                            uSemente, uRetardo, uAnel, 0.0);
          c = mix(uVidro, cc, kk);
        }
        cor = mix(cor, c, dentro);
      }
    }

    if (uTemGlifo > 0.5) {
      float m = texture2D(uGlifo, p / uRes).a;
      if (m > 0.002) {
        // O glifo é um cristal fibroso único, com o eixo a 45° dos polarizadores: brilha entre
        // polarizadores cruzados e escurece entre paralelos (retardo de primeira ordem).
        vec2 gp = p / uCelGlifo;
        float f = fbm(gp * 0.35 + uSemente);
        vec2 eixo = vec2(0.7071068, 0.7071068);
        float fib = ruido(vec2(dot(gp, vec2(eixo.y, -eixo.x)) * 5.0, dot(gp, eixo) * 0.35) + 9.0);
        float alfa = 0.7853982 + (f - 0.5) * 0.35 + (fib - 0.5) * 0.12;
        float G = 230.0 + 300.0 * smoothstep(0.25, 0.75, 0.7 * f + 0.3 * fib);
        vec3 cc = espectro(alfa + uPlatina, G);
        float kg = smoothstep(0.0, 0.25, uTempo * 0.6 - 0.15 - f);
        cor = mix(cor, mix(uVidro, cc, kg), m);
      }
    }
  }

  if (uCirculo > 0.5) {
    float rn = length(p - ctr) / (0.5 * min(uRes.x, uRes.y));
    cor *= mix(1.0, 0.62, smoothstep(0.62, 1.0, rn));
  }

  float l = dot(cor, vec3(0.2126, 0.7152, 0.0722));
  cor = max(mix(vec3(l), cor, uSat), 0.0);
  vec3 s = pow(min(cor, vec3(1.0)), vec3(0.4545));
  gl_FragColor = vec4(mix(uPiso, uTeto, s), 1.0);
}
`;

export interface Amostra {
  /** 0 esferulitos, 1 mosaico policristalino, 2 escala de cores de interferência. */
  modo: number;
  /** Tamanho médio de um cristal, em px de dispositivo. */
  celula: number;
  semente: number;
  /** Retardo em nm: base e amplitude. */
  retardo: [number, number];
  /** Período dos anéis em células (0 = sem anéis). */
  anel: number;
  densidade: number;
  dispersao: number;
  /** Tempo em que o crescimento para (têmpera). */
  tempera: number;
  saturacao: number;
  circulo: boolean;
  placa: boolean;
}

export interface Quadro {
  largura: number;
  altura: number;
  tempo: number;
  platina: number;
  polarizador: number;
  analisador: number;
  /** Retângulos protegidos (x0, y0, x1, y1 em px de dispositivo), até 16. */
  retangulos?: number[];
  folga?: number;
  /** Célula dos cristais dentro do glifo; sem valor = sem glifo. */
  celulaGlifo?: number;
  /** Sementes do visitante (x, y, tempo em células, raio), até 8. */
  sementes?: number[];
}

type Loc = WebGLUniformLocation | null;

export class Optica {
  readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGLRenderingContext;
  private readonly loc: Record<string, Loc> = {};
  private textura: WebGLTexture | null = null;

  private constructor(canvas: HTMLCanvasElement, gl: WebGLRenderingContext, prog: WebGLProgram) {
    this.canvas = canvas;
    this.gl = gl;
    const nomes = [
      'uRes', 'uTempo', 'uCelula', 'uSemente', 'uModo', 'uRetardo', 'uAnel', 'uDensidade', 'uDispersao',
      'uTempera', 'uPlatina', 'uPolar', 'uAnalis', 'uPlaca', 'uCirculo', 'uSat', 'uVidro', 'uPiso', 'uTeto',
      'uW', 'uRet', 'uNRet', 'uFolga', 'uGlifo', 'uTemGlifo', 'uCelGlifo', 'uSem', 'uNSem',
    ];
    for (const n of nomes) this.loc[n] = gl.getUniformLocation(prog, n) ?? gl.getUniformLocation(prog, `${n}[0]`);
    gl.useProgram(prog);
    gl.uniform3fv(this.loc.uW ?? null, PESOS);
    gl.uniform3f(this.loc.uPiso ?? null, PISO[0] / 255, PISO[1] / 255, PISO[2] / 255);
    gl.uniform3f(this.loc.uTeto ?? null, TETO[0] / 255, TETO[1] / 255, TETO[2] / 255);
    gl.uniform1i(this.loc.uGlifo ?? null, 0);
  }

  static criar(canvas: HTMLCanvasElement): Optica | null {
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      depth: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    if (!gl) return null;
    const compilar = (tipo: number, fonte: string): WebGLShader | null => {
      const s = gl.createShader(tipo);
      if (!s) return null;
      gl.shaderSource(s, fonte);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn(gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const v = compilar(gl.VERTEX_SHADER, VERT);
    const f = compilar(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!v || !f || !prog) return null;
    gl.attachShader(prog, v);
    gl.attachShader(prog, f);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(prog));
      return null;
    }
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    return new Optica(canvas, gl, prog);
  }

  /** Garante que o canvas tenha pelo menos (ou exatamente) esse tamanho. */
  dimensionar(largura: number, altura: number, exato = true): void {
    const c = this.canvas;
    const w = exato ? largura : Math.max(c.width, largura);
    const h = exato ? altura : Math.max(c.height, altura);
    if (c.width !== w) c.width = w;
    if (c.height !== h) c.height = h;
  }

  /** Máscara do glifo (alfa), do mesmo tamanho do canvas; null remove. */
  glifo(fonte: HTMLCanvasElement | null): void {
    const gl = this.gl;
    if (!fonte) {
      if (this.textura) gl.deleteTexture(this.textura);
      this.textura = null;
      return;
    }
    if (!this.textura) this.textura = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.textura);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
  }

  desenhar(a: Amostra, q: Quadro): void {
    const gl = this.gl;
    const L = this.loc;
    const u1 = (n: string, v: number) => gl.uniform1f(L[n] ?? null, v);
    gl.viewport(0, 0, q.largura, q.altura);
    gl.uniform2f(L.uRes ?? null, q.largura, q.altura);
    u1('uTempo', q.tempo);
    u1('uCelula', a.celula);
    u1('uSemente', a.semente);
    u1('uModo', a.modo);
    gl.uniform2f(L.uRetardo ?? null, a.retardo[0], a.retardo[1]);
    u1('uAnel', a.anel);
    u1('uDensidade', a.densidade);
    u1('uDispersao', a.dispersao);
    u1('uTempera', a.tempera);
    u1('uPlatina', q.platina);
    u1('uPolar', q.polarizador);
    u1('uAnalis', q.analisador);
    u1('uPlaca', a.placa ? 1 : 0);
    u1('uCirculo', a.circulo ? 1 : 0);
    u1('uSat', a.saturacao);
    gl.uniform3fv(L.uVidro ?? null, corDoVidro(q.analisador, a.placa));

    const ret = q.retangulos ?? [];
    const nRet = Math.min(16, Math.floor(ret.length / 4));
    u1('uNRet', nRet);
    if (nRet) gl.uniform4fv(L.uRet ?? null, new Float32Array(ret.slice(0, nRet * 4)));
    u1('uFolga', q.folga ?? 1);

    const sem = q.sementes ?? [];
    const nSem = Math.min(8, Math.floor(sem.length / 4));
    u1('uNSem', nSem);
    if (nSem) gl.uniform4fv(L.uSem ?? null, new Float32Array(sem.slice(0, nSem * 4)));

    const temGlifo = q.celulaGlifo !== undefined && this.textura !== null;
    u1('uTemGlifo', temGlifo ? 1 : 0);
    u1('uCelGlifo', q.celulaGlifo ?? 1);
    if (temGlifo) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.textura);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
