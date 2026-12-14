/**
 * Cultura viva: reação e difusão de Gray-Scott em WebGL2, feita à mão.
 * Dois reagentes (U e V) numa textura de ponto flutuante; cada quadro roda vários passos
 * da simulação e depois pinta V com relevo (luz difusa + brilho), em pré-multiplicado.
 */
import { ESTERIL, sorteio, type Regime } from './regimes';

export interface Desenho {
  /** Branco onde vale o regime de dentro (o resto é `fora`). Coordenadas em células. */
  mascara(ctx: CanvasRenderingContext2D, w: number, h: number): void;
  /** Branco onde já começa com reagente. */
  sementes(ctx: CanvasRenderingContext2D, w: number, h: number, sorte: () => number): void;
  /** Preto onde nada pode crescer (áreas de texto). Reaplicado a cada gota. */
  esterilizar?(ctx: CanvasRenderingContext2D, w: number, h: number): void;
}

export interface OpcoesCultura {
  canvas: HTMLCanvasElement;
  /** Pixels CSS por célula da simulação. */
  celula: number;
  dentro: Regime;
  fora?: Regime;
  circulo?: boolean;
  desenho: Desenho;
  semente?: number;
  /** Passos da simulação por quadro. */
  passos?: number;
  /** Gerações depois da última perturbação até a cultura estabilizar e o laço parar. */
  limite?: number;
  /** Movimento reduzido: cresce sem mostrar os quadros intermediários. */
  imediato?: boolean;
  aoQuadro?: (geracao: number) => void;
  aoEstabilizar?: () => void;
}

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const SIM = `#version 300 es
precision highp float;
uniform highp sampler2D uEstado;
uniform highp sampler2D uMascara;
uniform vec4 uFK;   // f dentro, k dentro, f fora, k fora
uniform vec4 uGota; // x, y, raio (células), ativa
out vec4 saida;
ivec2 S;
vec2 em(ivec2 p) { return texelFetch(uEstado, clamp(p, ivec2(0), S - 1), 0).rg; }
void main() {
  S = textureSize(uEstado, 0);
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec2 c = em(p);
  vec2 lap = -c
    + 0.2 * (em(p + ivec2(1, 0)) + em(p - ivec2(1, 0)) + em(p + ivec2(0, 1)) + em(p - ivec2(0, 1)))
    + 0.05 * (em(p + ivec2(1, 1)) + em(p + ivec2(-1, 1)) + em(p + ivec2(1, -1)) + em(p + ivec2(-1, -1)));
  float m = texelFetch(uMascara, p, 0).r;
  float f = mix(uFK.z, uFK.x, m);
  float k = mix(uFK.w, uFK.y, m);
  float u = c.r;
  float v = c.g;
  float uvv = u * v * v;
  vec2 n = c + vec2(lap.r - uvv + f * (1.0 - u), 0.5 * lap.g + uvv - (k + f) * v);
  if (uGota.w > 0.5 && distance(vec2(p), uGota.xy) < uGota.z) n = vec2(0.5, 0.25);
  saida = vec4(clamp(n, 0.0, 1.0), 0.0, 1.0);
}`;

