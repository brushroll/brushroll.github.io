/* 3D-кімната в розділі «Як я працюю»: стіна проходить шлях від замірів до готового розпису.
   Моделі та світло запечені в Blender, тут — лише показ у WebGL2, без бібліотек. */
(() => {
  "use strict";
  const DIR = "room/", W = 4.51, H = 2.9, D = 7.4;
  // межі яскравості запечених текстур (pack.py)
  const SC = {w0: 0.88, w1: 0.7461, w2: 0.8357, w3: 2.339, f0: 2.7253, f1: 2.6317, f2: 0.9722, ratio: 1.1, cloth: 2.0739, rug0: 2.3348, rug1: 0.6833, tools: 2.7492, furn0: 2.5639, furn1: 3.0, room0: 3.0, room1: 3.0, room2: 1.9822};
  const PARTS = ["sofa", "chair", "table", "lamp", "plant", "ladder", "platform", "cans", "laser"];
  const PIV = { sofa: [-.35, -.72], chair: [1.43, -1.6], table: [-.07, -1.93], lamp: [-1.86, -.55], plant: [1.88, -.5], ladder: [-1.42, -.83], platform: [1.3, -.62], cans: [-.42, -1.2], laser: [.15, -2.41] };

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
  const pop = (p, a, b) => { const t = clamp((p - a) / (b - a)); if (t <= 0) return 0; if (t >= 1) return 1; const c = 1.15, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };

  /* ---------- шейдери ---------- */
  const VS = `#version 300 es
  layout(location=0) in vec3 aP; layout(location=1) in vec2 aU;
  uniform mat4 uM; uniform vec4 uT; uniform vec4 uR; uniform float uMir; uniform vec2 uSz;
  out vec2 vU; out vec3 vW; out float vS;
  void main(){
    vec3 p=aP*8.; vS=1.;
    if(uR.w>0.){ // рулон: x>фронту намотується на циліндр
      float d=p.x-uR.x, L=max(uR.y-uR.x,.0001);
      if(d>0.){ float r0=.022, R=sqrt(r0*r0+L*uR.w/3.1416), q=sqrt(max(R*R-(R*R-r0*r0)*d/L,0.)), a=d/((R+q)*.5);
        p=vec3(uR.x+q*sin(a),p.y,R-q*cos(a)+p.z*cos(a)*.3+.004); vS=.80+.20*-cos(a)+.0; vS=mix(1.,vS,smoothstep(0.,.05,d)); }
    }
    p.xy=uT.xy+(p.xy-uT.xy)*uT.z; p.z*=uT.z; vW=p; vU=aU; if(uMir>.5)p.z=-p.z;
    gl_Position=uM*vec4(p,1.);
  }`;
  const HEAD = `#version 300 es
  precision highp float; precision highp int; in vec2 vU; in vec3 vW; in float vS; out vec4 o;
  uniform float uMir,uG,uExp;
  vec3 de(vec3 c,float s){return pow(c,vec3(2.2))*s;}
  vec3 agx(vec3 v){
    v=mat3(.842479062,.0423282423,.0423756549,.0784336,.878468636,.0784336,.0792237451,.0791661275,.879142974)*v;
    v=(clamp(log2(max(v,1e-10)),-12.47393,4.026069)+12.47393)/16.5; vec3 a=v*v,b=a*a;
    v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
    float l=dot(v,vec3(.2126,.7152,.0722)); v=pow(max(v,0.),vec3(1.12)); v=l+(v-l)*1.16; v=max(v,0.);
    return mat3(1.196879,-.0528968518,-.0529716355,-.0980208811,1.15190313,-.0980434501,-.0990297441,-.0989611768,1.15107367)*v;}
  float hs(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void fin(vec3 c){ c*=uExp; if(uMir>.5){o=vec4(sqrt(clamp(c/4.,0.,1.)),1.);return;} o=vec4(clamp(agx(c),0.,1.)+(hs(gl_FragCoord.xy)-.5)/255.*1.6,1.); }
  `;
  const RATIO = `uniform sampler2D uRat; uniform vec4 uQ[9]; uniform float uRs;
  float ratio(vec2 w){ float k=1.; for(int i=0;i<9;i++){ vec4 q=uQ[i]; if(q.z<.02)continue; vec2 x=q.xy+(w-q.xy)/q.z; vec2 u=vec2(x.x/${W}+.5,1.+x.y/${D}); if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;
    u=clamp(u,vec2(.004),vec2(.996)); vec2 t=vec2(float(i%3),float(2-i/3)); float r=texture(uRat,(t+u)/3.).r; r=r*r*uRs; k*=mix(1.,r,min(1.,q.z)); } return k; }
  `;
  const FS = {
    atlas: HEAD + `uniform sampler2D uA,uB; uniform vec2 uS; void main(){ vec3 c=de(texture(uA,vU).rgb,uS.x); if(uG>0.)c=mix(c,de(texture(uB,vU).rgb,uS.y),uG); fin(c); }`,
    room: HEAD + `uniform sampler2D uA,uB,uC; uniform vec3 uS; uniform float uPaint; void main(){ vec3 c=de(texture(uA,vU).rgb,uS.x); if(uPaint>0.)c=mix(c,de(texture(uC,vU).rgb,uS.z),uPaint); if(uG>0.)c=mix(c,de(texture(uB,vU).rgb,uS.y),uG); fin(c); }`,
    recv: HEAD + RATIO + `uniform sampler2D uA,uB; uniform vec2 uS; void main(){ vec3 c=de(texture(uA,vU).rgb,uS.x)*ratio(vW.xy); if(uG>0.)c=mix(c,de(texture(uB,vU).rgb,uS.y),uG); fin(c*vS); }`,
    floor: HEAD + RATIO + `uniform sampler2D uA,uL0,uL1,uL2,uRef; uniform vec3 uS; uniform vec3 uEye; uniform float uPaint,uRefl; uniform vec2 uPx;
    void main(){ vec3 a=pow(texture(uA,vU).rgb,vec3(2.2)); vec3 L=mix(de(texture(uL0,vU).rgb,uS.x),de(texture(uL1,vU).rgb,uS.y),uPaint)*ratio(vW.xy);
      if(uG>0.)L=mix(L,de(texture(uL2,vU).rgb,uS.z),uG); vec3 c=a*L;
      if(uRefl>.0){ vec3 v=normalize(uEye-vW); float f=.03+.97*pow(1.-v.z,5.); vec2 s=gl_FragCoord.xy*uPx; float n=(hs(gl_FragCoord.xy+7.)-.5); vec3 r=vec3(0.); float w=0.;
        for(int i=-2;i<=2;i++){ float k=1.-abs(float(i))*.28; vec3 t=textureLod(uRef,s+vec2(n*.004,(float(i)+n)*.011),2.2).rgb; r+=t*t*4.*k; w+=k; }
        c+=r/w*f*(.40+.35*a.r)*uRefl/max(uExp,.01); }
      fin(c); }`,
    wall: HEAD + `uniform sampler2D uL,uMu,uLi,uTi,uDi; uniform vec4 uS,uLw,uK; uniform vec4 uD; uniform vec4 uZ;
    // uK: ескіз, візуалізація (фронт), її сила, фарба · uD: розміри, лазер, x лазера, z лазера
    vec3 lt(vec2 u,int i){ vec2 q=clamp(u,vec2(.002,.003),vec2(.998,.997)); vec2 t=vec2(float(i%2),float(1-i/2)); return texture(uL,(t+q)*.5).rgb; }
    void main(){ vec2 u=vU; vec3 wh=vec3(.896,.871,.823); vec3 a=wh; vec3 mu=pow(texture(uMu,u).rgb,vec3(2.2)); vec4 ti=texture(uTi,u); float li=pow(texture(uLi,u).r,1.6);
      float sk=1.-smoothstep(uK.x-.06,uK.x,ti.g); a*=mix(vec3(1.),mix(vec3(.16,.17,.22),vec3(1.),li),sk*.86);
      float wx=u.x+.0; float vz=(1.-smoothstep(uK.y-.002,uK.y,wx))*uK.z; a=mix(a,mix(wh,mu,.74)*mix(1.,li,.25),vz);
      float ed=exp(-pow((wx-uK.y)*W_/.012,2.))*uK.z*step(.004,uK.y)*step(uK.y,.996);
      float k=uK.w*1.06, pa=smoothstep(ti.r-.004,ti.r+.03,k)*step(.0001,uK.w), wet=1.-smoothstep(.0,.13,k-ti.r); a=mix(a,mu*(1.-.20*wet),pa);
      vec3 L=de(lt(u,0),uS.x)*uLw.x; if(uLw.y>0.)L+=de(lt(u,1),uS.y)*uLw.y; if(uLw.z>0.)L+=de(lt(u,2),uS.z)*uLw.z; if(uLw.w>0.)L+=de(lt(u,3),uS.w)*uLw.w;
      vec3 c=a*L; c+=L*pa*wet*.035;
      if(uD.y>0.){ float dz=abs(vW.z-uD.w), dx=abs(vW.x-uD.z); float l=exp(-dz*dz/.000028)+exp(-dx*dx/.000028), gl=exp(-dz/.035)+exp(-dx/.035); float r=length(vec2(vW.x-uD.z,(vW.z-uD.w)))/2.7; float w=(1.-smoothstep(uD.y*1.15-.12,uD.y*1.15,r)); c=mix(c,vec3(2.6,.10,.06),clamp(l,0.,1.)*w*.92); c+=vec3(.55,.02,.015)*gl*w*.35; }
      if(uD.x>0.){ vec2 d=texture(uDi,u).rg; float g=u.y>.80?abs(u.x-.5)*2.:abs(u.y-.42)*2.4; float m=1.-smoothstep(uD.x*1.1-.05,uD.x*1.1,g); vec3 bl=vec3(.0,.06,.80); c=mix(c,bl*1.15,d.r*m); c=mix(c,vec3(1.5),d.g*m); }
      c=mix(c,vec3(.03,.16,1.6),clamp(ed,0.,1.)*.95);
      fin(c); }`.replace(/W_/g, W.toFixed(3)),
    sky: HEAD + `void main(){ float t=clamp(vW.z/2.9,0.,1.); vec3 d=mix(vec3(5.2,5.4,5.5),vec3(2.7,3.7,5.2),t); vec3 g=mix(vec3(1.7,.62,.28),vec3(.42,.36,.72),smoothstep(.0,1.,t)); fin(mix(d,g,uG)); }`
  };

  /* ---------- матриці ---------- */
  const mul = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) r[c * 4 + i] = a[i] * b[c * 4] + a[4 + i] * b[c * 4 + 1] + a[8 + i] * b[c * 4 + 2] + a[12 + i] * b[c * 4 + 3]; return r; };
  const nrm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function view(e, t) { const z = nrm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = nrm(crs([0, 0, 1], z)), y = crs(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); }
  function proj(fx, fy, sx, sy) { const n = .08, f = 30; return new Float32Array([fx, 0, 0, 0, 0, fy, 0, 0, -sx, -sy, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); }

  /* ---------- камера: ключі за кроком p ---------- */
  //          p     x     y     z    ціль x  z    ширина стіни в кадрі (частка)
  const CAM = [[-.7, 1.05, -7.0, 1.62, .15, 1.30, .84], [0, .62, -6.6, 1.50, .10, 1.32, .94], [.9, .15, -6.2, 1.45, .04, 1.36, 1.05], [1.6, -.10, -6.0, 1.42, .0, 1.36, 1.10], [2.4, .75, -6.4, 1.62, .06, 1.12, .96], [3.1, .10, -6.0, 1.40, .02, 1.26, 1.08], [3.7, -.35, -6.2, 1.42, .0, 1.20, 1.0], [4.3, .35, -6.5, 1.50, .02, 1.10, .96], [5.1, .12, -6.7, 1.40, .0, 1.16, 1.0]];
  function camAt(p) { let i = 0; while (i < CAM.length - 2 && p > CAM[i + 1][0]) i++; const a = CAM[i], b = CAM[i + 1], z = CAM[Math.max(0, i - 1)], c = CAM[Math.min(CAM.length - 1, i + 2)], h = b[0] - a[0], t = clamp((p - a[0]) / h), t2 = t * t, t3 = t2 * t;
    return a.map((v, k) => { const m0 = (b[k] - z[k]) / Math.max(.001, b[0] - z[0]) * h, m1 = (c[k] - a[k]) / Math.max(.001, c[0] - a[0]) * h; return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * m1; }); }

  /* ---------- розміри на стіні ---------- */
  function dims(lang) {
    const c = document.createElement("canvas"); c.width = 1536; c.height = 988; const g = c.getContext("2d"), px = c.width / W; g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height);
    const f = v => (lang === "en" ? v.toFixed(2) : v.toFixed(2).replace(".", ",")).replace(/0$/, "") + (lang === "uk" ? " м" : " m");
    g.lineWidth = 5; g.strokeStyle = g.fillStyle = "#f00"; const line = (x0, y0, x1, y1) => { const v = x0 === x1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); for (const [x, y, s] of [[x0, y0, 1], [x1, y1, -1]]) { if (v) { g.moveTo(x - 20, y); g.lineTo(x + 20, y); g.moveTo(x - 12, y + 24 * s); g.lineTo(x, y + 3 * s); g.lineTo(x + 12, y + 24 * s); } else { g.moveTo(x, y - 20); g.lineTo(x, y + 20); g.moveTo(x + 24 * s, y - 12); g.lineTo(x + 3 * s, y); g.lineTo(x + 24 * s, y + 12); } } g.stroke(); };
    const y = .24 * px, x = c.width - .30 * px; line(8, y, c.width - 8, y); line(x, y + 40, x, c.height - 8);
    g.font = "600 54px Inter, Figtree, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    for (const [t, cx, cy] of [[f(W), c.width / 2, y], [f(H), x - 62, c.height * .58]]) { const w = g.measureText(t).width + 52; g.fillStyle = "#f00"; g.fillRect(cx - w / 2, cy - 43, w, 86); g.fillStyle = "#0f0"; g.fillText(t, cx, cy + 3); }
    return c;
  }

  /* ---------- завантаження ---------- */
  const img = async n => { const r = await fetch(DIR + n); if (!r.ok) throw Error(n); return createImageBitmap(await r.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" }); };
  async function mesh() {
    const r = await fetch(DIR + "room.bin"); if (!r.ok) throw Error("room.bin");
    let b = await r.arrayBuffer(); const u8 = new Uint8Array(b, 0, 2);
    if (u8[0] === 0x1f && u8[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), nv = h.nv, ni = h.ni; let o = 4 + n;
    const P = new Int16Array(nv * 4), U = new Uint16Array(nv * 2), I = new Uint32Array(ni);
    for (let k = 0; k < 3; k++, o += nv * 2) { const d = new Int16Array(b, o, nv); let s = 0; for (let i = 0; i < nv; i++) { s = (s + d[i]) << 16 >> 16; P[i * 4 + k] = s; } }
    for (let k = 0; k < 2; k++, o += nv * 2) { const d = new Int16Array(b, o, nv); let s = 0; for (let i = 0; i < nv; i++) { s = (s + d[i]) & 65535; U[i * 2 + k] = s; } }
    const z = new Uint8Array(b, o, ni * 3); let s = 0; for (let i = 0; i < ni; i++) { const v = z[i] | z[i + ni] << 8 | z[i + ni * 2] << 16; s += v & 1 ? -(v + 1) / 2 : v / 2; I[i] = s; }
    return { h, P, U, I };
  }

  /* ---------- сцена ---------- */
  async function start({ canvas, getP, lang, onReady, onFail, small }) {
    const sfx = small ? "_s" : "", gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" }); if (!gl) throw Error("webgl2");
    const N = ["wall", "f0", "f1", "f2", "ratio", "cloth", "rug0", "rug1", "tools" + sfx, "furn0" + sfx, "furn1" + sfx, "room0" + sfx, "room1" + sfx, "room2" + sfx, "mural" + sfx, "line" + sfx, "time", "oak" + sfx];
    const fmt = n => n === "time" ? n + ".png" : n + ".webp";
    const [m, ...im] = await Promise.all([mesh(), ...N.map(n => img(fmt(n)))]);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic"), T = {};
    const tex = (src, { mip = true, lod = 1000, an = 1, nc = false } = {}) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, nc); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) { gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, lod); gl.generateMipmap(gl.TEXTURE_2D); } if (aniso && an > 1) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(an, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t; };
    N.forEach((n, i) => { const k = n.replace("_s", ""), flat = ["wall", "f0", "f1", "f2", "ratio", "time"].includes(k), atl = /^(tools|furn|room)/.test(k); T[k] = tex(im[i], { mip: !flat, lod: atl ? (small ? 1 : 2) : 1000, an: k === "oak" || k === "mural" || k === "line" ? 8 : atl ? 1 : 4 }); im[i].close && im[i].close(); });
    let curLang = ""; const setDims = () => { const l = lang(); if (l === curLang) return; curLang = l; if (T.dim) gl.deleteTexture(T.dim); T.dim = tex(dims(l), { an: 8, nc: true }); };
    if (document.fonts && document.fonts.load) await document.fonts.load("600 54px Inter").catch(() => {}); setDims();

    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)); return x; };
    const vs = sh(gl.VERTEX_SHADER, VS), PR = {};
    for (const k in FS) { const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS[k])); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(k + gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace("[0]", ""); u[a] = gl.getUniformLocation(p, a); } PR[k] = { p, u }; }
    // сітка + небо за вікном
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const bf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); };
    bf(gl.ARRAY_BUFFER, m.P); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.SHORT, true, 8, 0); bf(gl.ARRAY_BUFFER, m.U); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, 4, 0); bf(gl.ELEMENT_ARRAY_BUFFER, m.I);
    const sky = gl.createVertexArray(); gl.bindVertexArray(sky); const X = -3.2 / 8; bf(gl.ARRAY_BUFFER, new Float32Array([X, -1.2, -.2, X, .4, -.2, X, -1.2, .7, X, .4, .7])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    // дзеркало підлоги
    const fb = gl.createFramebuffer(), rt = gl.createTexture(), rb = gl.createRenderbuffer(); let rw = 0, rh = 0;
    let cw = 0, ch = 0, dpr = 1, q = 1;
    const maxQ = () => Math.min(devicePixelRatio || 1, small ? 2 : 1.75);
    function size() { const w = canvas.clientWidth, h = canvas.clientHeight; dpr = maxQ() * q; const W2 = Math.max(2, Math.round(w * dpr)), H2 = Math.max(2, Math.round(h * dpr)); if (W2 === cw && H2 === ch) return; canvas.width = cw = W2; canvas.height = ch = H2; rw = Math.max(2, cw >> 1); rh = Math.max(2, ch >> 1);
      gl.bindTexture(gl.TEXTURE_2D, rt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, rw, rh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, rw, rh); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }

    /* ---------- стан сцени за p ---------- */
    function state(p) {
      const s = {}, io = (a, b, c, d) => p < c ? pop(p, a, b) : 1 - pop(p, c, d);
      s.laser = 1 - seg(p, .66, .84); s.dim = seg(p, -.42, .05) * (1 - seg(p, .42, .64)); s.beam = seg(p, -.62, -.2) * (1 - seg(p, .46, .64));
      s.sk = seg(p, .5, .98) * 1.06; s.vf = seg(p, 1.12, 1.5); s.vz = p > 1.1 ? 1 - seg(p, 1.72, 1.98) : 0;
      s.cloth = p < 3.4 ? pop(p, 1.78, 1.9) : 1 - seg(p, 3.98, 4.06); s.clothF = p < 3.4 ? seg(p, 1.88, 2.24) : 1 - seg(p, 3.74, 4.0);
      s.ladder = io(2.12, 2.34, 3.62, 3.78); s.cans = io(2.22, 2.44, 3.56, 3.72); s.platform = io(2.3, 2.54, 3.5, 3.66);
      s.paint = clamp((p - 2.58) / .94); s.paint = s.paint * (1 + .25 * (1 - s.paint) * s.paint);
      s.rug = pop(p, 4.02, 4.1); s.rugF = seg(p, 4.08, 4.32); s.sofa = pop(p, 4.12, 4.34); s.lamp = pop(p, 4.2, 4.4); s.plant = pop(p, 4.25, 4.46); s.chair = pop(p, 4.3, 4.5); s.table = pop(p, 4.36, 4.56);
      s.g = seg(p, 4.58, 4.92); s.tools = Math.max(0, Math.min(1, (s.ladder + s.platform) / 2)); s.furn = clamp((s.sofa + s.chair + s.lamp) / 3); s.pg = seg(s.paint, 0, .8);
      return s;
    }

    let mx = 0, my = 0, tx = 0, ty = 0, cur = null, raf = 0, vis = false, dead = false, slow = 0, last = 0, seen = false;
    const bindT = (u, unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, unit); };
    function draw(p) {
      setDims(); size(); const s = state(p), c = camAt(p), asp = cw / ch, wide = clamp((asp - .95) / .5);
      const fin = seg(p, 4.45, 4.95), e = [c[1] + mx * .42, c[2] + Math.abs(mx) * .08, c[3] - my * .16], t = [c[4] + mx * .05, 0, c[5]];
      // кадр: стіна праворуч від картки на широкому екрані, по центру на вузькому
      const frac = (.93 + (.565 - .93) * wide + fin * wide * .075) * (c[6] * .5 + .5 * 1) , wv = Math.max(W / frac, (H + (wide > .5 ? .95 : .75)) * asp), dist = -e[1], fx = 2 * dist / wv, fy = fx * asp, sx = wide * .27 * (1 - fin * .86), sy = 0;
      const PV = mul(proj(fx, fy, sx, sy), view(e, t)), ex = 1.06 + .12 * s.g;
      const Q = new Float32Array(36); PARTS.forEach((n, i) => Q.set([PIV[n][0], PIV[n][1], s[n], 0], i * 4));
      const lw = [(1 - s.tools) * (1 - s.furn), s.tools * (1 - s.furn), s.furn, 0]; { const g = s.g; for (let i = 0; i < 3; i++) lw[i] *= 1 - g; lw[3] = g; }
      function pass(mir) {
        const use = k => { const x = PR[k]; gl.useProgram(x.p); gl.uniformMatrix4fv(x.u.uM, false, PV); gl.uniform1f(x.u.uMir, mir ? 1 : 0); if (x.u.uG) gl.uniform1f(x.u.uG, s.g); gl.uniform1f(x.u.uExp, ex); gl.uniform4f(x.u.uT, 0, 0, 1, 0); gl.uniform4f(x.u.uR, 0, 0, 0, 0); return x.u; };
        const go = n => { const r = m.h.parts[n]; gl.drawElements(gl.TRIANGLES, r[1], gl.UNSIGNED_INT, r[0] * 4); };
        gl.bindVertexArray(vao); let u;
        u = use("wall"); bindT(u.uL, 0, T.wall); bindT(u.uMu, 1, T.mural); bindT(u.uLi, 2, T.line); bindT(u.uTi, 3, T.time); bindT(u.uDi, 4, T.dim); gl.uniform4f(u.uS, SC.w0, SC.w1, SC.w2, SC.w3); gl.uniform4fv(u.uLw, lw); gl.uniform4f(u.uK, s.sk, s.vf, s.vz, s.paint); gl.uniform4f(u.uD, s.dim, s.beam, .155, 1.13); go("wall");
        u = use("atlas"); const grp = (a, b, sa, sb, l) => { if (!l.some(n => s[n] > .015)) return; bindT(u.uA, 0, a); bindT(u.uB, 1, b); gl.uniform2f(u.uS, sa, sb); for (const n of l) if (s[n] > .015) { gl.uniform4f(u.uT, PIV[n][0], PIV[n][1], s[n], 0); go(n); } };
        grp(T.tools, T.tools, SC.tools, SC.tools, ["ladder", "cans", "platform", "laser"]); grp(T.furn0, T.furn1, SC.furn0, SC.furn1, ["sofa", "table", "chair", "lamp", "plant"]);
        const roll = (n, x0, x1, th, f, cy) => { if (s[n] < .015) return; gl.uniform4f(u.uT, x0, cy, s[n], 0); gl.uniform4f(u.uR, x0 + .02 + (x1 - x0) * f, x1, 0, f > .999 ? 0 : th); go(n); };
        u = use("recv"); bindT(u.uRat, 2, T.ratio); gl.uniform1f(u.uRs, SC.ratio); gl.uniform4fv(u.uQ, Q);
        bindT(u.uA, 0, T.cloth); bindT(u.uB, 1, T.cloth); gl.uniform2f(u.uS, SC.cloth, SC.cloth); roll("cloth", -2.09, 2.08, .0045, s.clothF, -.86);
        bindT(u.uA, 0, T.rug0); bindT(u.uB, 1, T.rug1); gl.uniform2f(u.uS, SC.rug0, SC.rug1); roll("rug", -1.47, 1.27, .012, s.rugF, -2);
        if (!mir) { u = use("floor"); bindT(u.uA, 0, T.oak); bindT(u.uL0, 1, T.f0); bindT(u.uL1, 3, T.f1); bindT(u.uL2, 4, T.f2); bindT(u.uRat, 2, T.ratio); bindT(u.uRef, 5, rt); gl.uniform1f(u.uRs, SC.ratio); gl.uniform4fv(u.uQ, Q); gl.uniform3f(u.uS, SC.f0, SC.f1, SC.f2); gl.uniform3f(u.uEye, ...e); gl.uniform1f(u.uPaint, s.pg); gl.uniform1f(u.uRefl, 1); gl.uniform2f(u.uPx, 1 / cw, 1 / ch); go("floor"); }
        u = use("room"); bindT(u.uA, 0, T.room0); bindT(u.uB, 1, T.room2); bindT(u.uC, 2, T.room1); gl.uniform3f(u.uS, SC.room0, SC.room2, SC.room1); gl.uniform1f(u.uPaint, s.pg); go("room");
        gl.bindVertexArray(sky); use("sky"); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.enable(gl.DEPTH_TEST); gl.clearColor(.5, .5, .5, 1);
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, rw, rh); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); pass(true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, rt); gl.generateMipmap(gl.TEXTURE_2D);
      gl.viewport(0, 0, cw, ch); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); pass(false);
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
