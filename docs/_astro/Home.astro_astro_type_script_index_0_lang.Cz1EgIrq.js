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
`;function a(e){let t=e.trim().replace(`#`,``),n=t.length===3?[...t].map(e=>e+e).join(``):t,r=Number.parseInt(n,16);return Number.isNaN(r)?[.7,1,.23]:[(r>>16&255)/255,(r>>8&255)/255,(r&255)/255]}var o=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n];function s(e){let t=e;return()=>(t=(t*1664525+0x3c6ef35f)%4294967296,t/4294967296)}var c={flood:()=>{},destroy:()=>{}};function l(e,l,u={}){let d=e.getContext(`webgl`,{premultipliedAlpha:!0,antialias:!1,alpha:!0});if(!d)return c;let f=(e,t)=>{let n=d.createShader(e);return n?(d.shaderSource(n,t),d.compileShader(n),d.getShaderParameter(n,d.COMPILE_STATUS)?n:(console.warn(`[gosma]`,d.getShaderInfoLog(n)),null)):null},p=f(d.VERTEX_SHADER,r),m=f(d.FRAGMENT_SHADER,i),h=d.createProgram();if(!p||!m||!h||(d.attachShader(h,p),d.attachShader(h,m),d.linkProgram(h),!d.getProgramParameter(h,d.LINK_STATUS)))return c;d.useProgram(h);let g=d.createBuffer();d.bindBuffer(d.ARRAY_BUFFER,g),d.bufferData(d.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),d.STATIC_DRAW);let _=d.getAttribLocation(h,`aPos`);d.enableVertexAttribArray(_),d.vertexAttribPointer(_,2,d.FLOAT,!1,0,0);let v=e=>d.getUniformLocation(h,e),y=v(`uRes`),b=v(`uDpr`),ee=v(`uBalls`),te=v(`uHoles`),ne=v(`uFloor`),re=v(`uTime`),ie=v(`uGosma`),ae=v(`uInk`),oe=v(`uHole`),se=v(`uShine`),x=matchMedia(`(prefers-reduced-motion: reduce)`).matches,S=new Float32Array(72),C=new Float32Array(24),w=0,T=0,E=1,D=0,O=0,k=0,A=0,j=[],M=[],N=[],P={x:0,y:0,inside:!1,r:0};function F(){let e=getComputedStyle(document.documentElement),t=a(e.getPropertyValue(`--gosma`));d.uniform3fv(ie,t),d.uniform3fv(ae,a(e.getPropertyValue(`--ink`))),d.uniform3fv(oe,a(e.getPropertyValue(`--surface`))),d.uniform3fv(se,o(t,[1,1,1],.62))}function I(){let t=e.getBoundingClientRect();if(w=Math.max(1,t.width),T=Math.max(1,t.height),E=Math.min(window.devicePixelRatio||1,w<700?1.5:1.25),e.width=Math.round(w*E),e.height=Math.round(T*E),d.viewport(0,0,e.width,e.height),d.uniform2f(y,w,T),d.uniform1f(b,E),u.restEl){let e=u.restEl.getBoundingClientRect().bottom-t.top;O=Math.min(T-70,Math.max(T*.5,e+100))}else O=T*(u.rest??.6);D=L(),A=Math.max(0,O-Math.min(130,T*.16));let r=s(7),i=Math.max(4,Math.min(9,Math.round(w/160))),a=Math.min(1,Math.max(.62,w/1200));j=Array.from({length:i},(e,t)=>{let n=(t+.5)/i*w+(r()-.5)*(w/i)*.6,o=(30+r()*30)*a;return{x:n,y:D+o,vx:0,vy:0,r:o,x0:n,phase:r()*Math.PI*2,period:9+r()*8,rise:(D-A-o)*(.55+r()*.45)}}),N=Array.from({length:n},()=>({x:r()*w,y:O+20+r()*(T-O),r:(4+r()*6)*a,speed:14+r()*22}))}function L(){let e=k*k*(3-2*k);return O-e*(O+160)}function R(e,t){let n=.5-.5*Math.cos(t/e.period*Math.PI*2+e.phase);return D+e.r*.7-e.rise*n**1.6}function ce(e,t){D+=(L()-D)*Math.min(1,t*9);for(let n of j){let r=n.x0+Math.sin(e*.25+n.phase)*36,i=R(n,e),a=(r-n.x)*5-n.vx*3.6,o=(i-n.y)*5-n.vy*3.6;if(P.r>1){let e=P.x-n.x,t=P.y-n.y,r=Math.hypot(e,t);if(r<200){let n=(1-r/200)*14;a+=e*n,o+=t*n}}n.vx+=a*t,n.vy+=o*t,n.x+=n.vx*t,n.y+=n.vy*t}for(let e=M.length-1;e>=0;e--){let n=M[e];n.vy+=1300*t,n.x+=n.vx*t,n.y+=n.vy*t,n.vy>0&&n.y>D+n.r*1.5&&M.splice(e,1)}for(let n of N)n.y-=n.speed*t,n.x+=Math.sin(e*1.7+n.r)*6*t,n.y<Math.max(D,-n.r*2)+n.r+8&&(n.y=T+n.r,n.x=Math.random()*w);let n=P.inside?1-(D-P.y)/150:0,r=Math.max(0,Math.min(1,n))*Math.min(30,14+w/90);P.r+=(r-P.r)*Math.min(1,t*8)}function le(e){S.fill(0);let n=0,r=(e,r,i)=>{n>=t||i<=.5||(S[n*3]=e,S[n*3+1]=r,S[n*3+2]=i,n++)};for(let e of j)r(e.x,e.y,e.r);P.r>.5&&r(P.x,P.y,P.r);for(let e of M)r(e.x,e.y,e.r);C.fill(0),N.forEach((e,t)=>{C[t*3]=e.x,C[t*3+1]=e.y,C[t*3+2]=e.r}),d.uniform3fv(ee,S),d.uniform3fv(te,C),d.uniform1f(ne,D),d.uniform1f(re,e)}function z(e){le(e),d.clearColor(0,0,0,0),d.clear(d.COLOR_BUFFER_BIT),d.drawArrays(d.TRIANGLES,0,3)}function B(){let e=3.2;for(let t of j)t.x=t.x0,t.y=R(t,e);z(e)}F(),I(),l.classList.add(`gosma-live`);let V=0,H=!1,U=!0,W=performance.now(),G=W,K=e=>{let t=Math.min(1/30,(e-W)/1e3);W=e;let n=(e-G)/1e3;ce(n,t),z(n),V=requestAnimationFrame(K)},q=()=>{x||H||!U||document.hidden||(H=!0,W=performance.now(),V=requestAnimationFrame(K))},J=()=>{H=!1,cancelAnimationFrame(V)};x?B():q();let ue=()=>{let e=(performance.now()-G)/1e3;D=L();for(let t of j)t.x=t.x0,t.y=R(t,e),t.vx=0,t.vy=0;M.length=0},Y=new IntersectionObserver(([e])=>{let t=U;U=!!e?.isIntersecting,U&&!t&&!x&&ue(),U?q():J()});Y.observe(e);let X=()=>document.hidden?J():q();document.addEventListener(`visibilitychange`,X);let Z=new ResizeObserver(()=>{I(),(x||!H)&&B()});Z.observe(e),u.restEl&&Z.observe(u.restEl);let Q=new MutationObserver(()=>{F(),(x||!H)&&B()});Q.observe(document.documentElement,{attributes:!0,attributeFilter:[`data-theme`]});let $=t=>{let n=e.getBoundingClientRect();return{x:t.clientX-n.left,y:t.clientY-n.top,rect:n}},de=e=>{let{x:t,y:n,rect:r}=$(e);P.x=t,P.y=n,P.inside=t>=0&&t<=r.width&&n>=0&&n<=r.height},fe=()=>{P.inside=!1},pe=e=>{if(e.target?.closest(`a, button`))return;let{x:t,y:n,rect:r}=$(e);if(t<0||t>r.width||n<0||n>r.height)return;let i=Math.min(1,Math.max(.6,w/1200)),a=Math.min(1,Math.max(.65,D/360));for(let e=0;e<7&&M.length<14;e++)M.push({x:t+(Math.random()-.5)*40,y:D-6,vx:(Math.random()-.5)*460,vy:-(460+Math.random()*420)*a,r:(8+Math.random()*11)*i})};x||(l.addEventListener(`pointermove`,de,{passive:!0}),l.addEventListener(`pointerleave`,fe),l.addEventListener(`pointerdown`,pe));let me=e=>{e.preventDefault(),J(),l.classList.remove(`gosma-live`)};return e.addEventListener(`webglcontextlost`,me),{flood(e){k=Math.max(0,Math.min(1,e))},destroy:()=>{J(),Y.disconnect(),Z.disconnect(),Q.disconnect(),document.removeEventListener(`visibilitychange`,X),l.removeEventListener(`pointermove`,de),l.removeEventListener(`pointerleave`,fe),l.removeEventListener(`pointerdown`,pe),e.removeEventListener(`webglcontextlost`,me)}}}var u=matchMedia(`(prefers-reduced-motion: reduce)`).matches,d=document.documentElement,f=(e,t=0,n=1)=>Math.max(t,Math.min(n,e));function p(){let e=document.querySelector(`[data-reator]`),t=document.querySelector(`[data-reator-palco]`),n=document.querySelector(`[data-reator-gosma]`),r=document.querySelector(`[data-reator-texto]`);if(!e||!t||!n||!r)return;let i=l(n,t,{restEl:r});if(u)return;let a=0,o=()=>{a=0;let t=e.offsetHeight-innerHeight,n=f(((t>0?f(-e.getBoundingClientRect().top/t):0)-.05)/.8);i.flood(n),e.style.setProperty(`--p`,n.toFixed(3))},s=()=>{a||=requestAnimationFrame(o)};addEventListener(`scroll`,s,{passive:!0}),addEventListener(`resize`,s),o()}function m(){let e=document.querySelector(`[data-poca]`),t=document.querySelector(`[data-poca-gosma]`),n=document.querySelector(`[data-poca-texto]`);e&&t&&n&&l(t,e,{restEl:n})}function h(){let e=document.querySelector(`[data-barra]`),t=document.querySelector(`[data-sentinela]`);e&&t&&new IntersectionObserver(([t])=>{e.classList.toggle(`is-rolada`,!t?.isIntersecting)}).observe(t)}function g(){let e=[...document.querySelectorAll(`[data-revela]`)];if(u||!(`IntersectionObserver`in window)){e.forEach(e=>e.classList.add(`is-in`));return}let t=new IntersectionObserver(e=>{for(let n of e)n.isIntersecting&&(n.target.classList.add(`is-in`),t.unobserve(n.target))},{rootMargin:`0px 0px -12% 0px`});e.forEach(e=>t.observe(e))}function _(){let e=document.querySelector(`[data-bomba]`),t=document.querySelector(`[data-bum]`),n=document.querySelector(`[data-placar]`),r=e?.closest(`section`);if(!e||!t||!n||!r)return;let i=`f2g-explosoes`,a=0;try{a=Number(localStorage.getItem(i))||0}catch{}let o=()=>{n.textContent=a===0?`Você ainda não explodiu nada por aqui.`:`Você já explodiu este frasco ${a} ${a===1?`vez`:`vezes`}.`};o();let s=!1;t.addEventListener(`click`,()=>{if(s)return;s=!0,a+=1;try{localStorage.setItem(i,String(a))}catch{}o(),e.classList.remove(`is-volta`),e.classList.add(`is-bum`),u||r.classList.add(`is-tremendo`);let t=u?1400:1500;setTimeout(()=>{r.classList.remove(`is-tremendo`),e.classList.remove(`is-bum`),e.classList.add(`is-volta`)},t),setTimeout(()=>{e.classList.remove(`is-volta`),s=!1},t+(u?0:700))})}function v(){let e=document.querySelector(`[data-tema]`);if(!e)return;let t=()=>{let t=d.dataset.theme===`light`;e.setAttribute(`aria-label`,(t?e.dataset.labelDark:e.dataset.labelLight)??``)};e.addEventListener(`click`,()=>{let e=d.dataset.theme===`light`?`dark`:`light`;d.dataset.theme=e;try{localStorage.setItem(`theme`,e)}catch{}t()}),t(),document.querySelectorAll(`[data-idioma]`).forEach(e=>{e.addEventListener(`click`,()=>{try{localStorage.setItem(`lang`,e.dataset.idioma??`pt`)}catch{}})})}function y(){let e=document.querySelector(`[data-menu-botao]`),t=document.querySelector(`[data-menu]`);if(!e||!t)return;let n=null,r=()=>e.getAttribute(`aria-expanded`)===`true`,i=r=>{t.hidden=!r,e.setAttribute(`aria-expanded`,String(r)),e.setAttribute(`aria-label`,(r?e.dataset.labelClose:e.dataset.labelOpen)??``),d.classList.toggle(`f2g-menu-aberto`,r),r?(n=document.activeElement,t.querySelector(`a`)?.focus()):(n??e).focus()};e.addEventListener(`click`,()=>i(!r())),t.addEventListener(`click`,e=>{e.target?.closest(`a`)&&i(!1)}),document.addEventListener(`keydown`,n=>{if(!r())return;if(n.key===`Escape`){i(!1);return}if(n.key!==`Tab`)return;let a=[e,...t.querySelectorAll(`a, button`)],o=a[0],s=a[a.length-1];n.shiftKey&&document.activeElement===o?(n.preventDefault(),s?.focus()):!n.shiftKey&&document.activeElement===s&&(n.preventDefault(),o?.focus())}),matchMedia(`(min-width: 900px)`).addEventListener(`change`,e=>{e.matches&&r()&&i(!1)})}function b(){e(),p(),m(),h(),g(),_(),v(),y()}b();