const TELA = `#version 300 es
precision highp float;
uniform highp sampler2D uEstado;
uniform sampler2D uMascara;
uniform vec3 uMeio;
uniform vec3 uBaixo;
uniform vec3 uAlto;
uniform vec3 uBrilho;
uniform vec3 uHalo;
uniform float uClaro;
uniform float uCirculo;
in vec2 vUv;
out vec4 saida;
ivec2 S;
float V(vec2 uv) {
  vec2 p = uv * vec2(S) - 0.5;
  ivec2 a = ivec2(floor(p));
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  ivec2 M = S - 1;
  float v00 = texelFetch(uEstado, clamp(a, ivec2(0), M), 0).g;
  float v10 = texelFetch(uEstado, clamp(a + ivec2(1, 0), ivec2(0), M), 0).g;
  float v01 = texelFetch(uEstado, clamp(a + ivec2(0, 1), ivec2(0), M), 0).g;
  float v11 = texelFetch(uEstado, clamp(a + ivec2(1, 1), ivec2(0), M), 0).g;
  return mix(mix(v00, v10, f.x), mix(v01, v11, f.x), f.y);
}
void main() {
  S = textureSize(uEstado, 0);
  vec2 e = 1.0 / vec2(S);
  float v = V(vUv);
  float dx = V(vUv + vec2(e.x, 0.0)) - V(vUv - vec2(e.x, 0.0));
  float dy = V(vUv + vec2(0.0, e.y)) - V(vUv - vec2(0.0, e.y));
  vec3 n = normalize(vec3(-dx * 7.0, -dy * 7.0, 1.0));
  vec3 L = normalize(vec3(-0.5, 0.6, 0.75));
  float dif = max(dot(n, L), 0.0);
  float esp = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 30.0);
  float corpo = smoothstep(0.1, 0.24, v);
  float nucleo = smoothstep(0.18, 0.36, v);
  vec3 cor = mix(uBaixo, uAlto, nucleo);
  cor *= mix(0.6, 1.1, dif);
  cor += uBrilho * esp * mix(0.6, 0.45, uClaro);
  float halo = smoothstep(0.025, 0.09, v) * (1.0 - corpo) * 0.3;
  vec3 pm = cor * corpo + uHalo * halo;
  float alfa = corpo + halo * (1.0 - corpo);
  // o meio de cultura (gel) aparece de leve onde a reação pode acontecer
  float gel = smoothstep(0.35, 0.75, texture(uMascara, vUv).r) * mix(0.13, 0.1, uClaro);
  pm += uMeio * gel * (1.0 - alfa);
  alfa += gel * (1.0 - alfa);
  if (uCirculo > 0.5) {
    float r = length(vUv - 0.5) * 2.0;
    float dentro = 1.0 - smoothstep(0.975, 1.0, r);
    pm *= dentro;
    alfa *= dentro;
  }
  saida = vec4(pm, alfa);
}`;

function compilar(gl: WebGL2RenderingContext, tipo: number, fonte: string): WebGLShader {
  const s = gl.createShader(tipo)!;
  gl.shaderSource(s, fonte);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
  return s;
}

