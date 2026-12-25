/* Упаковка в 3D: один аркуш картону, який друкується й складається в коробку.
   Чистий WebGL2, без бібліотек. Усі розміри — у міліметрах.
   Box3D.mount(canvas, {mark, text, onframe}) → {go, set, text, spin, f} */
(() => {
  "use strict";

  /* ---------- розміри розгортки ---------- */
  const W = 56, D = 40, DL = 39.2, H = 100;      // перед, бік, лівий бік (на товщину вужчий), висота
  const GLUE = 12, LID = 38.4, TAB = 13, DUST = 25;
  const TH = .5, HW = 1.2, SD = .62;                        // товщина картону, ширина згину
  const HX = W / 2, HY = H / 2, SL = HX + DL, SR = HX + D, SE = SR + W - .7;
  const PI = Math.PI, { sin, cos, min, max, abs, sqrt, hypot } = Math;
  const sat = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const seg = (x, a, b) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

  /* ---------- згинання ---------- */
  // Йдемо вздовж аркуша на відстань d; кожен згин — коротка дуга, а не злам
  function walk(d, cr) {
    let x = 0, z = 0, a = 0, p = 0;
    for (const [c, an] of cr) {
      const c0 = c - HW / 2, c1 = c + HW / 2;
      if (d <= c0) break;
      x += (c0 - p) * cos(a); z -= (c0 - p) * sin(a); p = c0;
      const e = min(d, c1) - c0, k = an / HW;
      if (abs(k) < 1e-5) { x += e * cos(a); z -= e * sin(a); }
      else { x += (sin(a + k * e) - sin(a)) / k; z += (cos(a + k * e) - cos(a)) / k; }
      a += k * e; p += e;
      if (d <= c1) return [x, z, a];
    }
    return [x + (d - p) * cos(a), z - (d - p) * sin(a), a];
  }

  // Кути всіх згинів для моменту g (0 — плаский аркуш, 1 — закрита коробка)
  function angles(g) {
    const q = PI / 2;
    const lid = (a, b) => {
      const o = seg(g, a, b);
      // язичок спершу перегинається з запасом, щоб зайти всередину, потім стає рівно
      return [q * o, q * (1.17 * seg(g, a, mix(a, b, .5)) - .17 * seg(g, mix(a, b, .8), b))];
    };
    return {
      L: q * seg(g, 0, .27), G: q * seg(g, .04, .24), R: q * seg(g, .07, .36), B: q * seg(g, .17, .43),
      db: q * seg(g, .40, .52), lb: lid(.46, .66), dt: q * seg(g, .69, .80), lt: lid(.76, 1),
      tilt: -q * (1 - seg(g, .5, .75))
    };
  }

  function wall(s, A) {
    const n = s < 0, [x, z, a] = walk(abs(s), n ? [[HX, A.L], [SL, A.G]] : [[HX, A.R], [SR, A.B]]);
    return n ? { x: -x, z, nx: -sin(a), nz: cos(a), tx: cos(a), tz: sin(a) }
             : { x, z, nx: sin(a), nz: cos(a), tx: cos(a), tz: -sin(a) };
  }

  /* ---------- сітка ---------- */
  const hinge = c => range(c - HW / 2, c + HW / 2, 7);
  const round = (d, end, r, hw) => d <= end - r ? hw : hw - r + sqrt(max(0, r * r - (d - end + r) ** 2));
  const arcRows = (end, r) => range(0, PI / 2, 9).map(t => end - r + r * sin(t));
  const wallTop = s => {
    const a = abs(s), side = HY - SD;
    if (s < -SL) return side - 1 - (-SL - s) * .32;                 // клапан під клей — скошений
    const k = sat((a - HX + HW / 2) / HW);
    return s > SR - HW / 2 ? mix(side, HY, sat((s - SR + HW / 2) / HW)) : mix(HY, side, k);
  };
  const lidHW = d => d < LID ? HX - .5 : round(d, LID + TAB, 9, HX - 1.3);
  const dustHW = d => round(d, DUST, 4.5, D / 2 - 1.1 - max(0, d - 3) * .2);

  const COLS = [-SL - GLUE, ...hinge(-SL), ...hinge(-HX), ...hinge(HX), ...hinge(SR), SE];
  const LROWS = [...range(0, HW, 7), ...hinge(LID), ...arcRows(LID + TAB, 9)];
  const DROWS = [...range(0, HW, 7), 3, ...arcRows(DUST, 4.5)];

  // Кожен клаптик — рядки точок розгортки [s, v]; дно й верх рахуються однаково
  function patches() {
    const P = [];
    P.push({ k: "w", rows: [-1, 1].map(t => COLS.map(s => [s, t * wallTop(s)])) });
    for (const y of [-1, 1]) {
      P.push({ k: "l", y, rows: LROWS.map(d => range(-1, 1, 2).map(u => [u * lidHW(d), d])) });
      for (const c of [-HX - DL / 2, HX + D / 2])
        P.push({ k: "d", y, rows: DROWS.map(d => range(-1, 1, 2).map(u => [c + u * dustHW(d), d])) });
    }
    return P;
  }

  const FL = 12;                                   // pos3 nor3 tan3 uv2 kind1
  function makeMesh() {
    const PT = patches(), idx = [];
    let n = 0;
    for (const p of PT) {
      const R = p.rows.length, C = p.rows[0].length;
      p.R = R; p.C = C; p.o = n;
      for (const off of [0, R * C])
        for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) {
          const a = n + off + i * C + j; idx.push(a, a + 1, a + C, a + 1, a + C + 1, a + C);
        }
      n += 2 * R * C;
      // торці: ліворуч, праворуч, далекий край (для стінок — ще й ближній)
      p.loops = [];
      const rim = (pts, inn) => {
        p.loops.push({ pts, inn, o: n });
        for (let i = 0; i < pts.length - 1; i++) { const a = n + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        n += pts.length * 2;
      };
      const I = [...Array(R).keys()], J = [...Array(C).keys()];
      rim(I.map(i => i * C), I.map(i => i * C + 1));
      rim(I.map(i => i * C + C - 1), I.map(i => i * C + C - 2));
      rim(J.map(j => (R - 1) * C + j), J.map(j => (R - 2) * C + j));
      if (p.k === "w") rim(J, J.map(j => C + j));
    }
    return { PT, idx: new Uint16Array(idx), v: new Float32Array(n * FL), n };
  }

  function fold(M, g) {
    const A = angles(g), V = M.v;
    for (const p of M.PT) {
      const { R, C, o } = p, N = R * C;
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const [s, d] = p.rows[i][j], b = wall(s, A);
        let y, h = 0, a = 0, v = d, sg = 1;
        if (p.k === "w") y = d;
        else {
          sg = p.y;
          const y0 = p.k === "l" ? HY : HY - SD;
          const cr = p.k === "l" ? (r => [[HW / 2, r[0]], [LID, r[1]]])(sg > 0 ? A.lt : A.lb) : [[HW / 2, sg > 0 ? A.dt : A.db]];
          const w = walk(d, cr);
          y = sg * (y0 + w[0]); h = w[1]; a = w[2]; v = sg * (y0 + d);
        }
        const nx = b.nx * cos(a), ny = sg * sin(a), nz = b.nz * cos(a);
        const x = b.x + b.nx * h, z = b.z + b.nz * h;
        const q = (o + i * C + j) * FL, r = q + N * FL;
        V.set([x, y, z, nx, ny, nz, b.tx, 0, b.tz, s, v, 0], q);
        V.set([x - nx * TH, y - ny * TH, z - nz * TH, -nx, -ny, -nz, b.tx, 0, b.tz, s, v, 1], r);
      }
      for (const L of p.loops) L.pts.forEach((t, i) => {
        const at = k => (o + k) * FL, m = L.pts.length;
        const a = at(L.pts[max(0, i - 1)]), b = at(L.pts[min(m - 1, i + 1)]), c = at(t), e = at(L.inn[i]);
        const tx = V[b] - V[a], ty = V[b + 1] - V[a + 1], tz = V[b + 2] - V[a + 2];
        const nx = V[c + 3], ny = V[c + 4], nz = V[c + 5];
        let ex = ty * nz - tz * ny, ey = tz * nx - tx * nz, ez = tx * ny - ty * nx;
        const l = hypot(ex, ey, ez) || 1;
        const w = (ex * (V[c] - V[e]) + ey * (V[c + 1] - V[e + 1]) + ez * (V[c + 2] - V[e + 2]) < 0 ? -1 : 1) / l;
        ex *= w; ey *= w; ez *= w;
        const q = (L.o + i * 2) * FL;
        V.set([V[c], V[c + 1], V[c + 2], ex, ey, ez, tx, ty, tz, V[c + 9], V[c + 10], 2], q);
        V.set([V[c] - nx * TH, V[c + 1] - ny * TH, V[c + 2] - nz * TH, ex, ey, ez, tx, ty, tz, V[c + 9], V[c + 10], 2], q + FL);
      });
    }
    return A;
  }

  /* ---------- графіка на розгортці ---------- */
  const TX = 84, TY = 106, TS = 212;               // поле текстури навколо аркуша
  const BLUE = "#6884ea", TINT = "rgba(226,234,255,.34)", INK = "#1a1c30", SILVER = "#cdd1da";

  // Перо: лінія піднімається рельєфом і трохи світлішає
  function pen(c, h) {
    return {
      s(p, w = .42, t = TINT) { h.lineWidth = w; h.strokeStyle = "#fff"; h.stroke(p); c.lineWidth = w; c.strokeStyle = t; c.stroke(p); },
      f(p, l = 150) { h.fillStyle = `rgb(${l},${l},${l})`; h.fill(p); c.fillStyle = BLUE; c.fill(p); },
      dot(x, y, r) { const p = new Path2D(); p.arc(x, y, r, 0, 7); h.fillStyle = "#fff"; h.fill(p); c.fillStyle = TINT; c.fill(p); }
    };
  }
  const frame = (x, y, a) => (u, v) => [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)];

  function leaf(g, x, y, a, l, w, n = 7) {
    const t = frame(x, y, a), e = (k, m) => {
      const i = 1 - k;
      return t(3 * i * i * k * .22 * l + 3 * i * k * k * .68 * l + k * k * k * l, m * w * (3 * i * i * k + 3 * i * k * k * .82));
    };
    const o = new Path2D(), pts = [...range(0, 1, 18).map(k => e(k, 1)), ...range(1, 0, 18).map(k => e(k, -1))];
    pts.forEach((p, i) => i ? o.lineTo(...p) : o.moveTo(...p)); o.closePath();
    g.f(o, 152); g.s(o, .4);
    const v = new Path2D(); v.moveTo(...t(0, 0)); v.quadraticCurveTo(...t(l * .5, w * .1), ...t(l * .95, 0)); g.s(v, .38);
    const q = new Path2D();
    for (let i = 1; i <= n; i++) {
      const k = i / (n + 1), b = t(l * (k * .86), 0);
      q.moveTo(...b); q.lineTo(...e(min(.96, k + .13), .8));
      if (i % 2) { q.moveTo(...b); q.lineTo(...e(min(.96, k + .13), -.52)); }
    }
    g.s(q, .22);
  }

  function curve(pts, n = 40) {                    // Catmull-Rom: точка й напрям
    const at = i => pts[max(0, min(pts.length - 1, i))], out = [];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) {
      const t = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
    }
    out.push(pts[pts.length - 1]);
    return out.map((p, i) => { const q = out[min(out.length - 1, i + 1)], o = out[max(0, i - 1)]; return [p[0], p[1], Math.atan2(q[1] - o[1], q[0] - o[0])]; });
  }
  const trace = c => { const p = new Path2D(); c.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); return p; };

  function stem(g, pts, opt = {}) {
    const c = curve(pts), n = opt.n || 7;
    for (let i = 0; i < n; i++) {
      const k = mix(opt.from ?? .1, opt.to ?? .92, i / (n - 1)), q = c[Math.floor(k * (c.length - 1))];
      const z = mix(1, opt.taper ?? .6, i / (n - 1)), sd = i % 2 ? 1 : -1;
      leaf(g, q[0], q[1], q[2] + sd * (opt.open ?? .75), (opt.l || 10) * z, (opt.w || 2.6) * z, opt.v || 6);
      if (opt.pair) leaf(g, q[0], q[1], q[2] - sd * (opt.open ?? .75), (opt.l || 10) * z, (opt.w || 2.6) * z, opt.v || 6);
    }
    g.s(trace(c), .55);
    return c[c.length - 1];
  }

  function bloom(g, x, y, r, seed = 0) {
    [[9, 1, .47], [8, .76, .5], [6, .52, .62], [5, .31, .7]].forEach(([n, k, hw], L) => {
      for (let i = 0; i < n; i++) {
        const a = seed + (i + L * .5) * 2 * PI / n, R = r * k * (1 + .06 * sin(i * 2.4 + L)), r0 = r * .06;
        const pt = (rr, da) => [x + rr * cos(a + da), y + rr * sin(a + da)], p = new Path2D();
        p.moveTo(...pt(r0, 0));
        p.bezierCurveTo(...pt(R * .45, -hw * 1.25), ...pt(R * .92, -hw * 1.1), ...pt(R * .99, -hw * .45));
        p.quadraticCurveTo(...pt(R * 1.04, -hw * .16), ...pt(R * .93, 0));
        p.quadraticCurveTo(...pt(R * 1.04, hw * .16), ...pt(R * .99, hw * .45));
        p.bezierCurveTo(...pt(R * .92, hw * 1.1), ...pt(R * .45, hw * 1.25), ...pt(r0, 0));
        g.f(p, 146 + L * 9); g.s(p, .4);
        const q = new Path2D();
        for (let j = -2; j <= 2; j++) { q.moveTo(...pt(R * .46, j * hw * .26)); q.quadraticCurveTo(...pt(R * .66, j * hw * .3), ...pt(R * (.86 - abs(j) * .06), j * hw * .27)); }
        g.s(q, .2);
      }
    });
    const c = new Path2D(); c.arc(x, y, r * .13, 0, 7); g.f(c, 190); g.s(c, .34);
    for (let i = 0; i < 7; i++) g.dot(x + r * .075 * cos(i * .9), y + r * .075 * sin(i * .9), .16);
  }

  function star(g, x, y, r, n = 4, k = .2) {
    const p = new Path2D();
    for (let i = 0; i < n * 2; i++) { const q = i % 2 ? r * k : r, a = -PI / 2 + i * PI / n; i ? p.lineTo(x + q * cos(a), y + q * sin(a)) : p.moveTo(x, y - r); }
    p.closePath(); g.f(p, 235); g.s(p, .16);
  }

  function sun(g, x, y, r) {
    for (let i = 0; i < 16; i++) {
      const a = i * PI / 8, t = frame(x, y, a), p = new Path2D(), l = r * (i % 2 ? 1.78 : 2.1), b = r * .19;
      p.moveTo(...t(r * 1.16, -b));
      if (i % 2) { p.bezierCurveTo(...t(r * 1.4, -b * 1.6), ...t(r * 1.5, b * .5), ...t(l, 0)); p.bezierCurveTo(...t(r * 1.6, b * 1.7), ...t(r * 1.4, b * .2), ...t(r * 1.16, b)); }
      else { p.lineTo(...t(l, 0)); p.lineTo(...t(r * 1.16, b)); }
      p.closePath(); g.f(p, 165); g.s(p, .34);
      if (!(i % 2)) { const q = new Path2D(); q.moveTo(...t(r * 1.2, 0)); q.lineTo(...t(l * .93, 0)); g.s(q, .2); }
    }
    [1.08, .94].forEach(k => { const p = new Path2D(); p.arc(x, y, r * k, 0, 7); g.f(p, 150); g.s(p, .36); });
    // око всередині
    const e = new Path2D(), w = r * .68, h = r * .5;
    e.moveTo(x - w, y); e.quadraticCurveTo(x, y - h * 1.5, x + w, y); e.quadraticCurveTo(x, y + h * 1.5, x - w, y); g.f(e, 132); g.s(e, .4);
    const i1 = new Path2D(); i1.arc(x, y, r * .33, 0, 7); g.f(i1, 175); g.s(i1, .34);
    const ry = new Path2D(); for (let i = 0; i < 18; i++) { const a = i * PI / 9; ry.moveTo(x + r * .17 * cos(a), y + r * .17 * sin(a)); ry.lineTo(x + r * .29 * cos(a), y + r * .29 * sin(a)); } g.s(ry, .15);
    g.dot(x, y, r * .13);
    const ls = new Path2D(); for (let i = -3; i <= 3; i++) { ls.moveTo(x + i * r * .17, y - h * (.86 - i * i * .055)); ls.lineTo(x + i * r * .21, y - h * (1.22 - i * i * .06)); } g.s(ls, .22);
  }

  function moth(g, x, y, z) {
    for (const m of [-1, 1]) {
      const X = u => x + m * u * z, Y = v => y + v * z;
      const lo = new Path2D(); lo.moveTo(X(.5), Y(.6)); lo.bezierCurveTo(X(4), Y(1), X(8.6), Y(3.4), X(7), Y(6.4)); lo.bezierCurveTo(X(5.6), Y(8.8), X(3.6), Y(6.6), X(2.8), Y(8.2)); lo.bezierCurveTo(X(1.6), Y(7), X(.8), Y(4), X(.5), Y(.6)); g.f(lo, 150); g.s(lo, .4);
      const up = new Path2D(); up.moveTo(X(.5), Y(-1.4)); up.bezierCurveTo(X(4), Y(-6.4), X(10), Y(-8), X(12.4), Y(-6.4)); up.bezierCurveTo(X(12.8), Y(-3), X(10.6), Y(1.2), X(7.4), Y(2)); up.bezierCurveTo(X(4.4), Y(2.4), X(2), Y(1.6), X(.5), Y(1)); up.closePath(); g.f(up, 162); g.s(up, .44);
      const v = new Path2D();
      [[11.4, -5.4], [10.9, -3.2], [9.8, -1.2], [8.2, .5], [6, 1.3]].forEach(([a, b]) => { v.moveTo(X(1), Y(-.7)); v.quadraticCurveTo(X(a * .5), Y(b * .72 - .8), X(a), Y(b)); });
      [[6, 5.8], [4.6, 6.5], [3, 6.6]].forEach(([a, b]) => { v.moveTo(X(.9), Y(1.6)); v.quadraticCurveTo(X(a * .55), Y(b * .5 + .3), X(a), Y(b)); });
      g.s(v, .2);
      [[7.4, -3.4, 1.35], [4.7, 4.4, 1.05]].forEach(([a, b, r]) => { const p = new Path2D(); p.arc(X(a), Y(b), r * z, 0, 7); g.f(p, 140); g.s(p, .34); g.dot(X(a), Y(b), r * z * .42); });
      const an = new Path2D(); an.moveTo(X(.3), Y(-3)); an.bezierCurveTo(X(.8), Y(-5.6), X(2.4), Y(-7.4), X(4.2), Y(-8)); g.s(an, .3);
    }
    const b = new Path2D(); b.ellipse(x, y + 1.3 * z, 1.05 * z, 4.6 * z, 0, 0, 7); g.f(b, 200); g.s(b, .36);
    const st = new Path2D(); for (let i = 0; i < 6; i++) { st.moveTo(x - .8 * z, y + (.4 + i * .8) * z); st.lineTo(x + .8 * z, y + (.4 + i * .8) * z); } g.s(st, .18);
    const hd = new Path2D(); hd.arc(x, y - 3.2 * z, .85 * z, 0, 7); g.f(hd, 210); g.s(hd, .3);
  }

  function moon(g, x, y, r, a) {
    const p = new Path2D(); p.arc(x, y, r, a + .55, a + 2 * PI - .55); const t = frame(x, y, a);
    p.quadraticCurveTo(...t(-r * .62, 0), ...t(r * cos(.55), r * sin(.55))); g.f(p, 160); g.s(p, .4);
    const q = new Path2D(); for (let i = 0; i < 9; i++) { const b = a + PI + (i - 4) * .24; q.moveTo(x + r * .93 * cos(b), y + r * .93 * sin(b)); q.lineTo(x + r * .7 * cos(b), y + r * .7 * sin(b)); } g.s(q, .2);
  }

  function paint(k, mark, str, fam) {
    const mk = () => { const e = document.createElement("canvas"); e.width = e.height = Math.round(TS * k); const x = e.getContext("2d"); x.scale(k, k); x.translate(TX, TY); x.lineJoin = x.lineCap = "round"; return x; };
    const c = mk(), m = mk(), h = mk();            // колір, фольга + блиск, висота
    const box = (x, f, a, b, w, t) => { x.fillStyle = f; x.fillRect(a, b, w, t); };
    box(c, "#f1f1ee", -TX, -TY, TS, TS); box(m, "#000", -TX, -TY, TS, TS); box(h, "#808080", -TX, -TY, TS, TS);
    box(c, BLUE, -SL - 3, -TY, DL + 3, TS); box(c, BLUE, HX, -TY, D, TS);
    box(c, SILVER, -HX, -TY, W, TS); box(m, "#f00", -HX, -TY, W, TS);
    box(c, "#e9ecf5", SR, -HY - 3, W + 4, H + 6); box(m, "#500000", SR, -HY - 3, W + 4, H + 6);

    const g = pen(c, h);
    /* правий бік: півонія, міль, зорі */
    stem(g, [[60, 49], [55, 36], [51, 22], [49, 4]], { n: 6, from: .16, to: .74, l: 14, w: 3.6, open: .95, taper: .8, v: 8 });
    stem(g, [[34, 49], [36, 40], [34.5, 31]], { n: 7, from: .2, to: .98, l: 5.4, w: 1.5, open: .7, v: 4, pair: true });
    stem(g, [[52, 24], [59, 14], [63, 0], [62, -11]], { n: 9, from: .22, to: .99, l: 6, w: 1.7, open: .72, v: 4 });
    stem(g, [[50, 18], [40, 10], [34.6, -2], [35, -14]], { n: 9, from: .25, to: .99, l: 5.6, w: 1.6, open: .72, v: 4 });
    bloom(g, 48.6, -1, 13.2, .2);
    moth(g, 48, -31.5, 1.25);
    [[34, -43, 2.4], [62.4, -44, 1.9], [48.2, -45.6, 1.4], [33.4, -22, 1.5], [63.4, -20.4, 1.8], [64.4, 27, 1.7], [40.4, 25, 1.2]].forEach(s => star(g, ...s));
    [[39, -46], [57, -46.6], [31.4, -33], [65.4, -33], [41.6, -17.8], [56, -18.4], [65, 13], [31.6, 14], [44, 33], [65, 40], [43.6, 45.4]].forEach(p => g.dot(...p, .38));
    /* лівий бік: сонце-око, папороть, місяць */
    sun(g, -48, -27.5, 8.2);
    stem(g, [[-49, 50], [-47.4, 33], [-50, 16], [-47.6, -3.6]], { n: 14, from: .1, to: .995, l: 12.6, w: 2.9, open: .86, taper: .36, v: 6, pair: true });
    stem(g, [[-62, 50], [-62.6, 38], [-60.6, 25]], { n: 9, from: .16, to: .99, l: 5.4, w: 1.4, open: .7, v: 4, pair: true });
    stem(g, [[-34, 50], [-33.4, 38], [-35.6, 26]], { n: 9, from: .16, to: .99, l: 5.4, w: 1.4, open: .7, v: 4, pair: true });
    moon(g, -61, -1.6, 4.2, -.5); moon(g, -34.6, 9.4, 2.9, PI + .4);
    [[-62.6, -44.4, 2.1], [-33.6, -44.6, 2.1], [-64.4, 13.4, 1.6], [-32.4, -11.6, 1.5], [-48, -46.8, 1.2]].forEach(s => star(g, ...s));
    [[-56, -46.6], [-40, -46.6], [-65.4, -31], [-31, -31], [-65.6, -14], [-56, -9.4], [-40.4, -10], [-31.6, 19], [-64.6, 21.6]].forEach(p => g.dot(...p, .38));
    /* пилозахисні клапани: зоряне поле */
    for (const X of [-48, 48]) for (const y of [-1, 1]) {
      star(g, X, y * 62, 5.2, 8, .42); star(g, X, y * 62, 2.2);
      [[-10, 57], [10, 57], [-8, 68], [8, 68], [0, 70.6], [-13.4, 63], [13.4, 63]].forEach(([a, b], i) => i % 2 ? g.dot(X + a, y * b, .42) : star(g, X + a, y * b, 1.5));
    }

    /* знак: власні кольори, глянець і рельєф; повністю на передній стінці, з полями від згинів */
    const mh = 70, mw = mh * mark.width / mark.height, mx = -mw * .485, my = -41;
    const tint = col => { const e = document.createElement("canvas"); e.width = mark.width; e.height = mark.height; const x = e.getContext("2d"); x.drawImage(mark, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = col; x.fillRect(0, 0, e.width, e.height); return e; };
    const mW = tint("#fff"), mM = tint("#5a00ff"), mF = tint("#ff0");
    const put = (x, im, X = mx, Y = my, z = 1) => x.drawImage(im, X, Y, mw * z, mh * z);
    put(c, mark); put(m, mM); put(h, mW);

    /* друк на переді */
    const word = (x, s, X, Y, f, col, al = "center") => { x.font = f; x.textAlign = al; x.textBaseline = "alphabetic"; x.fillStyle = col; x.fillText(s, X, Y); };
    const nf = `400 6.2px ${fam.d}`, sf = `600 2.9px ${fam.b}`;
    word(c, str.title, 0, 42.4, nf, INK); word(m, str.title, 0, 42.4, nf, "#000"); word(h, str.title, 0, 42.4, nf, "#c8c8c8");
    word(c, str.sub, 0, 46.6, sf, INK); word(m, str.sub, 0, 46.6, sf, "#000");

    /* кришка: печатка зі знаком */
    const seal = (Y, up) => {
      c.save(); m.save(); h.save(); [c, m, h].forEach(x => { x.translate(0, Y); if (!up) x.rotate(PI); });
      const ring = (r, w, l = "#fff") => { h.lineWidth = w; h.strokeStyle = l; h.beginPath(); h.arc(0, 0, r, 0, 7); h.stroke(); m.lineWidth = w; m.strokeStyle = "#ff0"; m.beginPath(); m.arc(0, 0, r, 0, 7); m.stroke(); };
      ring(15.6, .5); ring(14.6, .22); ring(10.2, .3);
      h.fillStyle = "#fff"; h.font = `600 2.5px ${fam.b}`; h.textAlign = "center"; h.textBaseline = "middle";
      const txt = [...str.ring], ws = txt.map(q => h.measureText(q).width + .16), tot = ws.reduce((a, b) => a + b, 0), kk = 2 * PI / tot;
      let u = 0; txt.forEach((q, i) => { const a = (u + ws[i] / 2) * kk - PI / 2 - PI * .62; u += ws[i]; [h, m].forEach(x => { x.save(); x.rotate(a + PI / 2); x.translate(0, -12.4); x.font = h.font; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = x === h ? "#fff" : "#ff0"; x.fillText(q, 0, 0); x.restore(); }); });
      const rays = new Path2D(); for (let i = 0; i < 48; i++) { const a = i * PI / 24, r = i % 2 ? 8.9 : 8.2; rays.moveTo(r * cos(a), r * sin(a)); rays.lineTo(9.5 * cos(a), 9.5 * sin(a)); } h.lineWidth = .24; h.strokeStyle = "#fff"; h.stroke(rays);
      const z = 13.6 / mh; [[h, mW], [m, mF]].forEach(([x, i]) => put(x, i, -mw * z / 2, -mh * z / 2, z));
      c.restore(); m.restore(); h.restore();
    };
    seal(-HY - 1 - LID / 2, true); seal(HY + 1 + LID / 2, true);

    /* спинка: замість складу парфумів — склад коробки */
    const bx = SR + 6.4, bw = W - 13; let y = -39.4;
    const para = (s, f, lh, col = INK) => { c.font = f; c.textAlign = "left"; c.fillStyle = col; let l = ""; s.split(" ").forEach(w => { const t = l ? l + " " + w : w; if (c.measureText(t).width > bw && l) { c.fillText(l, bx, y); y += lh; l = w; } else l = t; }); c.fillText(l, bx, y); y += lh; };
    str.back.forEach(([a, b]) => { para(a, `700 2.7px ${fam.b}`, 3.9); para(b, `500 2.5px ${fam.b}`, 3.6, "#33364d"); y += 2.6; });
    c.strokeStyle = INK; c.lineWidth = .3; c.beginPath(); c.moveTo(bx, 28); c.lineTo(bx + bw, 28); c.stroke();
    const ic = (X, fn) => { c.save(); c.translate(bx + X, 36); c.lineWidth = .42; c.strokeStyle = c.fillStyle = INK; c.beginPath(); fn(c); c.stroke(); c.restore(); };
    ic(3, q => { [-1.5, 1.5].forEach(X => { q.moveTo(X, 2.6); q.lineTo(X, -2.6); q.moveTo(X - 1.1, -1.3); q.lineTo(X, -2.7); q.lineTo(X + 1.1, -1.3); }); q.moveTo(-3, 3.3); q.lineTo(3, 3.3); });
    ic(12.4, q => { q.arc(0, -.2, 2.9, PI, 0); q.closePath(); q.moveTo(0, -.2); q.lineTo(0, 2.6); q.arc(-.75, 2.6, .75, 0, PI); });
    ic(21.6, q => { q.moveTo(-1.8, -3); q.lineTo(1.8, -3); q.quadraticCurveTo(1.9, .5, 0, .6); q.quadraticCurveTo(-1.9, .5, -1.8, -3); q.moveTo(0, .6); q.lineTo(0, 3.1); q.moveTo(-1.6, 3.2); q.lineTo(1.6, 3.2); });
    ic(31, q => { for (let i = 0; i < 3; i++) { const a = -PI / 2 + i * 2 * PI / 3, t = frame(0, .5, a), b = a + 2 * PI / 3, r = frame(0, .5, b); q.moveTo(...t(3, .75)); q.lineTo(...r(3, -.75)); const e = r(3, -.75), d = Math.atan2(e[1] - t(3, .75)[1], e[0] - t(3, .75)[0]); q.lineTo(e[0] - 1.1 * cos(d - .6), e[1] - 1.1 * sin(d - .6)); } });
    /* клапан під клей: контрольні плашки друкаря */
    ["#00a3da", "#e2007a", "#ffe100", "#1a1a1a", BLUE, "#b9bdc8"].forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.arc(-SL - 6.6, -15 + i * 6, 1.7, 0, 7); c.fill(); });
    /* біги: лінії згину видавлені в картоні */
    h.strokeStyle = "rgba(20,20,20,.62)"; h.lineWidth = .75; h.lineCap = "butt"; h.beginPath();
    [-SL, -HX, HX, SR].forEach(x => { h.moveTo(x, -HY); h.lineTo(x, HY); });
    [-1, 1].forEach(s => { h.moveTo(-HX, s * (HY + .6)); h.lineTo(HX, s * (HY + .6)); h.moveTo(-HX, s * (HY + LID)); h.lineTo(HX, s * (HY + LID)); [[-SL, -HX], [HX, SR]].forEach(([a, b]) => { h.moveTo(a, s * (HY - .2)); h.lineTo(b, s * (HY - .2)); }); });
    h.stroke();
    return [c.canvas, m.canvas, h.canvas];
  }

  /* креслення: різ суцільною, згин пунктиром, розміри поруч */
  const OX = 118, OY = 140, OS = 280;
  function blueprint(k, fam) {
    const e = document.createElement("canvas"); e.width = e.height = Math.round(OS * k);
    const x = e.getContext("2d"); x.scale(k, k); x.translate(OX, OY); x.lineJoin = "round";
    const poly = pts => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.stroke(); };
    x.strokeStyle = "#eef2ff"; x.lineWidth = .55;
    const M = [];
    // один зовнішній контур: обходимо аркуш за годинниковою стрілкою
    const top = y => {
      const o = [], fl = (c, hw, rows, y0) => { rows.forEach(d => o.push([c - hw(d), y * -(y0 + d)])); [...rows].reverse().forEach(d => o.push([c + hw(d), y * -(y0 + d)])); };
      o.push([-SL - GLUE, y * -wallTop(-SL - GLUE)], [-SL, y * -wallTop(-SL - .01)]);
      fl(-HX - DL / 2, dustHW, DROWS, HY - SD); fl(0, lidHW, LROWS, HY); fl(HX + D / 2, dustHW, DROWS, HY - SD);
      o.push([SR, y * -HY], [SE, y * -HY]); return o;
    };
    M.push(...top(1), ...top(-1).reverse()); poly(M);
    x.setLineDash([2.6, 1.7]); x.strokeStyle = "#8fabff"; x.lineWidth = .5; x.beginPath();
    [-SL, -HX, HX, SR].forEach(q => { x.moveTo(q, -HY); x.lineTo(q, HY); });
    [-1, 1].forEach(s => { [[-SL + 1, -HX - 1], [-HX, HX], [HX + 1, SR - 1]].forEach(([a, b]) => { x.moveTo(a, s * HY); x.lineTo(b, s * HY); }); x.moveTo(-HX, s * (HY + LID)); x.lineTo(HX, s * (HY + LID)); });
    x.stroke(); x.setLineDash([]);
    // розміри
    x.strokeStyle = x.fillStyle = "#8c97c4"; x.lineWidth = .32; x.font = `500 5px ${fam.b}`; x.textAlign = "center"; x.textBaseline = "middle";
    const dim = (a, b, t, ver) => {
      const l = hypot(b[0] - a[0], b[1] - a[1]), n = (String(t).length * 2.9 + 3) / 2, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
      x.beginPath(); [[a, 1], [b, -1]].forEach(([p, d]) => { x.moveTo(...p); x.lineTo(cx - d * ux * n, cy - d * uy * n); x.moveTo(p[0] - uy * 2, p[1] + ux * 2); x.lineTo(p[0] + uy * 2, p[1] - ux * 2); }); x.stroke();
      x.save(); x.translate(cx, cy); if (ver) x.rotate(-PI / 2); x.fillText(t, 0, 0); x.restore();
    };
    dim([-SL, 82], [-HX, 82], D); dim([-HX, 111], [HX, 111], W); dim([HX, 82], [SR, 82], D); dim([SR, 60], [SE, 60], W);
    dim([133, -HY], [133, HY], H, true); dim([-SL - GLUE, 60], [-SL, 60], GLUE);
    return e;
  }

  /* ---------- шейдери ---------- */
  const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArrayShadow;
