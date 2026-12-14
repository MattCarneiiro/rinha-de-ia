import{color as e,fallbackCSS as t,shader as n}from"./fx.BBxKNk_c.js";var r={speed:{default:.5,min:0,max:2,step:.01},softness:{default:.45,min:0,max:1,step:.01},warp:{default:.6,min:0,max:1,step:.01},grain:{default:.6,min:0,max:1,step:.01},scatter:{default:.5,min:0,max:1,step:.01},tint:{default:.5,min:0,max:1,step:.01},contrast:{default:.55,min:0,max:1,step:.01},calm:{default:.5,min:0,max:1,step:.01},calmX:{default:.25,min:0,max:1,step:.01},calmY:{default:.7,min:0,max:1,step:.01},grainMotion:{default:1,min:0,max:1,step:1}},i=`
float blobW(vec2 p, vec4 b, float t) {
  vec2 c = b.xy + 0.13 * vec2(sin(t + b.w), cos(t * 0.83 + b.w * 1.7));
  float r = length(p - c) / (b.z * (0.6 + 0.7 * u_softness));
  // flat core, then an edge from firm (exponent 6) to soft (exponent 2)
  return exp(-pow(r, 6.0 - 4.0 * u_softness) * 1.2);
}

// grainy dissolve in weight space: a blend weight is pushed up or down by this grain's own random
// value, most in the middle of a transition and not at all in flat areas, so colours meet in a fine
// stipple (the printed, sprayed edge) instead of a smooth fade
float dissolve(float w, float z) {
  return clamp(w + z * u_dissolve * 4.0 * w * (1.0 - w), 0.0, 1.0);
}

void main() {
  vec2 uv = fx_uv();
  vec2 p = fx_p();
  float t = u_time * u_speed * 0.12 + u_seed * 0.37;

  // grains are one CSS pixel (whole device pixels), so the texture looks the same at any DPR
  float gc = max(1.0, floor(u_dpr + 0.5));
  vec2 gp = floor(gl_FragCoord.xy / gc);
  float z = fx_hash(gp + vec2(17.0, 3.0)) + fx_hash(gp + vec2(511.0, 97.0)) - 1.0;

  // slow organic bend of the whole field
  vec2 q = p * 1.1 + u_seed * 0.0123;
  vec2 w = vec2(fx_noise(q + vec2(0.0, t * 0.9)), fx_noise(q * 1.1 + vec2(5.2, 1.3) - vec2(t * 0.7, 0.0)));
  p += w * 0.5 * u_warp;

  // tonal ramp: near colour at the calm side, far colour across the frame
  float s = dot(p - u_calmP, u_dir) / u_span;
  s += 0.22 * fx_noise(p * 1.6 + vec2(t * 0.5, 3.1));
  vec3 col = mix(u_kNear, u_kFar, dissolve(smoothstep(-0.1, 0.75, s), z));

  // blobs, painted in OKLab; each blob takes a different slice of the grain's randomness
  col = mix(col, u_k1, dissolve(blobW(p, u_b1, t), fract(z * 7.31 + 0.5) * 2.0 - 1.0));
  col = mix(col, u_k2, dissolve(blobW(p, u_b2, t * 0.9), fract(z * 3.17 + 0.25) * 2.0 - 1.0));
  col = mix(col, u_k0, dissolve(blobW(p, u_b0, t * 1.1), z));

  // calm area for text
  float m = fx_calm(uv, vec2(u_calmX, u_calmY), 0.35 + 0.4 * u_calm) * u_calm;
  col = mix(col, u_kNear, m);

  // film grain on lightness (24 frames a second when it moves)
  float frame = u_grainMotion > 0.5 ? floor(u_time * 24.0) : 0.0;
  // softer near pure white and black, where clipped grain reads as dirt
  float amp = u_grainAmp * u_grain * (1.0 - 0.6 * smoothstep(0.86, 1.0, col.x)) * (1.0 - 0.5 * smoothstep(0.22, 0.0, col.x));
  col.x += fx_grain(gp, frame) * amp;

  fxColor = vec4(fx_dither(fx_rgb(col)), 1.0);
}
`;function a(t,n,r){let{bg:i,surface:a,ink:o,accent:s}=t,c=n.contrast,l=n.tint,u=e.chroma(i)<.035||e.hueDistance(i,s)<55?s:e.withLightness(e.saturate(i,1.1),e.lab(s)[0]),[d]=e.lab(i),[f]=e.lab(o),p=f>d?-1:1,m=e.saturate(e.lighten(i,p*(.012+.03*c)),1.1);if(r===`dark`)return{grain:.04,near:m,far:e.mix(i,a,.7+.3*c),k:[e.mix(i,u,.28+.45*l),e.mix(i,u,.1+.2*l),e.lighten(e.mix(a,u,.08+.1*l),.015+.04*c)]};if(r===`colour`)return{grain:.05,near:m,far:e.lighten(i,-p*(.04+.08*c)),k:[e.mix(i,u,.25+.45*l),e.mix(i,o,.06+.1*c),e.saturate(e.lighten(i,p*(.035+.06*c)),1.08)]};let h=e.mix(o,u,.45+.55*l);return{grain:.06,near:m,far:e.saturate(e.mix(i,h,.08+.14*c),1.15),k:[e.saturate(e.mix(i,u,.22+.5*l),1.25),e.saturate(e.lighten(e.mix(i,u,.1),.03),1.3),e.saturate(e.mix(i,h,.3+.35*c),1.4)]}}function o({palette:t,params:n,rng:r,kind:i,width:o,height:s}){let c=r,l=a(t,n,i),u=o&&s?o/s:4/3,d=[(n.calmX-.5)*u,.5-n.calmY],f=[[-u/2,-.5],[u/2,-.5],[-u/2,.5],[u/2,.5]].reduce((e,t)=>Math.hypot(t[0]-d[0],t[1]-d[1])>Math.hypot(e[0]-d[0],e[1]-d[1])?t:e),p=Math.max(.3,Math.hypot(f[0]-d[0],f[1]-d[1])),m=[(f[0]-d[0])/p,(f[1]-d[1])/p],h=[-m[1],m[0]],g=(e,t)=>[Math.max(-u/2+.12,Math.min(u/2-.12,d[0]+m[0]*p*e+h[0]*t)),Math.max(-.38,Math.min(.38,d[1]+m[1]*p*e+h[1]*t))],_=c()<.5?-1:1,v=g(.7+.2*c(),_*(.05+.2*c())),y=g(.3+.2*c(),-_*(.2+.25*c())),b=g(.6+.3*c(),-_*(.15+.3*c())),x={u_kNear:e.labVec(l.near),u_kFar:e.labVec(l.far),u_grainAmp:l.grain,u_dissolve:.36*n.scatter,u_calmP:d,u_dir:m,u_span:p,u_b0:[...v,.38+.12*c(),c()*6.283],u_b1:[...y,.36+.12*c(),c()*6.283],u_b2:[...b,.3+.12*c(),c()*6.283]};return l.k.forEach((t,n)=>{x[`u_k`+n]=e.labVec(t)}),x}var s={id:`grain-gradient`,name:`Grain gradient`,family:`grain`,params:r,mount(e,{palette:s,params:c,seed:l}){return n(e,{frag:i,schema:r,params:c,palette:s,seed:l,uniforms:o,still:4,fallback:({palette:e,params:n,kind:r})=>{let i=a(e,n,r).k;return t({...e,accent:i[0]},{at:`${(1-n.calmX)*100}% ${(1-n.calmY)*100}%`,tint:1})}})}};export{s as default};