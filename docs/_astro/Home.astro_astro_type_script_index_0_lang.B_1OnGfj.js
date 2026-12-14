var e=Array.from({length:16},(e,t)=>400+20*t),t=[5,6,7],n=[243,244,242],r=3.2;function i(e,t,n,r){let i=(e-t)/(e<t?n:r);return Math.exp(-.5*i*i)}function a(e){return[1.056*i(e,599.8,37.9,31)+.362*i(e,442,16,26.7)-.065*i(e,501.1,20.4,26.2),.821*i(e,568.8,46.9,40.5)+.286*i(e,530.9,16.3,31.1),1.217*i(e,437,11.8,36)+.681*i(e,459,26,13.8)]}var o=(()=>{let t=e.map(e=>{let[t,n,r]=a(e);return[3.2406*t-1.5372*n-.4986*r,-.9689*t+1.8758*n+.0415*r,.0557*t-.204*n+1.057*r]}),n=[0,1,2].map(e=>t.reduce((t,n)=>t+(n[e]??0),0)),r=new Float32Array(48);return t.forEach((e,t)=>{for(let i=0;i<3;i++)r[t*3+i]=(e[i]??0)/(n[i]??1)}),r})();function s(t,n){let r=Math.cos(t)**2,i=Math.sin(t)**2,a=[0,0,0];return e.forEach((e,t)=>{let s=r;if(n){let t=Math.PI*530/e;s=r*Math.cos(t)**2+i*Math.sin(t)**2}for(let e=0;e<3;e++)a[e]+=(o[t*3+e]??0)*s}),a}function c(e){return Math.min(1,Math.max(0,Math.cos(e)**2))**(1/2.2)}var l=`
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`,u=`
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
`,d=class e{canvas;gl;loc={};textura=null;constructor(e,r,i){this.canvas=e,this.gl=r;for(let e of`uRes.uTempo.uCelula.uSemente.uModo.uRetardo.uAnel.uDensidade.uDispersao.uTempera.uPlatina.uPolar.uAnalis.uPlaca.uCirculo.uSat.uVidro.uPiso.uTeto.uW.uRet.uNRet.uFolga.uGlifo.uTemGlifo.uCelGlifo.uSem.uNSem`.split(`.`))this.loc[e]=r.getUniformLocation(i,e)??r.getUniformLocation(i,`${e}[0]`);r.useProgram(i),r.uniform3fv(this.loc.uW??null,o),r.uniform3f(this.loc.uPiso??null,t[0]/255,t[1]/255,t[2]/255),r.uniform3f(this.loc.uTeto??null,n[0]/255,n[1]/255,n[2]/255),r.uniform1i(this.loc.uGlifo??null,0)}static criar(t){let n=t.getContext(`webgl`,{antialias:!1,alpha:!1,depth:!1,preserveDrawingBuffer:!0,powerPreference:`high-performance`});if(!n)return null;let r=(e,t)=>{let r=n.createShader(e);return r?(n.shaderSource(r,t),n.compileShader(r),n.getShaderParameter(r,n.COMPILE_STATUS)?r:(console.warn(n.getShaderInfoLog(r)),null)):null},i=r(n.VERTEX_SHADER,l),a=r(n.FRAGMENT_SHADER,u),o=n.createProgram();if(!i||!a||!o)return null;if(n.attachShader(o,i),n.attachShader(o,a),n.linkProgram(o),!n.getProgramParameter(o,n.LINK_STATUS))return console.warn(n.getProgramInfoLog(o)),null;let s=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,s),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),n.STATIC_DRAW);let c=n.getAttribLocation(o,`aPos`);return n.enableVertexAttribArray(c),n.vertexAttribPointer(c,2,n.FLOAT,!1,0,0),new e(t,n,o)}dimensionar(e,t,n=!0){let r=this.canvas,i=n?e:Math.max(r.width,e),a=n?t:Math.max(r.height,t);r.width!==i&&(r.width=i),r.height!==a&&(r.height=a)}glifo(e){let t=this.gl;e?(this.textura||=t.createTexture(),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.textura),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,e)):(this.textura&&t.deleteTexture(this.textura),this.textura=null)}desenhar(e,t){let n=this.gl,r=this.loc,i=(e,t)=>n.uniform1f(r[e]??null,t);n.viewport(0,0,t.largura,t.altura),n.uniform2f(r.uRes??null,t.largura,t.altura),i(`uTempo`,t.tempo),i(`uCelula`,e.celula),i(`uSemente`,e.semente),i(`uModo`,e.modo),n.uniform2f(r.uRetardo??null,e.retardo[0],e.retardo[1]),i(`uAnel`,e.anel),i(`uDensidade`,e.densidade),i(`uDispersao`,e.dispersao),i(`uTempera`,e.tempera),i(`uPlatina`,t.platina),i(`uPolar`,t.polarizador),i(`uAnalis`,t.analisador),i(`uPlaca`,+!!e.placa),i(`uCirculo`,+!!e.circulo),i(`uSat`,e.saturacao),n.uniform3fv(r.uVidro??null,s(t.analisador,e.placa));let a=t.retangulos??[],o=Math.min(16,Math.floor(a.length/4));i(`uNRet`,o),o&&n.uniform4fv(r.uRet??null,new Float32Array(a.slice(0,o*4))),i(`uFolga`,t.folga??1);let c=t.sementes??[],l=Math.min(8,Math.floor(c.length/4));i(`uNSem`,l),l&&n.uniform4fv(r.uSem??null,new Float32Array(c.slice(0,l*4)));let u=t.celulaGlifo!==void 0&&this.textura!==null;i(`uTemGlifo`,+!!u),i(`uCelGlifo`,t.celulaGlifo??1),u&&(n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,this.textura)),n.drawArrays(n.TRIANGLES,0,3)}},f=document.documentElement,p=window.matchMedia(`(prefers-reduced-motion: reduce)`),m=()=>Math.min(window.devicePixelRatio||1,1.5),h=()=>f.dataset.theme===`light`,g={polarizador:0,analisador:h()?0:Math.PI/2},_=new Set,v=0;function y(e){_.add(e),v||=requestAnimationFrame(b)}function b(e){v=0;for(let t of Array.from(_))t.quadro(e)||_.delete(t);_.size&&(v=requestAnimationFrame(b))}var x=e=>1-(1-e)**3,S=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2;function C(e,t,n){let r=[],i=e=>{e.width<1||e.height<1||r.push((e.left-t.left)*n,(e.top-t.top)*n,(e.right-t.left)*n,(e.bottom-t.top)*n)};if(e instanceof HTMLElement&&e.dataset.clareira===`linhas`){let t=document.createRange();t.selectNodeContents(e);let n=[];for(let e of Array.from(t.getClientRects())){if(e.width<1)continue;let t=n.find(t=>Math.abs(t.top+t.height/2-(e.top+e.height/2))<e.height/2);if(t){let r=Math.min(t.left,e.left),i=Math.min(t.top,e.top),a=Math.max(t.right,e.right),o=Math.max(t.bottom,e.bottom);n[n.indexOf(t)]=new DOMRect(r,i,a-r,o-i)}else n.push(e)}n.forEach(i)}else i(e.getBoundingClientRect());return r}function w(e,t,n){let r=1/0;for(let i=0;i+3<n.length;i+=4){let a=((n[i]??0)+(n[i+2]??0))/2,o=((n[i+1]??0)+(n[i+3]??0))/2,s=((n[i+2]??0)-(n[i]??0))/2,c=((n[i+3]??0)-(n[i+1]??0))/2,l=Math.abs(e-a)-s,u=Math.abs(t-o)-c;r=Math.min(r,Math.hypot(Math.max(l,0),Math.max(u,0))+Math.min(Math.max(l,u),0))}return r}var T=class{secao;canvas;op;optica;amostra;inicio=-1;escala=1;retangulos=[];folga=0;celulaGlifo;sementes=[];largura=0;visivel=!1;constructor(e,t,n,r){this.secao=e,this.canvas=t,this.op=r,this.optica=n,this.amostra={...r.receita},this.interacao()}medir(){if(this.op.alturaJanela){let e=Math.round(Math.min(1100,Math.max(600,window.innerHeight)));this.secao.style.height=`${e}px`}let e=this.secao.getBoundingClientRect();this.largura=e.width;let t=Math.min(m(),Math.sqrt(28e5/Math.max(1,e.width*e.height)));this.escala=t;let n=Math.max(1,Math.round(e.width*t)),r=Math.max(1,Math.round(e.height*t));this.optica.dimensionar(n,r),this.amostra={...this.op.receita,celula:this.op.celula(e.width)*t};let i=[...this.op.extras??[],...Array.from(this.secao.querySelectorAll(`[data-clareira]`))];this.retangulos=i.flatMap(n=>C(n,e,t)).slice(0,60),this.op.alturaJanela&&this.retangulos.push(0,r+6*t,n,r+400*t);let a=this.secao.querySelector(`h1, h2`),o=a?parseFloat(getComputedStyle(a).fontSize):48;this.folga=Math.max(18,o*.34)*t;let s=this.op.glifo;if(s){let i=E(s,e,t,n,r);this.optica.glifo(i),this.celulaGlifo=i?parseFloat(getComputedStyle(s).fontSize)*.2*t:void 0,f.classList.toggle(`cristal-pronto`,!!i)}}comecar(){this.inicio>=0||(this.inicio=performance.now(),y(this))}tempo(e){return this.inicio<0?0:p.matches?r:r*x(Math.min(1,(e-this.inicio)/this.op.duracao))}quadro(e){let t=[],n=!1;for(let r of this.sementes){let i=p.matches?99:(e-r.t0)/1e3*.95-.12;i*this.amostra.celula<r.r+this.amostra.celula*.3&&(n=!0),t.push(r.x,r.y,i,r.r)}let r=this.tempo(e);return this.optica.desenhar(this.amostra,{largura:this.optica.canvas.width,altura:this.optica.canvas.height,tempo:r,platina:0,polarizador:g.polarizador,analisador:g.analisador,retangulos:this.retangulos,folga:this.folga,...this.celulaGlifo===void 0?{}:{celulaGlifo:this.celulaGlifo},sementes:t}),this.inicio>=0&&r<3.2||n}larguraMedida(){return this.largura}interacao(){let e=this.canvas,t=0,n=0,r=0,i=!1,a=!1;e.addEventListener(`pointerdown`,o=>{a=!0,i=!1,t=o.clientX,n=o.clientY,r=g.polarizador,o.pointerType===`mouse`&&e.setPointerCapture(o.pointerId)}),e.addEventListener(`pointermove`,e=>{if(!a||e.pointerType!==`mouse`)return;let o=e.clientX-t;(Math.abs(o)>5||Math.abs(e.clientY-n)>5)&&(i=!0),i&&j(r+o*.006)}),e.addEventListener(`pointercancel`,()=>{a=!1}),e.addEventListener(`pointerup`,e=>{if(!a||(a=!1,i))return;let t=this.secao.getBoundingClientRect(),n=(e.clientX-t.left)*this.escala,r=(e.clientY-t.top)*this.escala,o=w(n,r,this.retangulos)-this.folga*1.3,s=Math.min(this.amostra.celula*.95,o);s<this.amostra.celula*.22||(this.sementes.push({x:n,y:r,t0:performance.now(),r:s}),this.sementes.length>8&&this.sementes.shift(),y(this))})}};function E(e,t,n,r,i){let a=e.getClientRects()[0],o=e.textContent??``;if(!a||!o.trim())return null;let s=document.createElement(`canvas`);s.width=r,s.height=i;let c=s.getContext(`2d`);if(!c)return null;let l=getComputedStyle(e),u=parseFloat(l.fontSize)*n;c.font=`${l.fontWeight} ${u}px ${l.fontFamily}`;let d=parseFloat(l.letterSpacing);!Number.isNaN(d)&&`letterSpacing`in c&&(c.letterSpacing=`${d*n}px`),c.fillStyle=`#fff`,c.textBaseline=`alphabetic`;let f=c.measureText(o),p=f.fontBoundingBoxAscent,m=f.fontBoundingBoxDescent,h=(a.top-t.top)*n+(a.height*n-(p+m))/2+p;return c.fillText(o,(a.left-t.left)*n,h),s}var D=class{canvas;receita;oficina;cresce;inicio=-1;platina=0;platinaDe=0;platinaPara=0;giroInicio=-1;visivel=!1;sujo=!0;constructor(e,t,n,r){this.canvas=e,this.receita=t,this.oficina=n,this.cresce=r}comecar(){this.inicio>=0||(this.inicio=performance.now(),y(this))}girar(e){this.platinaDe=this.platina,this.platinaPara=e,this.giroInicio=performance.now(),y(this)}quadro(e){let t=this.canvas.getContext(`2d`);if(!t)return!1;let n=this.canvas.getBoundingClientRect(),i=m(),a=Math.max(1,Math.round(n.width*i)),o=Math.max(1,Math.round(n.height*i));this.canvas.width!==a&&(this.canvas.width=a),this.canvas.height!==o&&(this.canvas.height=o);let s=r;this.cresce&&(this.inicio<0?s=0:p.matches||(s=r*x(Math.min(1,(e-this.inicio)/1700))));let c=!1;if(this.giroInicio>=0){let t=p.matches?1:Math.min(1,(e-this.giroInicio)/900);this.platina=this.platinaDe+(this.platinaPara-this.platinaDe)*x(t),c=t<1}this.oficina.dimensionar(a,o,!1);let l=this.oficina.canvas.height;return this.oficina.desenhar({...this.receita,celula:this.receita.celula*Math.min(a,o)},{largura:a,altura:o,tempo:s,platina:this.platina,polarizador:g.polarizador,analisador:g.analisador}),t.drawImage(this.oficina.canvas,0,l-o,a,o,0,0,a,o),this.sujo=!1,this.cresce&&this.inicio>=0&&s<3.2||c}},O=[],k=[];function A(){for(let e of O)e.visivel&&y(e);for(let e of k)e.visivel?y(e):e.sujo=!0}function j(e){let t=(e*180/Math.PI%180+180)%180;g.polarizador=t*Math.PI/180;let n=document.querySelector(`#giro`),r=document.querySelector(`#giro-valor`);n&&(n.value=String(Math.round(t))),r&&(r.textContent=`${Math.round(t)}°`),A()}var M={tinta:[238,240,238],suave:[162,167,171],linha:[35,39,42],acento:[239,124,188]},N={tinta:[11,12,13],suave:[80,85,90],linha:[211,214,210],acento:[29,111,75]},P=(e,t,n)=>`rgb(${e.map((e,r)=>Math.round(e+((t[r]??e)-e)*n)).join(` `)})`;function F(){let e=c(g.analisador),r=f.style;r.setProperty(`--fundo`,P(t,n,e)),r.setProperty(`--tinta`,P(M.tinta,N.tinta,e)),r.setProperty(`--suave`,P(M.suave,N.suave,e)),r.setProperty(`--linha`,P(M.linha,N.linha,e)),r.setProperty(`--acento`,P(M.acento,N.acento,e))}function I(){for(let e of[`--fundo`,`--tinta`,`--suave`,`--linha`,`--acento`])f.style.removeProperty(e)}var L=null;function R(e){f.dataset.theme=e?`light`:`dark`;try{localStorage.setItem(`theme`,e?`light`:`dark`)}catch{}z();let t=g.analisador,n=e?0:Math.PI/2;if(L&&_.delete(L),p.matches||t===n){g.analisador=n,I(),A();return}let r=performance.now();L={quadro(e){let i=Math.min(1,(e-r)/750);return g.analisador=t+(n-t)*S(i),F(),A(),i>=1?(I(),L=null,!1):!0}},y(L)}function z(){let e=h();document.querySelectorAll(`input[name="luz"]`).forEach(t=>{t.checked=t.value===`light`===e})}function B(e){try{return JSON.parse(e.dataset.amostra??``)}catch{return null}}function V(){z(),document.querySelectorAll(`input[name="luz"]`).forEach(e=>{e.addEventListener(`change`,()=>{e.checked&&R(e.value===`light`)})});let e=document.querySelector(`.menu-botao`),t=document.getElementById(`menu`);if(e&&t){let n=()=>{e.setAttribute(`aria-expanded`,`false`),t.hidden=!0};e.addEventListener(`click`,()=>{let n=e.getAttribute(`aria-expanded`)!==`true`;e.setAttribute(`aria-expanded`,String(n)),t.hidden=!n}),t.addEventListener(`click`,e=>{e.target.closest(`a`)&&n()}),document.addEventListener(`keydown`,r=>{r.key===`Escape`&&!t.hidden&&(n(),e.focus())})}let n=document.querySelector(`#giro`);n?.addEventListener(`input`,()=>j(Number(n.value)*Math.PI/180));let r=document.createElement(`canvas`),i=d.criar(r);if(!i){f.classList.add(`sem-gl`);return}let a=new IntersectionObserver(e=>{for(let t of e){let e=t.target.__alvo;e&&(e.visivel=t.isIntersecting,t.isIntersecting&&(e instanceof D?(e.cresce&&e.comecar(),e.sujo&&y(e)):(e.comecar(),y(e))))}},{rootMargin:`120px 0px`}),o=document.querySelector(`.heroi`),s=document.querySelector(`.contato`),c=Array.from(document.querySelectorAll(`.topo [data-clareira]`));for(let[e,t]of[[o,!0],[s,!1]]){if(!e)continue;let n=e.querySelector(`canvas.campo`),r=B(e);if(!n||!r)continue;let i=d.criar(n);if(!i)continue;let o=new T(e,n,i,{receita:r,celula:t?e=>Math.min(190,Math.max(104,e*.12)):e=>Math.min(230,Math.max(120,e*.15)),duracao:t?2300:2e3,glifo:t?e.querySelector(`.cristal`):null,...t?{extras:c,alturaJanela:!0}:{}});o.medir(),O.push(o);let s=e.getBoundingClientRect();s.bottom>0&&s.top<window.innerHeight&&(o.visivel=!0,o.comecar()),e.__alvo=o,a.observe(e)}document.querySelectorAll(`canvas[data-amostra]`).forEach(e=>{let t=B(e);if(!t)return;let n=new D(e,t,i,t.modo!==2);k.push(n),e.__alvo=n,a.observe(e);let r=e.closest(`[data-platina]`);if(r){let e=Number(r.dataset.platina)||45,t=0,i=()=>{t+=1,n.girar(t*e*Math.PI/180),r.style.setProperty(`--giro`,`${t*e}deg`)};r.addEventListener(`pointerenter`,i),r.addEventListener(`focusin`,i)}});let l=window.innerWidth,u=0;window.addEventListener(`resize`,()=>{window.clearTimeout(u),u=window.setTimeout(()=>{if(window.innerWidth!==l){l=window.innerWidth;for(let e of O)e.medir(),y(e);A()}},180)})}async function H(){try{await document.fonts.ready}catch{}V()}H();