function programa(gl: WebGL2RenderingContext, frag: string): WebGLProgram {
  const p = gl.createProgram()!;
  gl.attachShader(p, compilar(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, compilar(gl, gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(p, 0, 'aPos');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link');
  return p;
}

function cor(valor: string, padrao: [number, number, number]): [number, number, number] {
  const m = valor.trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return padrao;
  const n = parseInt(m[1]!, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export class Cultura {
  readonly gl: WebGL2RenderingContext;
  private o: Required<Omit<OpcoesCultura, 'aoQuadro' | 'aoEstabilizar'>> & Pick<OpcoesCultura, 'aoQuadro' | 'aoEstabilizar'>;
  private sim: WebGLProgram;
  private tela: WebGLProgram;
  private formato: number;
  private texturas: WebGLTexture[] = [];
  private quadros: WebGLFramebuffer[] = [];
  private mascara: WebGLTexture | null = null;
  private mascaraCtx: CanvasRenderingContext2D;
  private atual = 0;
  private gota: [number, number, number, number] = [0, 0, 0, 0];
  private raf = 0;
  private ate = 0;
  private paleta = { baixo: [0, 0, 0], alto: [1, 1, 1], brilho: [1, 1, 1], halo: [1, 0, 0], meio: [0.5, 1, 0.2], claro: 0 };
  private sorte: () => number;
  private u: Record<string, WebGLUniformLocation | null> = {};
  w = 0;
  h = 0;
  geracao = 0;
  rodando = false;
  visivel = true;
  /** O usuário apertou Pausar: só volta a crescer quando ele pedir (ou pingar reagente). */
  pausadaPeloUsuario = false;

  /** Devolve null se o navegador não tem WebGL2 com textura de ponto flutuante renderizável. */
  static criar(opcoes: OpcoesCultura): Cultura | null {
    try {
      const gl = opcoes.canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
      if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
      for (const formato of [gl.RGBA32F, gl.RGBA16F]) {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, formato, 4, 4, 0, gl.RGBA, gl.FLOAT, null);
        const fb = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.deleteFramebuffer(fb);
        gl.deleteTexture(t);
        if (ok) return new Cultura(gl, opcoes, formato);
      }
      return null;
    } catch {
      return null;
    }
  }

  private constructor(gl: WebGL2RenderingContext, opcoes: OpcoesCultura, formato: number) {
    this.gl = gl;
    this.formato = formato;
    this.o = {
      fora: ESTERIL,
      circulo: false,
      semente: 1,
      passos: 12,
      limite: 2600,
      imediato: false,
      ...opcoes,
    };
    this.sorte = sorteio(this.o.semente);
    this.sim = programa(gl, SIM);
    this.tela = programa(gl, TELA);
    for (const nome of ['uEstado', 'uMascara', 'uFK', 'uGota']) this.u['sim.' + nome] = gl.getUniformLocation(this.sim, nome);
    for (const nome of ['uEstado', 'uMascara', 'uMeio', 'uBaixo', 'uAlto', 'uBrilho', 'uHalo', 'uClaro', 'uCirculo'])
      this.u['tela.' + nome] = gl.getUniformLocation(this.tela, nome);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const aux = document.createElement('canvas');
    this.mascaraCtx = aux.getContext('2d', { willReadFrequently: true })!;
    this.lerPaleta();
  }

  /** Lê as cores da cultura nas variáveis CSS do canvas (mudam com o tema). */
  lerPaleta(): void {
    const css = getComputedStyle(this.o.canvas);
    this.paleta = {
      baixo: cor(css.getPropertyValue('--cultura-baixo'), [0.2, 0.4, 0.05]),
      alto: cor(css.getPropertyValue('--cultura-alto'), [0.71, 1, 0.23]),
      brilho: cor(css.getPropertyValue('--cultura-brilho'), [1, 1, 1]),
      halo: cor(css.getPropertyValue('--cultura-halo'), [1, 0.24, 0.55]),
      meio: cor(css.getPropertyValue('--cultura-meio'), [0.71, 1, 0.23]),
      claro: document.documentElement.dataset.theme === 'light' ? 1 : 0,
    };
  }

  /** Ajusta o canvas e a grade ao tamanho na tela e semeia de novo. */
  medir(): void {
    const { canvas, celula } = this.o;
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(2, Math.round(r.width * dpr));
    canvas.height = Math.max(2, Math.round(r.height * dpr));
    this.w = Math.max(8, Math.round(r.width / celula));
    this.h = Math.max(8, Math.round(r.height / celula));
    this.semear();
  }

  private textura(dados: ArrayBufferView | null, w: number, h: number, interno: number, formato: number, tipo: number): WebGLTexture {
    const gl = this.gl;
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, interno, w, h, 0, formato, tipo, dados);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  private enviarMascara(): void {
    const gl = this.gl;
    const { w, h } = this;
    const img = this.mascaraCtx.getImageData(0, 0, w, h).data;
    const r = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) r[(h - 1 - y) * w + x] = img[(y * w + x) * 4]!;
    if (!this.mascara) {
      this.mascara = this.textura(r, w, h, gl.R8, gl.RED, gl.UNSIGNED_BYTE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, this.mascara);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RED, gl.UNSIGNED_BYTE, r);
    }
  }

  /** Recomeça: máscara, sementes e estado inicial. */
  semear(): void {
    const gl = this.gl;
    const { w, h } = this;
    const { desenho } = this.o;
    this.sorte = sorteio(this.o.semente);

    for (const t of this.texturas) gl.deleteTexture(t);
    for (const f of this.quadros) gl.deleteFramebuffer(f);
    if (this.mascara) gl.deleteTexture(this.mascara);
    this.mascara = null;

    const ctx = this.mascaraCtx;
    ctx.canvas.width = w;
    ctx.canvas.height = h;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    desenho.sementes(ctx, w, h, this.sorte);
    const sem = ctx.getImageData(0, 0, w, h).data;

    ctx.filter = 'none';
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    desenho.mascara(ctx, w, h);
    ctx.filter = 'none';
    desenho.esterilizar?.(ctx, w, h);
    this.enviarMascara();

    const estado = new Float32Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = ((h - 1 - y) * w + x) * 4;
        const s = sem[(y * w + x) * 4]! > 127;
        estado[i] = s ? 0.5 : 1;
        estado[i + 1] = s ? 0.25 + this.sorte() * 0.05 : 0;
        estado[i + 3] = 1;
      }
    }
    this.texturas = [0, 1].map(() => this.textura(estado, w, h, this.formato, gl.RGBA, gl.FLOAT));
    this.quadros = this.texturas.map((t) => {
      const f = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return f;
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.atual = 0;
    this.geracao = 0;
    this.perturbar();
  }

  private perturbar(): void {
    this.ate = this.geracao + this.o.limite;
    if (this.o.imediato) this.amadurecer();
    else this.tocar();
  }

  passo(n: number): void {
    const gl = this.gl;
    gl.useProgram(this.sim);
    gl.viewport(0, 0, this.w, this.h);
    gl.uniform4f(this.u['sim.uFK']!, this.o.dentro.f, this.o.dentro.k, this.o.fora.f, this.o.fora.k);
    gl.uniform1i(this.u['sim.uEstado']!, 0);
    gl.uniform1i(this.u['sim.uMascara']!, 1);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.mascara);
    for (let i = 0; i < n; i++) {
      gl.uniform4f(this.u['sim.uGota']!, ...this.gota);
      this.gota[3] = 0;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.texturas[this.atual]!);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.quadros[1 - this.atual]!);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      this.atual = 1 - this.atual;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.geracao += n;
  }

  /** Troca as regras dentro da máscara; a forma atual se reorganiza a partir de onde está. */
  mudarRegime(regime: Regime): void {
    this.o.dentro = regime;
    this.perturbar();
  }

  /** Pixels CSS por célula (vale na próxima medição). */
  set celula(n: number) {
    this.o.celula = n;
  }

  desenhar(): void {
    if (!this.texturas.length) return;
    const gl = this.gl;
    const p = this.paleta;
    gl.useProgram(this.tela);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texturas[this.atual]!);
    gl.uniform1i(this.u['tela.uEstado']!, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.mascara);
    gl.uniform1i(this.u['tela.uMascara']!, 1);
    gl.uniform3fv(this.u['tela.uMeio']!, p.meio);
    gl.uniform3fv(this.u['tela.uBaixo']!, p.baixo);
    gl.uniform3fv(this.u['tela.uAlto']!, p.alto);
    gl.uniform3fv(this.u['tela.uBrilho']!, p.brilho);
    gl.uniform3fv(this.u['tela.uHalo']!, p.halo);
    gl.uniform1f(this.u['tela.uClaro']!, p.claro);
    gl.uniform1f(this.u['tela.uCirculo']!, this.o.circulo ? 1 : 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Pinga reagente num ponto (px CSS relativos ao canvas): a área ao redor vira meio de cultura. */
  pingar(x: number, y: number, raio = 46): void {
    const { celula } = this.o;
    const cx = x / celula;
    const cy = y / celula;
    const rm = raio / celula + 18;
    const ctx = this.mascaraCtx;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rm);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.7, 'rgba(255,255,255,0.9)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rm, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    this.o.desenho.esterilizar?.(ctx, this.w, this.h);
    this.enviarMascara();
    this.gota = [cx, this.h - cy, 3 + this.sorte() * 2, 1];
    this.perturbar();
  }

  /** Movimento reduzido: avança em lotes sem pintar os passos intermediários. */
  private amadurecer(): void {
    cancelAnimationFrame(this.raf);
    const lote = () => {
      const falta = this.ate - this.geracao;
      if (falta <= 0) {
        this.desenhar();
        this.o.aoQuadro?.(this.geracao);
        this.o.aoEstabilizar?.();
        return;
      }
      this.passo(Math.min(300, falta));
      this.raf = requestAnimationFrame(lote);
    };
    lote();
  }

  tocar(): void {
    if (this.o.imediato) return;
    this.rodando = true;
    if (!this.raf) this.raf = requestAnimationFrame(this.quadro);
  }

  pausar(): void {
    this.rodando = false;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private quadro = (): void => {
    this.raf = 0;
    if (!this.rodando || !this.visivel || document.hidden) return;
    this.passo(this.o.passos);
    this.desenhar();
    this.o.aoQuadro?.(this.geracao);
    if (this.geracao >= this.ate) {
      this.rodando = false;
      this.o.aoEstabilizar?.();
      return;
    }
    this.raf = requestAnimationFrame(this.quadro);
  };

  /** Ainda tem crescimento pela frente (o laço parou só por estar fora da tela ou pausado). */
  get crescendo(): boolean {
    return this.geracao < this.ate;
  }

  destruir(): void {
    this.pausar();
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