`;
  const NL = 16;                                   // світлових проб за кадр
  const VS = HEAD + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aT; layout(location=3) in vec3 aU;
uniform mat4 uM,uVP; out vec3 vP,vN,vT; out vec3 vU;
void main(){ vec4 p=uM*vec4(aP,1.); vP=p.xyz; vN=mat3(uM)*aN; vT=mat3(uM)*aT; vU=aU; gl_Position=uVP*p; }`;
  const CUT = `uniform float uCut; bool gone(vec2 q){ return uCut<1. && (q.x+q.y*.35+118.)/284.>uCut; }`;
  const FSH = HEAD + `in vec3 vU; ${CUT} void main(){ if(gone(vU.xy)) discard; }`;
  const LIGHT = `
in vec3 vP,vN,vT; in vec3 vU; layout(location=0) out vec4 o;
uniform sampler2DArrayShadow uSh; uniform mat4 uL[${NL}]; uniform vec4 uD[${NL}]; uniform vec3 uEye,uC,uKey; uniform float uT;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float vis(int i,vec3 p){ float a=6.2831*fract(ign(gl_FragCoord.xy)+uT*.618+float(i)*.37); vec4 q=uL[i]*vec4(p,1.);
  vec2 t=q.xy*.5+.5; if(any(greaterThan(abs(q.xy),vec2(1.)))) return 1.;
  return texture(uSh,vec4(t+vec2(cos(a),sin(a))*.0011,float(i),q.z*.5+.5)); }
`;
  const FS = HEAD + LIGHT + CUT + `
uniform sampler2D uCol,uMat,uNor,uBlu; uniform float uPrint,uEmb,uLine,uCr;
float card(vec3 d,vec3 c,vec2 h,float e){ c=normalize(c); vec3 u=normalize(cross(vec3(0,1,0),c)),v=cross(c,u); float k=dot(d,c); if(k<=.02) return 0.;
  vec2 q=abs(vec2(dot(d,u),dot(d,v))/k); return smoothstep(-e,e,h.x-q.x)*smoothstep(-e,e,h.y-q.y)*smoothstep(.02,.4,k); }
// студія: стельовий софтбокс, картка ліворуч, вузька смуга праворуч, контровий
vec3 env(vec3 d,float r){ float e=.1+r*1.1;
  vec3 c=mix(vec3(.07,.08,.14),vec3(.2,.22,.29),smoothstep(-.7,.8,d.y));
  c+=vec3(1.,.985,.96)*.8*card(d,vec3(-.35,1.,.35),vec2(.8,.5),e);
  c+=vec3(.97,.97,1.)*.72*card(d,vec3(-.95,.18,.62),vec2(.42,.8),e+.16);
  c+=vec3(.86,.91,1.)*.7*card(d,vec3(1.,.12,.45),vec2(.2,.9),e);
  c+=vec3(.75,.83,1.)*.5*card(d,vec3(.1,.55,-1.),vec2(1.1,.36),e);
  return c; }
float D_(float nh,float a){ float d=nh*nh*(a*a-1.)+1.; return a*a/(3.14159*d*d); }
void main(){
  vec2 q=vU.xy; if(gone(q)) discard;
  int kind=int(vU.z+.5); vec3 N=normalize(vN),V=normalize(uEye-vP),Ng=N;
  vec3 col=vec3(.86,.855,.835); float met=0.,rgh=.72,cav=0.;
  vec2 t=vec2((q.x+${TX}.)/${TS}.,(${TY}.-q.y)/${TS}.);
  if(kind==0){
    float pr=smoothstep(-.4,.4,uPrint-q.x);
    vec4 nm=texture(uNor,t); vec3 a=texture(uCol,t).rgb,m=texture(uMat,t).rgb; a*=a;
    vec2 g=(nm.xy*2.-1.); g*=step(vec2(.006),abs(g));
    float cr=smoothstep(.5,.3,nm.z)*uCr;                   // біги видно й до друку
    vec3 T=normalize(vT-N*dot(N,vT)),B=cross(N,T);
    float am=mix(uEmb*pr*step(.47,nm.z),1.,cr);
    float gr=vn(q*7.)*.6+vn(q*17.)*.4;
    vec2 pg=vec2(vn(q*9.+3.1)-.5,vn(q*9.+17.7)-.5)*(.02+.035*m.r*pr);
    N=normalize(N-(T*(g.x*am*.9+pg.x)+B*(g.y*am*.9+pg.y)));
    cav=(nm.w*2.-1.)*am;
    met=m.r*pr; rgh=mix(.7,mix(.62,.36,m.r),pr); rgh=mix(rgh,.2,m.g*pr); rgh=mix(rgh,.24,m.b*pr);
    // фольга переливається: синій → лаванда → блакить, залежно від кута
    float ph=.5+.5*sin(6.283*(dot(N,V)*1.35+q.x*.011+q.y*.0075));
    vec3 ir=mix(mix(vec3(.035,.13,.86),vec3(.40,.27,.92),smoothstep(0.,.55,ph)),vec3(.45,.78,.98),smoothstep(.6,1.,ph));
    a=mix(a,ir,m.g*.92);
    col=mix(col,a,pr)*(1.+(gr-.5)*.035);
    vec4 bl=texture(uBlu,vec2((q.x+${OX}.)/${OS}.,(${OY}.-q.y)/${OS}.));
    col=mix(col,vec3(.03,.1,.72),bl.a*uLine*(1.-pr)*.8);
    // свіжа фарба на межі валика
    float ed=exp(-abs(uPrint-q.x)*.55)*step(q.x,uPrint)*step(uPrint,${(SE + 8).toFixed(1)}); rgh=mix(rgh,.22,ed); col*=1.-.12*ed;
  } else if(kind==1){ col=vec3(.83,.825,.8)*(1.+(vn(q*vec2(2.,24.))-.5)*.05); }
  else { col=vec3(.8,.795,.77)*(.9+.2*vn(q*30.)); }
  if(dot(N,V)<0.) N=normalize(N-V*dot(N,V)*1.02);
  float nv=max(dot(N,V),.02),al=max(rgh*rgh,.02);
  vec3 F0=mix(vec3(.04),col,met),dif=vec3(0.),sp=vec3(0.); float av=0.,aw=0.;
  vec3 P=vP+Ng*.55;
  for(int i=0;i<${NL};i++){ vec3 L=uD[i].xyz; float ty=uD[i].w,nl=dot(N,L),ng=dot(Ng,L); if(ty>1.5){ float w=max(ng,0.); aw+=w; if(ng>0.){ float s=vis(i,P); av+=w*s; dif+=s*max(nl,0.)*mix(vec3(.24,.27,.4),vec3(.52,.56,.7),L.y)*.2; } }
    else if(nl>0.&&ng>-.02){ float s=vis(i,P)*smoothstep(-.02,.06,ng); vec3 lc=ty<.5?uKey*.24:vec3(.72,.82,1.)*.2; vec3 h=normalize(L+V); float nh=max(dot(N,h),0.),vh=max(dot(V,h),0.);
      dif+=lc*nl*s; float k=al*.5; float G=1./((nv*(1.-k)+k)*(nl*(1.-k)+k)*4.); sp+=lc*nl*s*D_(nh,max(al,.03))*G*(F0+(1.-F0)*pow(1.-vh,5.))*3.14159*.55; } }
  float ao=aw>0.?av/aw:.4; ao=mix(.3,1.,ao)*(1.+cav*.5);
  vec3 R=reflect(-V,N); R=normalize(R*330.+(vP-uC));
  vec3 Fr=F0+(max(vec3(1.-rgh),F0)-F0)*pow(1.-nv,5.);
  vec3 E=env(R,rgh);
  vec3 c=col*(1.-met)*(dif+vec3(.055,.06,.085)*ao)+sp+E*Fr*ao*mix(.45,1.,met);
  o=vec4(c*(1.+cav*.28),1.);
}`;
  const FFL = HEAD + LIGHT + `uniform vec3 uFl; uniform float uR;
void main(){ vec3 k=vec3(0.); vec3 P=vP+vec3(0,.12,0);
  for(int i=0;i<${NL};i++){ vec3 L=uD[i].xyz; if(L.y<=0.) continue; float s=vis(i,P); float ty=uD[i].w; k+=s*L.y*(ty>1.5?vec3(.40,.44,.60)*.32:ty<.5?uKey*.4:vec3(.72,.82,1.)*.16); }
  float r=length(vP.xz-uFl.xz)/uR; float g=vn(vP.xz*1.7)*.5+vn(vP.xz*6.)*.5;
  vec3 c=vec3(.013,.018,.050)*k*(.93+.14*g); o=vec4(c,exp(-r*r*1.15)); }`;
  const FBL = HEAD + `in vec3 vP,vU; layout(location=0) out vec4 o; uniform sampler2D uBlu; uniform float uGrow,uA;
void main(){ vec4 b=texture(uBlu,vec2((vU.x+${OX}.)/${OS}.,(${OY}.-vU.y)/${OS}.)); float r=length(vU.xy-vec2(4.,0.))/168.; float m=smoothstep(uGrow,uGrow-.04,r); float ed=smoothstep(.10,.0,uGrow-r)*m;
  b*=m*uA; o=vec4(b.rgb*b.rgb*(.72+1.6*ed),b.a); }`;
  const VQ = HEAD + `out vec2 t; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); t=p*.5+.5; gl_Position=vec4(p,0,1); }`;
  const FBLUR = HEAD + `in vec2 t; out vec4 o; uniform sampler2D uS; uniform vec2 uX; uniform vec2 uSg;
void main(){ vec2 s=vec2(0.),w=vec2(0.); for(int i=-14;i<=14;i++){ float f=float(i); vec2 g=exp(-f*f/(2.*uSg*uSg)); vec4 c=texture(uS,t+uX*f); s+=c.rg*g; w+=g; } o=vec4(s/w,0,1); }`;
  const FNOR = HEAD + `in vec2 t; out vec4 o; uniform sampler2D uS; uniform float uK; 
float H(vec2 p){ vec2 c=texture(uS,p).rg; return c.x*.62+c.y*.38; }
void main(){ vec2 e=vec2(1./float(textureSize(uS,0).x),0.); float dx=H(t+e)-H(t-e),dy=H(t-e.yx)-H(t+e.yx); vec2 c=texture(uS,t).rg;
  o=vec4(clamp(vec2(dx,dy)*uK*.62,-1.,1.)*.5+.5,c.y,clamp((c.x-c.y)*2.2,-1.,1.)*.5+.5); }`;
  const FCOPY = HEAD + `in vec2 t; out vec4 o; uniform sampler2D uS; void main(){ o=texture(uS,t); }`;
  const FOUT = HEAD + `in vec2 t; out vec4 o; uniform sampler2D uS; uniform vec3 uBg; 
vec3 tm(vec3 x){ x*=1.12; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec4 c=texture(uS,t); vec3 s=pow(tm(c.rgb),vec3(1./2.2)); s=mix(uBg,s,clamp(c.a,0.,1.)); float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); o=vec4(s+(n-.5)/255.,1.); }`;

  /* ---------- матриці ---------- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const nrm = v => { const l = hypot(...v) || 1; return v.map(x => x / l); };
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  /* ---------- рендер ---------- */
  function mount(cv, opt) {
    const gl = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) return null;
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const small = matchMedia("(max-width:760px)").matches, SM = small ? 512 : 1024, K = small ? 7.6 : 11.4;
    const prog = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
        if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h));
        gl.attachShader(p, h);
      }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i).name.replace("[0]", ""); u[q] = gl.getUniformLocation(p, q); }
      return { p, u };
    };
    const S = { box: prog(VS, FS), sh: prog(VS, FSH), fl: prog(VS, FFL), bl: prog(VS, FBL), blur: prog(VQ, FBLUR), nor: prog(VQ, FNOR), copy: prog(VQ, FCOPY), out: prog(VQ, FOUT) };

    const M = makeMesh();
    const geo = (v, i, dyn) => {
      const a = gl.createVertexArray(), b = gl.createBuffer(), e = gl.createBuffer(); gl.bindVertexArray(a);
      gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, v, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW);
      [0, 3, 6, 9].forEach((o, k) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, FL * 4, o * 4); });
      return { a, b, n: i.length };
    };
    const quad = (r, xz) => { const v = []; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => xz ? v.push(a * r, 0, b * r, 0, 1, 0, 1, 0, 0, 0, 0, 0) : v.push(a, b, 0, 0, 0, 1, 1, 0, 0, a, b, 0)); return new Float32Array(v); };
    const Gm = geo(M.v, M.idx, true), Gf = geo(quad(1400, true), new Uint16Array([0, 1, 2, 0, 2, 3]));
    const bv = quad(1, false); for (let i = 0; i < 4; i++) { const q = i * FL, s = bv[q] > 0 ? OS - OX : -OX, v = bv[q + 1] > 0 ? OY : OY - OS; bv[q] = bv[q + 9] = s; bv[q + 1] = bv[q + 10] = v; }
    const Gb = geo(bv, new Uint16Array([0, 1, 2, 0, 2, 3])), VE = gl.createVertexArray();

    /* текстури */
    const tex = (src, mip, pre) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre);
      if (src.getContext) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, src.f, src.w, src.h, 0, gl.RGBA, src.t, null);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (mip) { gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
      return t;
    };
    const fbo = t => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; };
    const bind = (n, t, k = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(k, t); };
    const tri = () => { gl.bindVertexArray(VE); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    let TT = null;
    const fam = { d: getComputedStyle(cv).getPropertyValue("--f-display").trim() || "serif", b: getComputedStyle(cv).getPropertyValue("--f-body").trim() || "sans-serif" };
    function textures() {
      const [c, m, h] = paint(K, opt.mark, opt.text, fam), n = h.width;
      const hf = { f: gl.RGBA16F, t: gl.HALF_FLOAT, w: n, h: n };
      const t0 = tex(h), t1 = tex(hf), t2 = tex(hf), tn = tex({ f: gl.RGBA8, t: gl.UNSIGNED_BYTE, w: n, h: n });
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.viewport(0, 0, n, n);
      const f1 = fbo(t1), f2 = fbo(t2), f3 = fbo(tn);
      gl.useProgram(S.blur.p); gl.uniform1i(S.blur.u.uS, 0); gl.uniform2f(S.blur.u.uSg, .11 * K, .42 * K);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f1); bind(0, t0); gl.uniform2f(S.blur.u.uX, 1 / n, 0); tri();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f2); bind(0, t1); gl.uniform2f(S.blur.u.uX, 0, 1 / n); tri();
      gl.useProgram(S.nor.p); gl.uniform1i(S.nor.u.uS, 0); gl.uniform1f(S.nor.u.uK, K / 2);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f3); bind(0, t2); tri();
      bind(0, tn); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      [f1, f2, f3].forEach(f => gl.deleteFramebuffer(f)); [t0, t1, t2].forEach(t => gl.deleteTexture(t));
      const old = TT; TT = { col: tex(c, true), mat: tex(m, true), nor: tn, blu: old ? old.blu : tex(blueprint(small ? 5 : 8, fam), true, true) };
      if (old) ["col", "mat", "nor"].forEach(k => gl.deleteTexture(old[k]));
      [c, m, h].forEach(e => { e.width = e.height = 0; });
    }

    /* тіні: масив карт глибини */
    const sh = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, sh);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.DEPTH_COMPONENT16, SM, SM, NL);
    [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D_ARRAY, a, b));
    const sf = Array.from({ length: NL }, (_, i) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, sh, 0, i); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return f; });

    /* кадр: HDR + MSAA → накопичення → екран */
    let F = null, vw = 0, vh = 0, scale = 1;
    function size() {
      const r = cv.getBoundingClientRect(), d = min(devicePixelRatio || 1, small ? 2 : 2) * scale, w = max(2, Math.round(r.width * d)), h = max(2, Math.round(r.height * d));
      if (F && w === vw && h === vh) return;
      vw = cv.width = w; vh = cv.height = h;
      if (F) { gl.deleteFramebuffer(F.ms); gl.deleteRenderbuffer(F.rc); gl.deleteRenderbuffer(F.rd); [F.cur, F.acc].forEach(q => { gl.deleteFramebuffer(q.f); gl.deleteTexture(q.t); }); }
      const mx = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES), ns = mx && mx.length ? min(4, mx[0]) : 0;
      const rb = f => { const b = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, b); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ns, f, w, h); return b; };
      const rc = rb(gl.RGBA16F), rd = rb(gl.DEPTH_COMPONENT24), ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
      const rt = () => { const t = tex({ f: gl.RGBA16F, t: gl.HALF_FLOAT, w, h }); return { t, f: fbo(t) }; };
      F = { ms, rc, rd, cur: rt(), acc: rt() }; dirty = true;
    }

    /* стан */
    let gr = 1, f = 1, ft = 1, anim = null, dirty = true, n = 0, raf = 0, alive = true, built = -1, A = null, seen = false;
    const ACC = small ? 14 : 28, U = { y: 0, p: 0, vy: 0, vp: 0, on: false, home: 0 }, LX = { x: 0, t: 0 };
    let bb = null;

    const st = v => {                              // етапи повзунка
      const g = sat((v - .5) / .5);
      return { g, grow: gr * 1.08, cut: sat((v - .05) / .17), print: mix(-90, SE + 12, sat((v - .27) / .15)), emb: seg(v, .38, .49), ov: 1 - seg(v, .5, .56), dim: 1 };
    };
    const view = g => {
      const a = seg(g, .02, .8);
      return { yaw: mix(-.16, -.62, a), pit: mix(1.02, .36, seg(g, .1, .86)) };
    };

    function pose() {
      const s = st(f);
      if (built !== s.g) {
        A = fold(M, s.g); built = s.g;
        gl.bindBuffer(gl.ARRAY_BUFFER, Gm.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, M.v);
      }
      const ct = cos(A.tilt), sn = sin(A.tilt), V = M.v; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let i = 0; i < V.length; i += FL) { const x = V[i], y = V[i + 1] * ct - V[i + 2] * sn, z = V[i + 1] * sn + V[i + 2] * ct; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      const w0 = view(s.g), yaw = w0.yaw + U.y, pit = max(.05, min(1.45, w0.pit + U.p)), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, cy = cos(yaw), sy = sin(yaw);
      // M = Ry(yaw) · T(-центр, на підлогу) · Rx(нахил)
      const Mx = mul(new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]), mul(new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -cx, -y0, -cz, 1]), new Float32Array([1, 0, 0, 0, 0, ct, sn, 0, 0, -sn, ct, 0, 0, 0, 0, 1])));
      const C = [0, (y1 - y0) / 2, 0], dir = [0, sin(pit), cos(pit)], up = [0, cos(pit), -sin(pit)], ty = .2126, tx = ty * vw / vh;
      // відстань: щоб модель лягла в кадр у своєму звичному повороті
      const yw = w0.yaw, c2 = cos(yw), s2 = sin(yw), pd = opt.pad || [.86, .8]; let dist = 0;
      for (let i = 0; i < V.length; i += FL * 3) {
        const X = V[i] - cx, Y = V[i + 1] * ct - V[i + 2] * sn - y0 - C[1], Z = V[i + 1] * sn + V[i + 2] * ct - cz, a = X * c2 + Z * s2, b = -X * s2 + Z * c2, dz = Y * dir[1] + b * dir[2], du = Y * up[1] + b * up[2];
        dist = max(dist, abs(a) / (tx * pd[0]) + dz, abs(du) / (ty * pd[1]) + dz);
      }
      const R = hypot(x1 - x0, y1 - y0, z1 - z0) / 2;
      return { s, Mx, C, dir, up, dist, tx, ty, R, h: y1 - y0 };
    }

    const kSeq = i => [(i * .7548776662) % 1, (i * .5698402910) % 1];
    function lights(P, k) {
      const g = P.s.g, low = 1 - seg(g, .2, .8), ax = LX.x * .5;
      const key = nrm([-.55 + ax, mix(.86, .52, low), mix(.62, -.42, low)]), rim = nrm([.92 + ax * .4, mix(.5, .42, low), mix(.34, .5, low)]);
      const D4 = [], L4 = new Float32Array(16 * NL), cfg = [];
      for (let i = 0; i < NL; i++) {
        let d, ty;
        if (i < 6 || (i >= 6 && i < 9)) {
          const kx = i < 6, c = kx ? key : rim, r = kx ? .17 : .22, q = kSeq(i + 1 + k * NL), a = q[0] * 2 * PI, m = r * sqrt(kx ? ((i + q[1]) / 6) : ((i - 6 + q[1]) / 3));
          const u = nrm(crs([0, 1, 0], c)), v = crs(c, u); d = nrm([0, 1, 2].map(j => c[j] + m * (cos(a) * u[j] + sin(a) * v[j]))); ty = kx ? 0 : 1;
        } else { const q = kSeq(i * 3 + 7 + k * 5), a = ((i - 9 + q[0]) / 7) * 2 * PI, y = mix(.06, 1, q[1]), r = sqrt(max(0, 1 - y * y)); d = [r * cos(a), y, r * sin(a)]; ty = 2; }
        cfg.push(d); D4.push(...d, ty);
        const u = nrm(crs(abs(d[1]) > .95 ? [1, 0, 0] : [0, 1, 0], d)), v = crs(d, u), R = P.R * 1.03, Z = 5 * R, C = P.C;
        // глибина від джерела: 0 — найближче, 1 — 5R углиб
        L4.set([u[0] / R, v[0] / R, -2 * d[0] / Z, 0, u[1] / R, v[1] / R, -2 * d[1] / Z, 0, u[2] / R, v[2] / R, -2 * d[2] / Z, 0, -dot(u, C) / R, -dot(v, C) / R, 2 * (R + dot(d, C)) / Z - 1, 1], i * 16);
      }
      return { D4: new Float32Array(D4), L4 };
    }

    function draw() {
      const P = pose(), s = P.s, L = lights(P, n);
      /* 1. тіні */
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.viewport(0, 0, SM, SM); gl.useProgram(S.sh.p); gl.bindVertexArray(Gm.a);
      gl.uniformMatrix4fv(S.sh.u.uM, false, P.Mx); gl.uniform1f(S.sh.u.uCut, s.cut); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.4, 2);
      for (let i = 0; i < NL; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, sf[i]); gl.clear(gl.DEPTH_BUFFER_BIT); if (s.cut > 0) { gl.uniformMatrix4fv(S.sh.u.uVP, false, L.L4.subarray(i * 16, i * 16 + 16)); gl.drawElements(gl.TRIANGLES, Gm.n, gl.UNSIGNED_SHORT, 0); } }
      gl.disable(gl.POLYGON_OFFSET_FILL);
      /* 2. камера; на стоп-кадрі кожна проба зсунута на частку пікселя */
      const j = n ? kSeq(n) : [.5, .5], ds = P.dist, lift = (opt.lift || 0) * ds * P.ty, T = P.C.map((c, i) => c - P.up[i] * lift), E = T.map((c, i) => c + P.dir[i] * ds);
      const r = [1, 0, 0], u = P.up, z = P.dir, ne = max(20, ds - 420), fa = ds + 2200;
      const Vw = new Float32Array([r[0], u[0], z[0], 0, r[1], u[1], z[1], 0, r[2], u[2], z[2], 0, -dot(r, E), -dot(u, E), -dot(z, E), 1]);
      const Pr = new Float32Array([1 / P.tx, 0, 0, 0, 0, 1 / P.ty, 0, 0, (j[0] - .5) * 2 / vw, (j[1] - .5) * 2 / vh, -(fa + ne) / (fa - ne), -1, 0, 0, -2 * fa * ne / (fa - ne), 0]);
      const VP = mul(Pr, Vw), I = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, F.ms); gl.viewport(0, 0, vw, vh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const common = p => { gl.useProgram(p.p); const q = p.u; gl.uniformMatrix4fv(q.uVP, false, VP); if (q.uSh) { bind(5, sh, gl.TEXTURE_2D_ARRAY); gl.uniform1i(q.uSh, 5); gl.uniformMatrix4fv(q.uL, false, L.L4); gl.uniform4fv(q.uD, L.D4); gl.uniform3f(q.uKey, 1.06, 1.0, .93); gl.uniform1f(q.uT, n); } if (q.uEye) gl.uniform3fv(q.uEye, E); if (q.uC) gl.uniform3fv(q.uC, P.C); };
      common(S.fl); gl.uniformMatrix4fv(S.fl.u.uM, false, I); gl.uniform3f(S.fl.u.uFl, 0, 0, 0); gl.uniform1f(S.fl.u.uR, P.R * mix(1.75, 2.5, s.g)); gl.depthMask(false); gl.bindVertexArray(Gf.a); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
      if (s.ov > 0) {
        common(S.bl); gl.uniformMatrix4fv(S.bl.u.uM, false, P.Mx); bind(3, TT.blu); gl.uniform1i(S.bl.u.uBlu, 3); gl.uniform1f(S.bl.u.uGrow, s.grow); gl.uniform1f(S.bl.u.uA, s.ov);
        gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(Gb.a); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
      }
      gl.depthMask(true);
      if (s.cut > 0) {
        common(S.box); const q = S.box.u; gl.uniformMatrix4fv(q.uM, false, P.Mx);
        [["uCol", TT.col], ["uMat", TT.mat], ["uNor", TT.nor], ["uBlu", TT.blu]].forEach(([a, t], i) => { bind(i, t); gl.uniform1i(q[a], i); });
        gl.uniform1f(q.uPrint, s.print); gl.uniform1f(q.uEmb, s.emb); gl.uniform1f(q.uCut, s.cut); gl.uniform1f(q.uLine, 1); gl.uniform1f(q.uCr, mix(1, .12, seg(s.g, 0, .5)));
        gl.bindVertexArray(Gm.a); gl.drawElements(gl.TRIANGLES, Gm.n, gl.UNSIGNED_SHORT, 0);
      }
      /* 3. згортаємо MSAA, накопичуємо, виводимо */
      gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.cur.f); gl.blitFramebuffer(0, 0, vw, vh, 0, 0, vw, vh, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, F.acc.f); gl.useProgram(S.copy.p); bind(0, F.cur.t); gl.uniform1i(S.copy.u.uS, 0);
      if (n) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / (n + 1)); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); } tri(); gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(S.out.p); bind(0, F.acc.t); gl.uniform1i(S.out.u.uS, 0); gl.uniform3fv(S.out.u.uBg, opt.bg || [.043, .063, .133]); tri();
    }

    /* цикл: рухається — малюємо, стоїть — дошліфовуємо кадр і спиняємось */
    let last = 0, slow = 0;
    function tick(t) {
      raf = 0; if (!alive || !TT || !seen) return;
      const dt = min(50, t - last || 16); last = t;
      if (anim) { let k = sat((t - anim.t0) / anim.d); if (anim.draw) { gr = seg(k, 0, .24); k = sat((k - .2) / .8); } const e = anim.e(k); ft = f = mix(anim.a, anim.b, e); if (anim.home) { U.y = mix(anim.uy, 0, e); U.p = mix(anim.up, 0, e); } dirty = true; if (k >= 1) { const cb = anim.cb; anim = null; cb && cb(); } }
      else if (abs(ft - f) > 1e-4) { f += (ft - f) * (1 - Math.exp(-dt / 55)); if (abs(ft - f) < 4e-4) f = ft; dirty = true; }
      if (!U.on && (abs(U.vy) + abs(U.vp) > 2e-5)) { U.y += U.vy * dt; U.p += U.vp * dt; const k = Math.exp(-dt / 260); U.vy *= k; U.vp *= k; dirty = true; }
      if (abs(LX.t - LX.x) > .002) { LX.x += (LX.t - LX.x) * (1 - Math.exp(-dt / 140)); dirty = true; }
      size();
      if (dirty) {
        n = 0; dirty = false; opt.onframe && opt.onframe(f);
        if (dt > 30) { if (++slow > 14 && scale > .55) { scale *= .8; slow = 0; } } else slow = max(0, slow - 1);
      }
      draw(); n++;
      if (n < ACC || anim || dirty || abs(ft - f) > 1e-4 || abs(LX.t - LX.x) > .002) wake();
    }
    const wake = () => { if (!raf && alive) raf = requestAnimationFrame(tick); };
    const poke = () => { dirty = true; wake(); };

    /* обертання мишею, пальцем і стрілками */
    let px = 0, py = 0, pt = 0;
    cv.addEventListener("pointerdown", e => { if (e.button) return; U.on = true; U.vy = U.vp = 0; px = e.clientX; py = e.clientY; pt = e.timeStamp; if (anim && anim.home) anim.home = false; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* синтетична подія */ } cv.classList.add("on"); opt.ontouch && opt.ontouch(); });
    cv.addEventListener("pointermove", e => {
      if (e.pointerType === "mouse") { const r = cv.getBoundingClientRect(); LX.t = ((e.clientX - r.left) / r.width - .5) * 2; wake(); }
      if (!U.on) return;
      const dx = e.clientX - px, dy = e.clientY - py, dt = max(8, e.timeStamp - pt), k = 5.2 / max(420, cv.clientWidth * .62); px = e.clientX; py = e.clientY; pt = e.timeStamp;
      U.y += dx * k; const b = view(st(f).g).pit, p1 = max(.05, min(1.45, b + U.p + dy * k * .7)) - b; U.vp = (p1 - U.p) / dt * .6; U.p = p1; U.vy = dx * k / dt; poke();
    });
    const up = e => { if (!U.on) return; U.on = false; if (e.timeStamp - pt > 70) U.vy = U.vp = 0; cv.classList.remove("on"); wake(); };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(k => cv.addEventListener(k, up));
    cv.addEventListener("pointerleave", () => { LX.t = 0; wake(); });
    cv.addEventListener("keydown", e => { const d = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (!d) return; e.preventDefault(); opt.ontouch && opt.ontouch(); U.vy = d[0] / 260; U.vp = d[1] / 260; wake(); });
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); alive = false; opt.onlost && opt.onlost(); });
    new ResizeObserver(() => { dirty = true; if (seen) wake(); }).observe(cv);
    new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) poke(); }, { rootMargin: "80px" }).observe(cv);

    textures(); size();
    const ease = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
    return {
      get f() { return f; }, get n() { return n; }, get busy() { return !!anim; },
      set(v) { anim = null; gr = 1; ft = sat(v); wake(); },
      jump(v) { anim = null; gr = 1; ft = f = sat(v); poke(); },
      go(v, d = 1200, home = true, cb, lin, draw) { U.vy = U.vp = 0; U.y = ((U.y + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; anim = { a: f, b: sat(v), d, t0: performance.now(), home, uy: U.y, up: U.p, cb, draw, e: lin ? k => k : ease }; wake(); },
      stop() { anim = null; ft = f; gr = 1; },
      spin(y, p) { U.y = y; U.p = p; poke(); },
      shot() { for (n = 0; n < 48; n++) { size(); draw(); } return cv.toDataURL("image/jpeg", .9); }
    };
  }

  window.Box3D = { mount };
})();
