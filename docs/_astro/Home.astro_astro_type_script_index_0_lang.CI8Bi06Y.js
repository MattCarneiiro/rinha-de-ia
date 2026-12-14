import{t as e}from"./animations.C9rwsm9U.js";var t=24,n=8,r=`
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`,i=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;                 // tamanho do canvas em px CSS
uniform float uDpr;
uniform vec3 uBalls[${t}];  // x, y (px CSS, y para baixo), raio
uniform vec3 uHoles[${n}];  // bolhas-furo dentro do tanque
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
  for (int i = 0; i < ${t}; i++) {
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
  for (int i = 0; i < ${n}; i++) {
    vec3 h = uHoles[i];
    if (h.z <= 0.0) continue;
    float dh = h.z - length(p - h.xy);
    float hole = smoothstep(-aa, aa, dh) * smoothstep(h.z + 2.0 - aa, h.z + 2.0 + aa, s.x);
    c = mix(c, uHole, hole);
  }

  col = mix(col, vec4(c, 1.0), outer);
  gl_FragColor = col;
}
`;function a(e){let t=e.trim().replace(`#`,``),n=t.length===3?[...t].map(e=>e+e).join(``):t,r=Number.parseInt(n,16);return Number.isNaN(r)?[.7,1,.23]:[(r>>16&255)/255,(r>>8&255)/255,(r&255)/255]}var o=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n];function ee(e){let t=e;return()=>(t=(t*1664525+0x3c6ef35f)%4294967296,t/4294967296)}function s(e,s,c){let l=e.getContext(`webgl`,{premultipliedAlpha:!0,antialias:!1,alpha:!0});if(!l)return()=>{};let u=(e,t)=>{let n=l.createShader(e);return n?(l.shaderSource(n,t),l.compileShader(n),l.getShaderParameter(n,l.COMPILE_STATUS)?n:(console.warn(`[gosma]`,l.getShaderInfoLog(n)),null)):null},d=u(l.VERTEX_SHADER,r),f=u(l.FRAGMENT_SHADER,i),p=l.createProgram();if(!d||!f||!p||(l.attachShader(p,d),l.attachShader(p,f),l.linkProgram(p),!l.getProgramParameter(p,l.LINK_STATUS)))return()=>{};l.useProgram(p);let m=l.createBuffer();l.bindBuffer(l.ARRAY_BUFFER,m),l.bufferData(l.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),l.STATIC_DRAW);let h=l.getAttribLocation(p,`aPos`);l.enableVertexAttribArray(h),l.vertexAttribPointer(h,2,l.FLOAT,!1,0,0);let g=e=>l.getUniformLocation(p,e),_=g(`uRes`),v=g(`uDpr`),y=g(`uBalls`),b=g(`uHoles`),x=g(`uFloor`),S=g(`uTime`),C=g(`uGosma`),w=g(`uInk`),te=g(`uHole`),ne=g(`uShine`),T=matchMedia(`(prefers-reduced-motion: reduce)`).matches,E=new Float32Array(72),D=new Float32Array(24),O=0,k=0,A=1,j=0,M=0,N=[],P=[],F=[],I={x:0,y:0,inside:!1,r:0};function L(){let e=getComputedStyle(document.documentElement),t=a(e.getPropertyValue(`--gosma`));l.uniform3fv(C,t),l.uniform3fv(w,a(e.getPropertyValue(`--ink`))),l.uniform3fv(te,a(e.getPropertyValue(`--surface`))),l.uniform3fv(ne,o(t,[1,1,1],.62))}function R(){let t=e.getBoundingClientRect();O=Math.max(1,t.width),k=Math.max(1,t.height),A=Math.min(window.devicePixelRatio||1,O<700?1.5:1.25),e.width=Math.round(O*A),e.height=Math.round(k*A),l.viewport(0,0,e.width,e.height),l.uniform2f(_,O,k),l.uniform1f(v,A);let r=c.getBoundingClientRect(),i=r.top-t.top;j=i+r.height*.4,M=Math.max(0,i-36);let a=ee(7),o=Math.max(4,Math.min(9,Math.round(O/160))),s=Math.min(1,Math.max(.62,O/1200));N=Array.from({length:o},(e,t)=>{let n=(t+.5)/o*O+(a()-.5)*(O/o)*.6,r=(30+a()*30)*s;return{x:n,y:j+r,vx:0,vy:0,r,x0:n,phase:a()*Math.PI*2,period:9+a()*8,rise:(j-M-r)*(.55+a()*.45)}}),F=Array.from({length:Math.min(n,o)},()=>({x:a()*O,y:j+20+a()*(k-j),r:(4+a()*6)*s,speed:14+a()*22}))}function z(e,t){let n=.5-.5*Math.cos(t/e.period*Math.PI*2+e.phase);return j+e.r*.7-e.rise*n**1.6}function re(e,t){for(let n of N){let r=n.x0+Math.sin(e*.25+n.phase)*36,i=z(n,e),a=(r-n.x)*5-n.vx*3.6,o=(i-n.y)*5-n.vy*3.6;if(I.r>1){let e=I.x-n.x,t=I.y-n.y,r=Math.hypot(e,t);if(r<200){let n=(1-r/200)*14;a+=e*n,o+=t*n}}n.vx+=a*t,n.vy+=o*t,n.x+=n.vx*t,n.y+=n.vy*t}for(let e=P.length-1;e>=0;e--){let n=P[e];n.vy+=1300*t,n.x+=n.vx*t,n.y+=n.vy*t,n.vy>0&&n.y>j+n.r*1.5&&P.splice(e,1)}for(let n of F)n.y-=n.speed*t,n.x+=Math.sin(e*1.7+n.r)*6*t,n.y<j+n.r+8&&(n.y=k+n.r,n.x=Math.random()*O);let n=I.inside?1-(j-I.y)/150:0,r=Math.max(0,Math.min(1,n))*Math.min(30,14+O/90);I.r+=(r-I.r)*Math.min(1,t*8)}function ie(e){E.fill(0);let n=0,r=(e,r,i)=>{n>=t||i<=.5||(E[n*3]=e,E[n*3+1]=r,E[n*3+2]=i,n++)};for(let e of N)r(e.x,e.y,e.r);I.r>.5&&r(I.x,I.y,I.r);for(let e of P)r(e.x,e.y,e.r);D.fill(0),F.forEach((e,t)=>{D[t*3]=e.x,D[t*3+1]=e.y,D[t*3+2]=e.r}),l.uniform3fv(y,E),l.uniform3fv(b,D),l.uniform1f(x,j),l.uniform1f(S,e)}function B(e){ie(e),l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT),l.drawArrays(l.TRIANGLES,0,3)}function V(){let e=3.2;for(let t of N)t.x=t.x0,t.y=z(t,e);B(e)}L(),R(),s.classList.add(`gosma-live`);let H=0,U=!1,W=!0,G=performance.now(),ae=G,K=e=>{let t=Math.min(1/30,(e-G)/1e3);G=e;let n=(e-ae)/1e3;re(n,t),B(n),H=requestAnimationFrame(K)},q=()=>{T||U||!W||document.hidden||(U=!0,G=performance.now(),H=requestAnimationFrame(K))},J=()=>{U=!1,cancelAnimationFrame(H)};T?V():q();let Y=new IntersectionObserver(([e])=>{W=!!e?.isIntersecting,W?q():J()});Y.observe(e);let X=()=>document.hidden?J():q();document.addEventListener(`visibilitychange`,X);let Z=new ResizeObserver(()=>{R(),(T||!U)&&V()});Z.observe(e);let Q=new MutationObserver(()=>{L(),(T||!U)&&V()});Q.observe(document.documentElement,{attributes:!0,attributeFilter:[`data-theme`]});let $=t=>{let n=e.getBoundingClientRect();return{x:t.clientX-n.left,y:t.clientY-n.top,rect:n}},oe=e=>{let{x:t,y:n,rect:r}=$(e);I.x=t,I.y=n,I.inside=t>=0&&t<=r.width&&n>=0&&n<=r.height},se=()=>{I.inside=!1},ce=e=>{if(e.target?.closest(`a, button`))return;let{x:t,y:n,rect:r}=$(e);if(t<0||t>r.width||n<0||n>r.height)return;let i=Math.min(1,Math.max(.6,O/1200)),a=Math.min(1,Math.max(.65,j/360));for(let e=0;e<7&&P.length<14;e++)P.push({x:t+(Math.random()-.5)*40,y:j-6,vx:(Math.random()-.5)*460,vy:-(460+Math.random()*420)*a,r:(8+Math.random()*11)*i})};T||(s.addEventListener(`pointermove`,oe,{passive:!0}),s.addEventListener(`pointerleave`,se),s.addEventListener(`pointerdown`,ce));let le=e=>{e.preventDefault(),J(),s.classList.remove(`gosma-live`)};return e.addEventListener(`webglcontextlost`,le),()=>{J(),Y.disconnect(),Z.disconnect(),Q.disconnect(),document.removeEventListener(`visibilitychange`,X),s.removeEventListener(`pointermove`,oe),s.removeEventListener(`pointerleave`,se),s.removeEventListener(`pointerdown`,ce),e.removeEventListener(`webglcontextlost`,le)}}var c=matchMedia(`(prefers-reduced-motion: reduce)`).matches,l=document.documentElement;e();var u=document.querySelector(`[data-gosma-host]`),d=document.querySelector(`[data-gosma]`),f=document.querySelector(`[data-gosma-stage]`);u&&d&&f&&s(d,u,f);var p=document.querySelector(`[data-barra]`),m=document.querySelector(`[data-sentinela]`);p&&m&&new IntersectionObserver(([e])=>{p.classList.toggle(`is-rolada`,!e?.isIntersecting)}).observe(m);var h=[...document.querySelectorAll(`[data-revela]`)];if(c||!(`IntersectionObserver`in window))h.forEach(e=>e.classList.add(`is-in`));else{let e=new IntersectionObserver(t=>{for(let n of t)n.isIntersecting&&(n.target.classList.add(`is-in`),e.unobserve(n.target))},{rootMargin:`0px 0px -12% 0px`});h.forEach(t=>e.observe(t))}var g=document.querySelector(`[data-tema]`),_=()=>{if(!g)return;let e=l.dataset.theme===`light`;g.setAttribute(`aria-label`,(e?g.dataset.labelDark:g.dataset.labelLight)??``)};g?.addEventListener(`click`,()=>{let e=l.dataset.theme===`light`?`dark`:`light`;l.dataset.theme=e;try{localStorage.setItem(`theme`,e)}catch{}_()}),_(),document.querySelectorAll(`[data-idioma]`).forEach(e=>{e.addEventListener(`click`,()=>{try{localStorage.setItem(`lang`,e.dataset.idioma??`pt`)}catch{}})});var v=document.querySelector(`[data-menu-botao]`),y=document.querySelector(`[data-menu]`),b=null,x=()=>v?.getAttribute(`aria-expanded`)===`true`,S=e=>{v&&y&&(y.hidden=!e,v.setAttribute(`aria-expanded`,String(e)),v.setAttribute(`aria-label`,(e?v.dataset.labelClose:v.dataset.labelOpen)??``),l.classList.toggle(`g4-menu-aberto`,e),e?(b=document.activeElement,y.querySelector(`a`)?.focus()):(b??v).focus())};v?.addEventListener(`click`,()=>S(!x())),y?.addEventListener(`click`,e=>{e.target?.closest(`a`)&&S(!1)}),document.addEventListener(`keydown`,e=>{if(!x()||!v||!y)return;if(e.key===`Escape`){S(!1);return}if(e.key!==`Tab`)return;let t=[v,...y.querySelectorAll(`a, button`)],n=t[0],r=t[t.length-1];e.shiftKey&&document.activeElement===n?(e.preventDefault(),r?.focus()):!e.shiftKey&&document.activeElement===r&&(e.preventDefault(),n?.focus())}),matchMedia(`(min-width: 860px)`).addEventListener(`change`,e=>{e.matches&&x()&&S(!1)});var C=document.querySelector(`[data-cracha]`),w=document.querySelector(`[data-cracha-zona]`);if(C&&w&&!c){let e=0,t=0,n=0,r=null,i=0,a=r=>{let o=Math.min(1/30,(r-i)/1e3);i=r,t+=(-38*e-2.6*t)*o,e=Math.max(-16,Math.min(16,e+t*o)),C.style.rotate=`${e.toFixed(2)}deg`,Math.abs(e)>.04||Math.abs(t)>.04?n=requestAnimationFrame(a):(C.style.rotate=``,e=0,t=0,n=0)},o=e=>{t=Math.max(-120,Math.min(120,t+e)),n||=(i=performance.now(),requestAnimationFrame(a))};w.addEventListener(`pointermove`,e=>{r!==null&&o((e.clientX-r)*1.6),r=e.clientX}),w.addEventListener(`pointerleave`,()=>{r=null}),w.addEventListener(`pointerdown`,()=>o(Math.random()>.5?70:-70))}