/* Кімната в розділі «Як я працюю»: стіна проходить шлях від замірів до готового розпису.
   Кадри прораховані в Blender (Cycles, скани Poly Haven, CC0); тут WebGL2 складає їх за прокруткою,
   кладе ескіз і розпис на стіну з її справжнім світлом і рухає камеру за картою глибини. */
(() => {
  "use strict";
  const DIR = "room/", W = 4.51, H = 2.9, PW = 8.9, PH = PW / 1.5, X0 = -5.35, Z1 = 1.3 + PH / 2, CX = .42, CZ = 1.42, FD = 6.5;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };

  const VS = `#version 300 es
out vec2 vQ;uniform vec4 uV;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(p*2.-1.,0,1);vQ=uV.xy+vec2(p.x,1.-p.y)*uV.zw;}`;
  const FS = `#version 300 es
precision highp float;in vec2 vQ;out vec4 o;
uniform sampler2D tA,tB,tFl,tS,tS2,tSa,tBk,tI,tW,tD,tDs,tK,tM,tT,tG;
uniform vec3 uO;uniform vec4 uBx,uFb,uFl,uWa,uWb,uK,uD;uniform float uVs[6],uDr[6];uniform float uN,uBk;
const vec2 PL=vec2(${PW.toFixed(1)},${PH.toFixed(5)}),C=vec2(${((CX - X0) / PW).toFixed(6)},${((Z1 - CZ) / PH).toFixed(6)});
vec2 rp(vec2 Q,float d){return C+uO.xy*d+(Q-C-uO.xy)*(6.5-uO.z*d)/(6.5-uO.z);}
// тонмап AgX, підігнаний до рендера, та обернений до нього
const mat3 A1=mat3(.7431,.0776,.0716,.1984,.7851,.1253,.0585,.1374,.8031),A2=mat3(1.3109,-.0881,-.1070,-.2389,1.1640,-.1707,-.0721,-.0760,1.2777);
const mat3 I1=mat3(1.385641,-0.118576,-0.105036,-0.343429,1.338867,-0.178272,-0.042178,-0.220425,1.283326),I2=mat3(0.778504,0.063736,0.073710,0.167686,0.880395,0.131663,0.053905,0.055964,0.794647);
const float a0=.670047,a1=1.584589,a3=.9973318,ac=1.0623917;
vec3 fwd(vec3 x){vec3 t=log2(max(A1*x,1e-6));return A2*(a3*pow(1.+exp(-(a0*t+a1)),vec3(-ac)));}
vec3 inv(vec3 y){vec3 s=clamp(I2*y/a3,1e-4,.9992);vec3 t=(-log(pow(s,vec3(-1./ac))-1.)-a1)/a0;return max(I1*exp2(t),0.);}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 mx2(vec3 a,vec3 b,float t){return sqrt(mix(a*a,b*b,t));}
void main(){
  vec2 gx=dFdx(vQ),gy=dFdy(vQ),P=vQ,R=vQ,V=vQ;
  for(int i=0;i<4;i++){P=rp(vQ,texture(tD,P).r);R=rp(vQ,texture(tDs,R).r*4.);if(uBk>0.)V=rp(vQ,texture(tDs,V).g*4.);}
  vec3 c=textureGrad(tA,P,gx,gy).rgb,b=textureGrad(tB,P,gx,gy).rgb;
  // полотно або килим: розкочується рулоном
  if(uFl.z>0.){
    vec2 f=(P-uFb.xy)/(uFb.zw-uFb.xy),e=smoothstep(vec2(0),vec2(.02,.03),f)*smoothstep(vec2(0),vec2(.02,.03),1.-f);
    float zm=${Z1.toFixed(5)}-P.y*PL.y,Y=9.23/max(1.42-zm,.2),X=.42+(P.x*PL.x-5.77)*Y/6.5,t=(X-uFl.x)/.11,ins=e.x*e.y;
    vec3 k=textureGrad(tFl,f,gx/(uFb.zw-uFb.xy),gy/(uFb.zw-uFb.xy)).rgb;
    c=mx2(c,k,ins*(1.-smoothstep(-.04,.04,t)));
    float yy=6.5-Y,in2=smoothstep(uFl.y,uFl.y+.02,yy)*(1.-smoothstep(uFl.w-.02,uFl.w,yy))*(1.-smoothstep(uFl.z-.25,uFl.z,uFl.x));  // межі рулона вглиб
    float rl=smoothstep(0.,.05,t)*(1.-smoothstep(.95,1.,t)),sh=.42+.58*sin(3.14159*clamp(t*.8+.02,0.,1.));
    c=mix(c,c*(1.-.45*(1.-smoothstep(1.,1.9,t))),in2*step(1.,t));c=mix(c,vec3(.90,.86,.78)*sh,rl*in2);
  }
  vec2 wv=vec2(P.x,clamp(P.y,.004,.996)*.5);
  float w=clamp(dot(texture(tW,wv),uWa)+dot(texture(tW,wv+vec2(0,.5)),uWb),0.,1.);
  c=mx2(c,b,w);
  // стіна
  vec2 q=vec2(P.x*PL.x-5.35+${(W / 2).toFixed(4)},P.y*PL.y-${(Z1 - H).toFixed(5)})/vec2(${W.toFixed(2)},${H.toFixed(2)});
  vec2 px=vec2(length(vec2(gx.x,gy.x)),length(vec2(gx.y,gy.y)))*PL/vec2(${W.toFixed(2)},${H.toFixed(2)});
  vec2 ed=smoothstep(vec2(0),px*1.5,q)*smoothstep(vec2(0),px*1.5,vec2(1.,${(1 - .082 / H).toFixed(5)})-q);
  if(ed.x*ed.y>0.){
    vec2 k=PL/vec2(${W.toFixed(2)},${H.toFixed(2)}),qx=gx*k,qy=gy*k;vec3 L=inv(c),r=vec3(1);
    vec2 ti=vec2(textureLod(tT,vec2(q.x,q.y*.5),0.).r,textureLod(tT,vec2(q.x,q.y*.5+.5),0.).r);
    if(uK.x>0.){float s=1.-smoothstep(uK.x-.06,uK.x,ti.g);r*=mix(1.,textureGrad(tK,q,qx,qy).r,s);}
    float ink=0.;vec3 mu=vec3(1);
    if(uK.y>0.||uK.w>0.){ink=textureGrad(tM,q,qx,qy).r;mu=mix(vec3(.035,.034,.036),vec3(.99,.982,.97),ink);}
    if(uK.z>0.){float on=smoothstep(uK.y+.012,uK.y-.012,q.x)*uK.z;vec3 pj=.42+.94*mix(vec3(.10,.12,.17),vec3(.95,.99,1.07),mu);r*=mix(vec3(1),pj,on);r+=uK.z*step(.001,uK.y)*step(uK.y,.999)*exp(-pow((q.x-uK.y)*4.51/.014,2.))*vec3(.15,.55,1.9);}
    if(uK.w>0.){float kk=uK.w*1.06,pa=smoothstep(ti.r-.004,ti.r+.03,kk),wet=1.-smoothstep(0.,.13,kk-ti.r);r=mix(r,mu*(1.-.16*wet*(1.-ink)-.05*wet),pa);}
    vec3 x=L*r;
    if(uD.y>0.){vec2 m=(q-vec2(.5+${(.155 / W).toFixed(5)},${(1 - 1.13 / H).toFixed(5)}))*vec2(4.51,2.9);float rx=smoothstep(.1,0.,abs(m.x)-uD.y*2.5),ry=smoothstep(.1,0.,abs(m.y)-uD.y*2.);
      float g=(exp(-pow(m.y/.0045,2.))*3.+exp(-abs(m.y)/.022)*.35)*rx+(exp(-pow(m.x/.0045,2.))*3.+exp(-abs(m.x)/.022)*.35)*ry;x+=g*uD.z*vec3(2.6,.10,.07)*(.93+.07*h1(floor(q*900.)));}
    vec3 y=fwd(x);
    if(uD.x>0.){vec2 g=textureGrad(tG,q,qx,qy).rg;float rv=smoothstep(uD.x*1.1,uD.x*1.1-.1,abs(q.x-.5)*1.6*step(q.y,.2)+(1.-q.y)*step(.2,q.y));y=mix(y,vec3(0,.27,.90),max(g.r,g.g)*rv*uD.w);y=mix(y,vec3(1),g.g*rv*uD.w);}
    c=mix(c,y,ed.x*ed.y);
  }
  // предмети
  if(uVs[0]>0.){
    int id=int(texture(tI,R).r*255.+.5);
    for(int i=1;i<6;i++)if(uDr[i]>0.&&uVs[i]>0.){vec2 r=R+vec2(0,uDr[i]);if(int(texture(tI,r).r*255.+.5)==i){id=i;R=r;break;}else if(id==i)id=0;}
    // задній ряд: доки передні предмети не з'явилися, за ними видно цілу шафу чи драбину
    if(uBk>0.){
      int j=int(texture(tI,V).g*255.+.5);
      for(int i=1;i<6;i++)if(uDr[i]>0.&&uVs[i]>0.){vec2 r=V+vec2(0,uDr[i]);if(int(texture(tI,r).g*255.+.5)==i){j=i;V=r;break;}else if(j==i)j=0;}
      vec2 z=(V-uBx.xy)/(uBx.zw-uBx.xy),l=vec2(1,.5)/(uBx.zw-uBx.xy);
      if(j>0&&j!=id&&all(greaterThan(z,vec2(0)))&&all(lessThan(z,vec2(1)))){
        z.y=clamp(z.y,.003,.997)*.5;float a=textureGrad(tBk,z+vec2(0,.5),gx*l,gy*l).r*uVs[min(j,5)];
        if(a>.002)c=mx2(c,textureGrad(tBk,z,gx*l,gy*l).rgb,a);
      }
    }
    vec2 s=(R-uBx.xy)/(uBx.zw-uBx.xy),k=1./(uBx.zw-uBx.xy);
    if(id>0&&all(greaterThan(s,vec2(0)))&&all(lessThan(s,vec2(1)))){
      float a=textureGrad(tSa,s,gx*k,gy*k).r*uVs[min(id,5)];
      if(a>.002){vec3 g=textureGrad(tS,s,gx*k,gy*k).rgb;if(uN>0.)g=mx2(g,textureGrad(tS2,s,gx*k,gy*k).rgb,uN);c=mx2(c,g,a);}
    }
  }
  c=1.-pow(max(1.-c*mix(vec3(1.,1.008,1.03),vec3(1),uN),0.),vec3(mix(1.24,1.06,uN)));
  o=vec4(c+(h1(gl_FragCoord.xy)-.5)/170.,1);
}`;

  /* ---------- розміри на стіні ---------- */
  function dims(lang) {
    const c = document.createElement("canvas"); c.width = 1536; c.height = 988; const g = c.getContext("2d"), px = c.width / W; g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height);
    const f = v => (lang === "en" ? v.toFixed(2) : v.toFixed(2).replace(".", ",")).replace(/0$/, "") + (lang === "uk" ? " м" : " m");
    g.lineWidth = 5; g.strokeStyle = g.fillStyle = "#f00"; const line = (x0, y0, x1, y1) => { const v = x0 === x1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); for (const [x, y, s] of [[x0, y0, 1], [x1, y1, -1]]) { if (v) { g.moveTo(x - 20, y); g.lineTo(x + 20, y); g.moveTo(x - 12, y + 24 * s); g.lineTo(x, y + 3 * s); g.lineTo(x + 12, y + 24 * s); } else { g.moveTo(x, y - 20); g.lineTo(x, y + 20); g.moveTo(x + 24 * s, y - 12); g.lineTo(x + 3 * s, y); g.lineTo(x + 24 * s, y + 12); } } g.stroke(); };
    const y = .24 * px, x = c.width - .30 * px; line(8, y, c.width - 8, y); line(x, y + 40, x, c.height - 36);
    g.font = "600 54px Inter, Figtree, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    for (const [t, cx, cy] of [[f(W), c.width / 2, y], [f(H), x - 62, c.height * .58]]) { const w = g.measureText(t).width + 52; g.fillStyle = "#f00"; g.fillRect(cx - w / 2, cy - 43, w, 86); g.fillStyle = "#0f0"; g.fillText(t, cx, cy + 3); }
    return c;
  }

  /* ---------- камера: p, зсув убік, угору, наїзд (м) ---------- */
  const CAM = [[-.7, .15, .05, 0], [0, .10, .02, .04], [.9, -.06, .0, .22], [1.6, -.12, -.02, .30], [2.4, .08, .05, .08], [3.1, -.02, .0, .34], [3.7, -.12, .0, .22], [4.3, .08, .03, .02], [5.1, -.04, -.01, .16]];
  function camAt(p) { let i = 0; while (i < CAM.length - 2 && p > CAM[i + 1][0]) i++; const a = CAM[i], b = CAM[i + 1], z = CAM[Math.max(0, i - 1)], c = CAM[Math.min(CAM.length - 1, i + 2)], h = b[0] - a[0], t = clamp((p - a[0]) / h), t2 = t * t, t3 = t2 * t;
    return a.map((v, k) => { const m0 = (b[k] - z[k]) / Math.max(.001, b[0] - z[0]) * h, m1 = (c[k] - a[k]) / Math.max(.001, c[0] - a[0]) * h; return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * m1; }); }

  /* ---------- стан сцени за p ---------- */
  function state(p) {
    const s = {}, io = (a, b, c, d) => seg(p, a, b) * (1 - seg(p, c, d));
    s.set = p < 1.965 ? "M" : p < 4.01 ? "T" : "F";
    s.dim = seg(p, -.42, .05); s.dimA = 1 - seg(p, .42, .64); s.beam = seg(p, -.62, -.2); s.beamA = 1 - seg(p, .46, .64);
    s.sk = seg(p, .5, .98) * 1.06; s.vf = seg(p, 1.12, 1.5); s.vz = p > 1.1 ? 1 - seg(p, 1.68, 1.88) : 0;
    s.paint = clamp((p - 2.58) / .94); s.paint = s.paint * (1 + .25 * (1 - s.paint) * s.paint);
    s.M = [1 - seg(p, .66, .84), io(.98, 1.12, 1.8, 1.95), 1 - seg(p, 1.76, 1.92)];
    s.T = [io(2.16, 2.32, 3.66, 3.78), io(2.24, 2.4, 3.6, 3.72), io(2.32, 2.5, 3.54, 3.66)];
    s.F = [[4.4, 4.54], [4.33, 4.47], [4.2, 4.34], [4.28, 4.42], [4.24, 4.38]].map(r => seg(p, ...r));
    s.roll = s.set === "T" ? (p < 3.4 ? seg(p, 1.97, 2.22) : 1 - seg(p, 3.76, 4.0)) : s.set === "F" ? seg(p, 4.02, 4.26) : 0;
    s.g = seg(p, 4.58, 4.92); return s;
  }

  /* ---------- завантаження ---------- */
  async function start({ canvas, getP, lang, onReady, onFail, small }) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" }); if (!gl) throw Error("webgl2");
    const sfx = small ? "_s.webp" : ".webp", N = ["E", "M", "T", "F", "N", "Tr", "Fr", "Ms", "Ts", "Fs", "Ns", "Tb", "Fb", "Ma", "Ta", "Fa", "ink", "sketch", "time"], GR = { Ma: 1, Ta: 1, Fa: 1, ink: 1, sketch: 1, time: 1 }, T = {};
    const get = async n => { const r = await fetch(DIR + n); if (!r.ok || /html/.test(r.headers.get("content-type"))) throw Error(n); return r; };
    const img = async n => createImageBitmap(await (await get(n + sfx)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
    const data = async () => { const b = await new Response((await get("data.bin")).body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))); let o = 8 + n; const r = { meta: h.meta }; for (const [k, s, , l] of h.parts) { r[k] = { s, b, o, l }; o += l + (-l & 7); } return r; };
    const [B, ...im] = await Promise.all([data(), ...N.map(img)]);
    const par = (mn, mg) => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mn); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mg); };
    const tex = (src, one, mip = true) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, one ? gl.R8 : gl.RGBA8, one ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, src); par(mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };
    const raw = (k, i, f, ty, A, flt) => { const d = B[k], t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, i, d.s[1], d.s[0], 0, f, ty, new A(d.b, d.o, d.l / A.BYTES_PER_ELEMENT)); par(flt, flt); return t; };
    for (let i = 0; i < N.length; i++) { T[N[i]] = tex(im[i], GR[N[i]], N[i] !== "time"); im[i].close && im[i].close(); if (i % 3 === 2) await new Promise(r => setTimeout(r)); }
    T.dE = raw("dE", gl.R16F, gl.RED, gl.HALF_FLOAT, Uint16Array, gl.LINEAR);
    for (const k of "MTF") { T["d" + k] = raw("d" + k, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, Uint8Array, gl.LINEAR); T["i" + k] = raw("i" + k, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, Uint8Array, gl.NEAREST); T["w" + k] = raw("w" + k, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, Uint8Array, gl.LINEAR); }
    let curLang = ""; const setDims = () => { const l = lang(); if (l === curLang) return; curLang = l; if (T.dim) gl.deleteTexture(T.dim); T.dim = tex(dims(l)); };
    if (document.fonts && document.fonts.load) await document.fonts.load("600 54px Inter").catch(() => {}); setDims();

    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram(), u = {}; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
    for (let i = 0, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(pr, i).name.replace("[0]", ""); u[a] = gl.getUniformLocation(pr, a); }
    gl.bindVertexArray(gl.createVertexArray()); gl.useProgram(pr); const UN = ["tA", "tB", "tFl", "tS", "tS2", "tSa", "tBk", "tI", "tW", "tD", "tDs", "tK", "tM", "tT", "tG"]; UN.forEach((n, i) => gl.uniform1i(u[n], i));

    let cw = 0, ch = 0, dpr = 1, q = 1;
    const maxQ = () => Math.min(devicePixelRatio || 1, small ? 2 : 1.75);
    function size() { dpr = maxQ() * q; const a = Math.max(2, Math.round(canvas.clientWidth * dpr)), b = Math.max(2, Math.round(canvas.clientHeight * dpr)); if (a !== cw || b !== ch) { canvas.width = cw = a; canvas.height = ch = b; } }

    // полотно й килим: ліва та правà межі, відступ від стіни до ближнього краю (м)
    const FLAT = { T: [-2.1, 2.1, .03, 1.65], F: [-1.52, 1.32, 1.13, 2.87] };
    let mx = 0, my = 0, tx = 0, ty = 0, cur = null, raf = 0, vis = false, dead = false, slow = 0, last = 0, seen = false;
    function draw(p) {
      setDims(); size(); const s = state(p), c = camAt(p), asp = cw / ch, side = innerWidth > 900, k = s.set, night = k === "F" && s.g > 0;
      // кадр: на широкому екрані стіна праворуч від карток, на вузькому — по центру
      const oy = c[3], full = PW * .955, wv0 = Math.min(side ? full : Math.max(4.85, Math.min(7.2, PH * .965 * asp)), full, PH * .965 * asp), wv = wv0 * (FD - oy) / FD, hv = wv / asp, m = .08;
      const cx = clamp(side ? -.165 * wv : -Math.max(0, wv - 4.85) * .4, X0 + wv / 2 + m, X0 + PW - wv / 2 - m), cz = clamp(1.27, Z1 - PH + hv / 2 + m, Z1 - hv / 2 - m), a = side ? 1 : .7;
      gl.viewport(0, 0, cw, ch); gl.useProgram(pr);
      gl.uniform4f(u.uV, (cx - wv / 2 - X0) / PW, (Z1 - cz - hv / 2) / PH, wv / PW, hv / PH);
      gl.uniform3f(u.uO, (c[1] * a + mx * .07) / PW, -(c[2] * a - my * .03) / PH, oy);
      const b = B.meta[k], v = s[k], ch8 = [0, 0, 0, 0, 0, 0, 0, 0]; v.forEach((x, i) => { ch8[i] = x * x; });
      gl.uniform4f(u.uBx, ...b); gl.uniform1fv(u.uVs, [Math.max(...v) > 0 ? 1 : 0, ...v.map(x => Math.min(1, x * 3)), 0, 0, 0].slice(0, 6)); gl.uniform1fv(u.uDr, [0, ...v.map(x => (1 - x) * .2 / PH), 0, 0, 0].slice(0, 6));
      gl.uniform4f(u.uWa, ...(night ? [s.g, s.g, s.g, s.g] : ch8.slice(0, 4))); gl.uniform4f(u.uWb, ...(night ? [s.g, s.g, s.g, s.g] : ch8.slice(4)));
      const fl = FLAT[k], fr = B.meta[k + "r"]; if (fl && s.roll > 0 && !night) { gl.uniform4f(u.uFl, fl[0] - .15 + (fl[1] - fl[0] + .15) * s.roll, fl[2], fl[1] - fl[0] > 0 ? fl[1] + .001 : 0, fl[3]); gl.uniform4f(u.uFb, ...fr); } else gl.uniform4f(u.uFl, 0, 0, 0, 0);
      gl.uniform4f(u.uK, p > 2.9 && s.paint >= 1 ? 0 : s.sk, s.vf, s.vz, s.paint); gl.uniform4f(u.uD, s.dimA > 0 ? s.dim : 0, s.beamA > 0 ? s.beam : 0, s.beamA, s.dimA); gl.uniform1f(u.uN, s.g); gl.uniform1f(u.uBk, T[k + "b"] && Math.max(...v) > 0 && Math.min(...v) < 1 ? 1 : 0);
      [night ? T.F : T.E, night ? T.N : T[k], T[k + "r"] || T.Tr, T[k + "s"], T.Ns, T[k + "a"], T[k + "b"] || T.Tb, T["i" + k], T["w" + k], T.dE, T["d" + k], T.sketch, T.ink, T.time, T.dim].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
    }
    function frame(now) {
      raf = 0; if (dead || !vis) { last = 0; return; }
      const gap = last ? now - last : 16, dt = Math.min(100, gap); last = now; const p = clamp(getP(), -.7, 5.1); if (cur === null) cur = p;
      const k = 1 - Math.exp(-dt / 110), d = p - cur; cur = Math.abs(d) < .0004 ? p : cur + d * k; mx += (tx - mx) * k * .6; my += (ty - my) * k * .6;
      draw(cur); if (!seen) { seen = true; onReady && onReady(); }
      // якщо кадри не встигають — знижуємо роздільність
      if (gap > 30 && gap < 700) { slow += gap > 90 ? 3 : 1; if (slow > 24 && q > .55) { q *= .8; slow = 0; } } else slow = Math.max(0, slow - .5);
      if (Math.abs(p - cur) > .0004 || Math.abs(tx - mx) > .002 || Math.abs(ty - my) > .002) raf = requestAnimationFrame(frame); else last = 0;
    }
    const kick = () => { if (!raf && vis && !dead) raf = requestAnimationFrame(frame); };
    new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; kick(); }, { rootMargin: "10%" }).observe(canvas);
    addEventListener("scroll", kick, { passive: true }); new ResizeObserver(kick).observe(canvas); new MutationObserver(kick).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    if (matchMedia("(hover:hover) and (pointer:fine)").matches) addEventListener("pointermove", e => { tx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1); ty = clamp(e.clientY / innerHeight * 2 - 1, -1, 1); kick(); }, { passive: true });
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); dead = true; onFail && onFail(); });
    vis = true; kick();
    return { draw, state, kick, info: () => ({ q, dpr, cw, ch, cur }) };
  }
  window.Room3D = { start };
})();
