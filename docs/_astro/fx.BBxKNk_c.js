var e=`1.0.0`,t=typeof window<`u`&&typeof document<`u`,n={maxDpr:1.75,maxLive:14,forceFallback:!1,forceWebGL1:!1,clock:null,adaptive:!0,base:null},r=(e,t,n)=>Math.min(n,Math.max(t,e)),i=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,a=e=>e<=.0031308?e*12.92:1.055*e**(1/2.4)-.055;function o(e){let t=String(e).trim().replace(/^#/,``);(t.length===3||t.length===4)&&(t=t.split(``).map(e=>e+e).join(``));let n=parseInt(t.slice(0,6),16);if(!Number.isFinite(n))throw Error(`fx: not a hex colour: ${e}`);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}function s(e){return`#`+e.slice(0,3).map(e=>Math.round(r(e,0,1)*255).toString(16).padStart(2,`0`)).join(``)}function c(e){return Array.isArray(e)||ArrayBuffer.isView(e)?[e[0],e[1],e[2]]:o(e)}function l(e){let[t,n,r]=e.map(i),a=Math.cbrt(.4122214708*t+.5363325363*n+.0514459929*r),o=Math.cbrt(.2119034982*t+.6806995451*n+.1073969566*r),s=Math.cbrt(.0883024619*t+.2817188376*n+.6299787005*r);return[.2104542553*a+.793617785*o-.0040720468*s,1.9779984951*a-2.428592205*o+.4505937099*s,.0259040371*a+.7827717662*o-.808675766*s]}function u([e,t,n]){let r=(e+.3963377774*t+.2158037573*n)**3,i=(e-.1055613458*t-.0638541728*n)**3,a=(e-.0894841775*t-1.291485548*n)**3;return[4.0767416621*r-3.3077115913*i+.2309699292*a,-1.2684380046*r+2.6097574011*i-.3413193965*a,-.0041960863*r-.7034186147*i+1.707614701*a]}var d=e=>e.every(e=>e>=-1e-4&&e<=1.0001);function f(e){let t=u(e);if(!d(t)){let[n,i,a]=[r(e[0],0,1),e[1],e[2]],o=0,s=1;for(let e=0;e<18;e++){let e=(o+s)/2;d(u([n,i*e,a*e]))?o=e:s=e}t=u([n,i*o,a*o])}return t.map(e=>a(r(e,0,1)))}var p=e=>l(c(e)),m=e=>s(f(e));function h(e){let[t,n,r]=p(e);return[t,Math.hypot(n,r),(Math.atan2(r,n)*180/Math.PI+360)%360]}function g([e,t,n]){let r=n*Math.PI/180;return m([e,t*Math.cos(r),t*Math.sin(r)])}function _(e){let[t,n,r]=c(e).map(i);return .2126*t+.7152*n+.0722*r}var v={rgb:c,hex:e=>s(c(e)),lab:p,fromLab:m,lch:h,fromLch:g,mix(e,t,n=.5){let r=p(e),i=p(t);return m(r.map((e,t)=>e+(i[t]-e)*n))},lighten(e,t=.08){let[n,i,a]=p(e);return m([r(n+t,0,1),i,a])},darken(e,t=.08){return v.lighten(e,-t)},saturate(e,t=1.2){let[n,r,i]=h(e);return g([n,r*t,i])},adjust(e,{l:t=0,c:n=1,h:i=0}={}){let[a,o,s]=h(e);return g([r(a+t,0,1),o*n,(s+i+360)%360])},withLightness(e,t){let[,n,i]=h(e);return g([r(t,0,1),n,i])},luminance:_,contrast(e,t){let n=_(e),r=_(t);return(Math.max(n,r)+.05)/(Math.min(n,r)+.05)},isDark:e=>p(e)[0]<.6,chroma:e=>h(e)[1],hueDistance(e,t){let n=h(e),r=h(t);if(n[1]<.03||r[1]<.03)return 0;let i=Math.abs(n[2]-r[2])%360;return i>180?360-i:i},readable(e,...t){return t.reduce((t,n)=>v.contrast(e,n)>v.contrast(e,t)?n:t)},vec3:e=>c(e),labVec:e=>p(e)},y={bg:`#ffffff`,surface:`#f4f4f4`,ink:`#111111`,muted:`#6b6b6b`,accent:`#1a4be0`,accentInk:`#ffffff`};function b(e){e||={};let t=v.hex(e.bg||e.paper||y.bg),n=v.hex(e.ink||e.text||(v.isDark(t)?`#f2f2f2`:`#111111`));return{bg:t,surface:v.hex(e.surface||v.mix(t,n,.05)),ink:n,muted:v.hex(e.muted||v.mix(n,t,.45)),accent:v.hex(e.accent||n),accentInk:v.hex(e.accentInk||e[`accent-ink`]||t)}}function x(e){let[t,n]=h(b(e).bg);return n>.07?`colour`:t<.55?`dark`:`light`}var S=null;function C(e){if(e=(e||``).trim(),!e)return null;if(/^#[0-9a-f]{3,8}$/i.test(e))return v.hex(e);if(!t)return null;S||=document.createElement(`canvas`).getContext(`2d`,{willReadFrequently:!0}),S.canvas.width=S.canvas.height=1,S.clearRect(0,0,1,1),S.fillStyle=`#000`,S.fillStyle=e,S.fillRect(0,0,1,1);let n=S.getImageData(0,0,1,1).data;return s([n[0]/255,n[1]/255,n[2]/255])}function w(e){if(!t)return b();let n=getComputedStyle(e||document.documentElement),r=(...e)=>{for(let t of e){let e=C(n.getPropertyValue(t));if(e)return e}};return b({bg:r(`--fx-bg`,`--bg`,`--paper`),surface:r(`--fx-surface`,`--surface`),ink:r(`--fx-ink`,`--ink`,`--text`),muted:r(`--fx-muted`,`--muted`),accent:r(`--fx-accent`,`--accent`),accentInk:r(`--fx-accent-ink`,`--accent-ink`)})}function T(e){if(typeof e==`number`&&Number.isFinite(e))return Math.abs(Math.floor(e))%1e4;let t=0x811c9dc5;for(let n of String(e??``))t^=n.charCodeAt(0),t=Math.imul(t,16777619);return(t>>>0)%1e4}function E(e){let t=T(e)*0x9e3779b1>>>0||1;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function D(e,t){let n={};for(let[r,i]of Object.entries(e||{})){let e=t&&t[r]!=null&&t[r]!==``?Number(t[r]):i.default;Number.isFinite(e)||(e=i.default),i.min!=null&&(e=Math.max(i.min,e)),i.max!=null&&(e=Math.min(i.max,e)),i.step&&(e=Math.round((e-(i.min||0))/i.step)*i.step+(i.min||0)),n[r]=+e.toFixed(6)}return n}var O=[[.18,.78],[.82,.78],[.18,.22],[.82,.22],[.5,.85],[.5,.15],[.12,.5],[.88,.5],[.5,.5]],k={orbX:[.3,.7],orbY:[.35,.65],originX:[.05,.95],x:[.25,.75],splitX:[.25,.75],splitY:[.3,.7]},A={ridgeline:{focus:[.4,.6]},"gradient-mesh":{angle:[-60,60]},"silk-folds":{angle:[-60,60]},"line-engraving":{angle:[0,180]},"halftone-screen":{angle:[15,75]},"painterly-landscape":{horizon:[.4,.5],hillY:[.04,.22]}};function j(e,t,n){let r=e.params||{},i={...t||{}},a=e=>i[e]!=null&&i[e]!==``,o=E(`compose:${e.id}:${n}`);if(r.calmX&&r.calmY&&!a(`calmX`)&&!a(`calmY`)){let[e,t]=O[Math.floor(o()*O.length)];i.calmX=Math.min(1,Math.max(0,e+(o()-.5)*.08)),i.calmY=Math.min(1,Math.max(0,t+(o()-.5)*.08))}let s={...k,...A[e.id]||{}};for(let[e,[t,n]]of Object.entries(s))r[e]&&!a(e)&&(i[e]=t+o()*(n-t));return i}function M(e=.08,t=.85){return`url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${t}' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 ${e*2.2} 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`.replace(/"/g,`'`).replace(/</g,`%3C`).replace(/>/g,`%3E`).replace(/ /g,`%20`)}")`}function ee(e,{at:t=`78% 18%`,tint:n=.32}={}){let r=b(e),i=v.mix(r.bg,r.accent,n),a=v.mix(r.bg,r.ink,v.isDark(r.bg)?.1:.06);return`${M(v.isDark(r.bg)?.05:.07)}, radial-gradient(70% 90% at ${t}, ${i}, transparent 72%), radial-gradient(80% 100% at 12% 96%, ${a}, transparent 70%), ${r.bg}`}var N=new Set,P=t&&window.matchMedia?window.matchMedia(`(prefers-reduced-motion: reduce)`):null;function te(e,{draw:r,still:i=3,fps:a=60,rootMargin:o=`12% 0px`,onShow:s,onHide:c,idle:l}={}){if(!t)throw Error(`fx.lifecycle needs a browser`);let u=!1,d=!1,f=!1,p=0,m=0,h=1e9,g=0,_=()=>!!(P&&P.matches),v=()=>n.clock==null?_()?i:g:+n.clock,y=()=>!f&&!u&&d&&!document.hidden&&n.clock==null&&!_()&&!(l&&l()),b=1/Math.max(1,a)-.004;function x(e){if(p=0,!y())return;let t=m?Math.min((e-m)/1e3,.1):0;m=e,g+=t,h+=t,(t===0||a>=60||h>=b)&&(r(g,h>1e8?0:h),h=0),p=requestAnimationFrame(x)}function S(){f||(y()?p||=(m=0,requestAnimationFrame(x)):(p&&=(cancelAnimationFrame(p),0),d&&!document.hidden&&r(v(),0)))}let C=new IntersectionObserver(e=>{let t=e[e.length-1],n=d;d=t.isIntersecting,d&&!n&&s&&s(),!d&&n&&c&&c(),S()},{rootMargin:o});C.observe(e);let w=()=>S();document.addEventListener(`visibilitychange`,w),P&&P.addEventListener?.(`change`,w);let T={sync:S,pause(){u=!0,S()},resume(){u=!1,S()},redraw(){d&&!f&&r(v(),0)},destroy(){f=!0,p&&cancelAnimationFrame(p),C.disconnect(),document.removeEventListener(`visibilitychange`,w),P&&P.removeEventListener?.(`change`,w),N.delete(T)},get time(){return v()},get visible(){return d},get running(){return y()}};return N.add(T),T}function F(e){n.clock=e==null||e===``?null:+e;for(let e of N)e.sync()}var I=`
#if __VERSION__ >= 300
out vec4 fxColor;
uint fx_u32(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
// integer hash of a lattice point (p is floored), 0..1
float fx_hash(vec2 p) {
  uvec2 q = uvec2(ivec2(floor(p)) + ivec2(8192));
  return float(fx_u32(q.x + fx_u32(q.y + fx_u32(uint(u_seed) + 1u)))) * (1.0 / 4294967295.0);
}
#else
#define fxColor gl_FragColor
#define texture texture2D
// float-only scramble (no sine, so no streaks on GPUs with coarse sin); repeats every 1024 cells
float fx_hash(vec2 p) {
  p = mod(floor(p), 1024.0);
  vec3 q = fract(vec3(p.x, p.y, p.x + p.y) * vec3(0.1031, 0.11369, 0.13787) + fract(u_seed * 0.00731));
  q += dot(q, q.yzx + 31.32);
  return fract((q.x + q.y) * q.z);
}
#endif
const float FX_TAU = 6.28318530718;
vec2 fx_hash2(vec2 p) { return vec2(fx_hash(p), fx_hash(p + vec2(37.0, 91.0))); }
// value noise, 0..1
float fx_vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = fx_hash(i), b = fx_hash(i + vec2(1.0, 0.0)), c = fx_hash(i + vec2(0.0, 1.0)), d = fx_hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
// gradient noise, about -0.7..0.7, smooth (quintic)
vec2 fx_grad(vec2 i) { float a = fx_hash(i) * FX_TAU; return vec2(cos(a), sin(a)); }
float fx_noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(fx_grad(i), f);
  float b = dot(fx_grad(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(fx_grad(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(fx_grad(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
// three octaves of gradient noise, about -0.8..0.8
float fx_fbm(vec2 p) {
  float s = fx_noise(p);
  p = mat2(1.6, 1.2, -1.2, 1.6) * p + 11.3;
  s += 0.5 * fx_noise(p);
  p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.7;
  s += 0.25 * fx_noise(p);
  return s / 1.2;
}
// interleaved gradient noise of a pixel, 0..1 (cheap, blue-ish)
float fx_ign(vec2 px) { return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715)))); }
// film grain for this pixel, triangular -1..1; frame changes the pattern
float fx_grain(vec2 px, float frame) {
  vec2 o = vec2(frame * 41.0, frame * 73.0);
  return fx_hash(px + o) + fx_hash(px + o + vec2(1913.0, 2741.0)) - 1.0;
}
// ordered dither threshold of an 8x8 Bayer matrix, 0..1 (px in cells)
float fx_bayer2(vec2 a) { a = floor(a); return fract(a.x * 0.5 + a.y * a.y * 0.75); }
float fx_bayer4(vec2 a) { return fx_bayer2(0.5 * a) * 0.25 + fx_bayer2(a); }
float fx_bayer(vec2 a) { return fx_bayer4(0.5 * a) * 0.25 + fx_bayer2(a); }
// colour spaces: sRGB <-> linear <-> OKLab
vec3 fx_lin(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 fx_srgb(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec3 fx_oklab(vec3 srgb) {
  vec3 c = fx_lin(srgb);
  vec3 lms = vec3(dot(c, vec3(0.4122214708, 0.5363325363, 0.0514459929)),
                  dot(c, vec3(0.2119034982, 0.6806995451, 0.1073969566)),
                  dot(c, vec3(0.0883024619, 0.2817188376, 0.6299787005)));
  lms = pow(max(lms, vec3(0.0)), vec3(1.0 / 3.0));
  return vec3(dot(lms, vec3(0.2104542553, 0.7936177850, -0.0040720468)),
              dot(lms, vec3(1.9779984951, -2.4285922050, 0.4505937099)),
              dot(lms, vec3(0.0259040371, 0.7827717662, -0.8086757660)));
}
vec3 fx_rgb(vec3 lab) {
  vec3 lms = vec3(lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z,
                  lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z,
                  lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z);
  lms = lms * lms * lms;
  vec3 c = vec3(dot(lms, vec3(4.0767416621, -3.3077115913, 0.2309699292)),
                dot(lms, vec3(-1.2684380046, 2.6097574011, -0.3413193965)),
                dot(lms, vec3(-0.0041960863, -0.7034186147, 1.7076147010)));
  return fx_srgb(c);
}
// perceptual mix of two sRGB colours
vec3 fx_mix(vec3 a, vec3 b, float t) { return fx_rgb(mix(fx_oklab(a), fx_oklab(b), t)); }
// add triangular dither of one 8-bit step: removes banding from smooth gradients
vec3 fx_dither(vec3 c) {
  float n = fx_hash(gl_FragCoord.xy + vec2(3.0, 7.0)) + fx_ign(gl_FragCoord.xy) - 1.0;
  return c + n / 255.0;
}
// 0..1 coordinates, y down (CSS-like), and centred coordinates scaled by height
vec2 fx_uv() { return vec2(gl_FragCoord.x / u_res.x, 1.0 - gl_FragCoord.y / u_res.y); }
vec2 fx_p() { return (gl_FragCoord.xy - 0.5 * u_res) / u_res.y; }
// soft calm area: 1 at 'at' (uv, y down), 0 beyond radius r (in height units)
float fx_calm(vec2 uv, vec2 at, float r) {
  vec2 d = (uv - at) * vec2(u_res.x / u_res.y, 1.0);
  return 1.0 - smoothstep(r * 0.35, r, length(d));
}
`;function L(e){if(typeof e==`number`||typeof e==`boolean`)return`float`;let t=e&&e.length;if(t>=1&&t<=4)return[`float`,`vec2`,`vec3`,`vec4`][t-1];throw Error(`fx: uniform values must be numbers or arrays of 2 to 4 numbers`)}var ne=`#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`,re=`attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`,ie=[`u_time`,`u_res`,`u_seed`,`u_dpr`,`u_mouse`,`u_c0`,`u_c1`,`u_c2`,`u_c3`,`u_c4`,`u_c5`],ae=[`bg`,`surface`,`ink`,`muted`,`accent`,`accentInk`];function oe(e,t,n){let r=e?`#version 300 es
`:``;r+=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`,r+=`uniform float u_time;
uniform vec2 u_res;
uniform float u_seed;
uniform float u_dpr;
uniform vec3 u_mouse;
`,r+=`uniform vec3 u_c0, u_c1, u_c2, u_c3, u_c4, u_c5;
`;for(let e of t)r+=`uniform float u_${e};\n`;for(let[e,t]of Object.entries(n))r+=`uniform ${L(t)} ${e};\n`;return r}function se(e,t,n,r){let i=e.createShader(t);if(e.shaderSource(i,n),e.compileShader(i),!e.getShaderParameter(i,e.COMPILE_STATUS)&&!e.isContextLost()){let t=e.getShaderInfoLog(i);throw e.deleteShader(i),Error(`fx: ${r} shader did not compile\n${t}`)}return i}var R=null;function ce(){if(R==null){R=!1;try{let e=window.WebGLRenderingContext&&(document.createElement(`canvas`).getContext(`webgl2`)||document.createElement(`canvas`).getContext(`webgl`));e&&(R=!0,e.getExtension(`WEBGL_lose_context`)?.loseContext())}catch{}}return R}var z=()=>typeof window<`u`&&window.__tpGl||0,B=()=>typeof window<`u`&&window.__tpGlMax||4,V=e=>{typeof window<`u`&&(window.__tpGl=Math.max(0,z()+e))},H=new class extends Set{add(e){return this.has(e)||V(1),super.add(e)}delete(e){let t=super.delete(e);return t&&V(-1),t}clear(){V(-this.size),super.clear()}},le=()=>Math.min(n.maxLive,B()-Math.max(0,z()-H.size));function ue(e,t=0){if(H.size+t<=le())return;let n=[...H].filter(t=>t!==e&&!t.visible).sort((e,t)=>e.seen-t.seen);for(let e of n){if(H.size+t<=le())break;e.release()}}function U(e){return ue(e,1),H.add(e),()=>H.delete(e)}function de(e,t){let n=getComputedStyle(e);n.position===`static`&&(e.style.position=`relative`),n.isolation!==`isolate`&&(e.style.isolation=`isolate`);let r=n.backgroundColor;return e.dataset.fxOwnBg||!r||r===`transparent`||/rgba\(.*,\s*0\)$/.test(r)?(e.style.backgroundColor=t.bg,e.dataset.fxOwnBg=`1`,!0):!1}function W(e,i){if(!t)throw Error(`fx.shader needs a browser`);let a=i.schema||{},o=Object.keys(a),s=D(a,i.params),c=b(i.palette),l=T(i.seed??1),u=!!i.crisp,d=i.maxDpr??n.maxDpr,f=null,p=null,m=!1,h=null,g=null,_={},y=!1,S=!0,C=0,w=0,O=1,k=1,A=!0,j=!1,M=!1,N={},P=[0,0,0],F=[0,0,0],L={n:0,sum:0,warm:0},R=de(e,c),z=()=>({params:s,palette:c,seed:l,rng:E(l),dpr:O*(u?1:k),width:C,height:w,kind:x(c),color:v}),B=()=>{N=i.uniforms&&i.uniforms(z())||{},A=!0};B();let V=Object.keys(N);function U(t){M=!0;let n=i.fallback?i.fallback(z()):ee(c);e.style.background=n,e.dataset.fxFallback=t,$.sync()}function W(){if(H.delete(Q),p&&!p.isContextLost())try{h&&p.deleteProgram(h),g&&p.deleteBuffer(g),p.getExtension(`WEBGL_lose_context`)?.loseContext()}catch{}f&&f.remove(),f=p=h=g=null,_={},j=!1}function G(){if(M)return;if(n.forceFallback)return U(`forced`);if(ue(Q,1),H.size+1>le())return U(`gl-budget`);f=document.createElement(`canvas`),f.className=`fx-canvas`,f.setAttribute(`aria-hidden`,`true`),Object.assign(f.style,{position:`absolute`,inset:`0`,width:`100%`,height:`100%`,display:`block`,zIndex:`-1`,pointerEvents:`none`,opacity:`0`,transition:`opacity .5s ease`,borderRadius:`inherit`,imageRendering:u?`pixelated`:`auto`});let t={alpha:!!i.alpha,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!1,powerPreference:`default`};if(p=n.forceWebGL1?null:f.getContext(`webgl2`,t),m=!!p,p||=f.getContext(`webgl`,t)||f.getContext(`experimental-webgl`,t),!p)return f=null,U(`no-webgl`);try{let e=oe(m,o,N)+I+`
#line 1
`+i.frag,t=se(p,p.VERTEX_SHADER,m?ne:re,`vertex`),n=se(p,p.FRAGMENT_SHADER,e,`fragment`);if(h=p.createProgram(),p.attachShader(h,t),p.attachShader(h,n),p.bindAttribLocation(h,0,`a_pos`),p.linkProgram(h),p.deleteShader(t),p.deleteShader(n),!p.getProgramParameter(h,p.LINK_STATUS)&&!p.isContextLost())throw Error(`fx: link failed
`+p.getProgramInfoLog(h))}catch(e){return console.error(e.message),W(),U(`shader-error`)}g=p.createBuffer(),p.bindBuffer(p.ARRAY_BUFFER,g),p.bufferData(p.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),p.STATIC_DRAW),p.enableVertexAttribArray(0),p.vertexAttribPointer(0,2,p.FLOAT,!1,0,0);for(let e of[...ie,...o.map(e=>`u_`+e),...V])_[e]=p.getUniformLocation(h,e);let r=f;f.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),f===r&&(y=!0,setTimeout(()=>{f===r&&(W(),S=!0,y=!1,$.visible&&(G(),Y(!0)))},60))}),e.insertBefore(f,e.firstChild),y=!1,S=!1,A=!0,H.add(Q),ue(Q)}function K(e,t){let n=_[e];n&&(typeof t==`number`||typeof t==`boolean`?p.uniform1f(n,+t):t.length===2?p.uniform2f(n,t[0],t[1]):t.length===3?p.uniform3f(n,t[0],t[1],t[2]):t.length===4&&p.uniform4f(n,t[0],t[1],t[2],t[3]))}function q(e,t){if(!M){if(S){if(!$.visible)return;G(),Y(!1)}if(p&&!y&&h){if(Q.seen=performance.now(),i.pointer&&t>0){let e=1-Math.exp(-t*7);for(let t=0;t<3;t++)P[t]+=(F[t]-P[t])*e}if(p.viewport(0,0,f.width,f.height),p.useProgram(h),A){ae.forEach((e,t)=>K(`u_c`+t,v.vec3(c[e])));for(let e of o)K(`u_`+e,s[e]);for(let e of V)N[e]!=null&&K(e,N[e]);K(`u_seed`,l),A=!1}K(`u_time`,e),K(`u_res`,[f.width,f.height]),K(`u_dpr`,O*(u?1:k)),K(`u_mouse`,[P[0]*f.width,(1-P[1])*f.height,P[2]]),p.drawArrays(p.TRIANGLES,0,3),j||(j=!0,f.style.opacity=`1`),n.adaptive&&!u&&t>0&&$.running&&J(t)}}}function J(e){if(L.warm<60){L.warm++;return}if(L.n++,L.sum+=e,L.n<90)return;let t=L.sum/L.n;L.n=L.sum=0,t>Math.max(1/42,1.4/Math.min(60,Math.max(1,i.fps??60)))&&k>.55&&(k=Math.max(.5,k*.82),Y(!1))}function Y(t){if(M){let t=e.clientWidth,n=e.clientHeight;(t!==C||n!==w)&&(C=t,w=n,U(e.dataset.fxFallback||`fallback`));return}if(!f)return;let n=e.clientWidth,r=e.clientHeight;C=n,w=r,O=Math.min(window.devicePixelRatio||1,d);let a=u?1:k,o=Math.max(1,Math.round(n*O*a)),s=Math.max(1,Math.round(r*O*a));(f.width!==o||f.height!==s)&&(f.width=o,f.height=s,i.uniforms&&B(),A=!0),t!==!1&&$.redraw()}let X=t=>{let n=e.getBoundingClientRect();F[0]=r((t.clientX-n.left)/n.width,0,1),F[1]=r((t.clientY-n.top)/n.height,0,1),F[2]=1,P[2]===0&&(P[0]=F[0],P[1]=F[1])},Z=()=>{F[2]=0},Q={seen:0,get visible(){return $.visible},release(){f&&!S&&(W(),S=!0)}},$=te(e,{draw:q,still:i.still??3,fps:i.fps??60,idle:()=>M,onShow(){Q.seen=performance.now(),S&&!M&&(G(),Y(!1))}});(n.forceFallback||!ce())&&G();let fe=new ResizeObserver(()=>Y(!0));return fe.observe(e),Y(!1),i.pointer&&(e.addEventListener(`pointermove`,X,{passive:!0}),e.addEventListener(`pointerleave`,Z,{passive:!0})),{pause:()=>$.pause(),resume:()=>$.resume(),redraw:()=>$.redraw(),set(t){return s=D(a,{...s,...t}),B(),M&&U(e.dataset.fxFallback||`fallback`),$.redraw(),s},setPalette(t){c=b(t),R&&(e.style.backgroundColor=c.bg),B(),M&&U(e.dataset.fxFallback||`fallback`),$.redraw()},destroy(){$.destroy(),fe.disconnect(),e.removeEventListener(`pointermove`,X),e.removeEventListener(`pointerleave`,Z),W(),M&&(e.style.background=``,delete e.dataset.fxFallback),R&&(e.style.backgroundColor=c.bg)},get canvas(){return f},get info(){return{webgl:p?m?2:1:0,fallback:M?e.dataset.fxFallback:null,scale:k,dpr:O,size:f?[f.width,f.height]:null,running:$.running}}}}var G=new Map,K=new Map;function q(e){if(!e||!e.id||typeof e.mount!=`function`)throw Error(`fx: an effect needs id and mount()`);return G.set(e.id,e),e}function J(e){if(G.has(e))return Promise.resolve(G.get(e));if(!/^[a-z0-9][a-z0-9-]*$/.test(e))return Promise.reject(Error(`fx: bad effect id "${e}"`));if(!K.has(e)){let t=n.base||new URL(`./`,``+import.meta.url).href;K.set(e,import(new URL(`${e}/effect.js`,t).href).then(e=>q(e.default)))}return K.get(e)}async function Y(e,t,{palette:n,params:r,seed:i}={}){let a=typeof t==`string`?await J(t):t;e.__fx&&e.__fx.destroy();let o=b(n||w(e)),s=i==null||i===``?Math.floor(Math.random()*1e4):i,c=D(a.params,j(a,r,s)),l=a.mount(e,{palette:o,params:c,seed:s}),u={id:a.id,effect:a,el:e,seed:s,params:c,palette:o,pause:()=>l.pause(),resume:()=>l.resume(),destroy(){l.destroy(),e.__fx===u&&delete e.__fx,e.removeAttribute(`data-fx-mounted`)},set(t){return l.set?(u.params=l.set(D(a.params,{...u.params,...t}))||D(a.params,{...u.params,...t}),u):Y(e,a,{palette:u.palette,params:{...u.params,...t},seed:s})},setPalette(t){let n=b({...u.palette,...t});return l.setPalette?(l.setPalette(n),u.palette=n,u):Y(e,a,{palette:n,params:u.params,seed:s})},get info(){return l.info||null}};return e.__fx=u,e.setAttribute(`data-fx-mounted`,a.id),u}function X(e){if(!e)return null;try{return JSON.parse(e)}catch{return console.warn(`fx: bad JSON in data attribute`,e),null}}async function Z(e,n){if(!t)return[];e||=document;let r=[...e.querySelectorAll(`[data-fx]`)];return e.matches&&e.matches(`[data-fx]`)&&r.unshift(e),Promise.all(r.filter(e=>!e.__fx).map(e=>{let t=n?b(n):w(e),r=X(e.dataset.fxPalette);return r&&(t=b({...t,...r})),Y(e,e.dataset.fx,{palette:t,params:X(e.dataset.fxParams),seed:e.dataset.fxSeed}).catch(t=>(console.warn(`fx: ${e.dataset.fx}:`,t),null))}))}function Q(e){if(t)for(let t of(e||document).querySelectorAll(`[data-fx-mounted]`))t.__fx?.destroy()}var $=e=>e.__fx||null;if(t&&document.querySelector(`script[data-fx-auto]`)){let e=()=>Z(document);document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,e,{once:!0}):e()}var fe={VERSION:e,config:n,color:v,normalizePalette:b,paletteKind:x,readPalette:w,hashSeed:T,rng:E,resolveParams:D,compose:j,grainCSS:M,fallbackCSS:ee,lifecycle:te,setClock:F,GLSL_LIB:I,shader:W,glBudget:U,register:q,load:J,mount:Y,mountAll:Z,unmountAll:Q,get:$};export{I as GLSL_LIB,e as VERSION,v as color,j as compose,n as config,fe as default,ee as fallbackCSS,$ as get,U as glBudget,M as grainCSS,T as hashSeed,te as lifecycle,J as load,Y as mount,Z as mountAll,b as normalizePalette,x as paletteKind,w as readPalette,q as register,D as resolveParams,E as rng,F as setClock,W as shader,Q as unmountAll};