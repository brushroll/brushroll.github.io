/* Логіка сторінки: мови, пензель у банері, калькулятор, картини, контакти, форма. */
(function () {
  "use strict";

  /* ===== Налаштування — заміни на свої ===== */
  const CONFIG = {
    brand: "Rozmai",          // назва студії
    email: "mryndzak38@gmail.com",    // куди приходять заявки (видно на сайті)
    phone: "",                        // телефон, напр. "+48 512 345 678"; порожньо — рядок схований
    instagram: "",                    // нік без @; порожньо — посилання сховане
    telegram: "MykhailoRyndzak",                     // нік без @ (t.me/нік); порожньо — посилання сховане
    whatsapp: "+380508768859",                     // номер з кодом країни, напр. "+48 512 345 678"; порожньо — сховано
    minOrder: 200,                    // мінімальна сума замовлення муралу, €
    volume: { from: 4, to: 60, start: 0.04, max: 0.3 }, // знижка за площу: з 4 м² одразу 4%, далі плавно до 30% від 60 м²
    levels: { simple: 50, medium: 120, high: 180, real: 320 }, // € за м² за рівнем деталізації; +20% 29.11.2026 (було 220/320/450/1200), real 1440 → 1000 3.12.2026; 15.12.2026: Деталізований 90→120, Ілюстративний 125→180, Реалістичний 230→320; ринок PL 2026: 150–300 / 250–400 / 350–500 / 400–900)
    paintings: {                      // картина = основа + м² полотна × ставка рівня, округлено до 10 €
      base: 70,                       // підрамник, ґрунт, лак, доставка й монтаж, €
      min: 155,                       // мінімальна ціна картини, €
      side: [20, 300],                // допустима довжина сторони полотна, см
      size: { from: 0.35, to: 2.5, max: 0.55 }, // знижка за формат: 0 до 0,35 м² (= 50×70), росте до 55% від 2,5 м² — 5.12.2026 посилено двічі (було to 3 / max 0,3), бо великі формати виходили надто дорогі
      bases: { simple: 60 },            // своя основа для рівня, €
      mins: { simple: 120 },            // свій мінімум для рівня, € — нижчий за ціну 50×70, щоб формати не збігалися
      rates: { simple: 230, medium: 350, high: 525, real: 1130 }, // € за м² полотна; simple 130 → 230 5.12.2026, бо мінімум зрівнював 50×70 і 80×100
      // € за м² полотна, знижено на 25% у листопаді 2026 (ринок PL 2026: реалістична олія 50×70 на замовлення ≈ 1850–1950 zł, проста абстракція 50×70–100×70 ≈ 450–800 zł)
      sizes: { s: { w: 50, h: 70 }, m: { w: 80, h: 100 }, l: { w: 100, h: 150 }, xl: { w: 120, h: 240 } } // готові формати, см
    }
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = k => (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const f1 = n => Math.round(n * 10) / 10;
  const root = document.documentElement;
  const RM = root.classList.contains("rm");

  /* ===== Тексти й мови ===== */
  const LANGS = {
    pl: { label: "PL", loc: "pl-PL", og: "pl_PL", m2: "m²", cm: "cm" },
    en: { label: "EN", loc: "en-GB", og: "en_GB", m2: "m²", cm: "cm" },
    uk: { label: "UA", loc: "uk-UA", og: "uk_UA", m2: "м²", cm: "см" }
  };
  const T = window.T || {};
  const pl = {};
  $$("[data-i18n]").forEach(el => { pl[el.dataset.i18n] = el.innerHTML.trim(); });
  $$("[data-i18n-aria]").forEach(el => { pl[el.dataset.i18nAria] = el.getAttribute("aria-label"); });
  $$("[data-i18n-ph]").forEach(el => { pl[el.dataset.i18nPh] = el.getAttribute("placeholder"); });
  $$("[data-i18n-alt]").forEach(el => { pl[el.dataset.i18nAlt] = el.getAttribute("alt"); });
  T.pl = Object.assign(pl, T.pl);

  let lang = "pl";
  function t(key, vars) {
    let s = (T[lang] && T[lang][key]) ?? T.pl[key] ?? "";
    s = s.replace(/\{brand\}/g, CONFIG.brand);
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, n) => (n in vars ? vars[n] : m));
    return s;
  }
  const fmtN = (n, d = 2) => new Intl.NumberFormat(LANGS[lang].loc, { maximumFractionDigits: d }).format(n);
  const money = n => new Intl.NumberFormat(LANGS[lang].loc, { maximumFractionDigits: 0 }).format(n) + " €";

  function initialLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "ua") return "uk";
    if (LANGS[q]) return q;
    try { const s = localStorage.getItem("mural-lang"); if (LANGS[s]) return s; } catch (e) { /* без сховища */ }
    for (const n of navigator.languages || [navigator.language || ""]) {
      const c = String(n).slice(0, 2).toLowerCase();
      if (c === "pl" || c === "en" || c === "uk") return c;
    }
    return "pl";
  }

  function setLang(l, fromUser) {
    lang = LANGS[l] ? l : "pl";
    root.lang = lang;
    $$("[data-i18n]").forEach(el => { el.innerHTML = t(el.dataset.i18n); });
    $$("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    $$("[data-i18n-ph]").forEach(el => el.setAttribute("placeholder", t(el.dataset.i18nPh)));
    $$("[data-i18n-alt]").forEach(el => el.setAttribute("alt", t(el.dataset.i18nAlt)));
    $$("[data-brand]").forEach(el => { el.textContent = CONFIG.brand; });
    document.title = t("meta.title");
    const md = $('meta[name="description"]'); if (md) md.content = t("meta.desc");
    const og = $('meta[property="og:locale"]'); if (og) og.content = LANGS[lang].og;
    $$(".lang-cur").forEach(el => { el.textContent = LANGS[lang].label; });
    $$('[role="menuitemradio"][data-lang]').forEach(b => b.setAttribute("aria-checked", String(b.dataset.lang === lang)));
    $$(".seg [data-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    // посилання на сайт дизайну веде тією самою мовою
    $$('a[href^="design/"]').forEach(a => { a.setAttribute("href", "design/?lang=" + lang); });
    syncBurgerLabel();
    renderPaint(true);
    renderCalc(true);
    formStatus("");
    if (fromUser) {
      try { localStorage.setItem("mural-lang", lang); } catch (e) { /* без сховища */ }
      const u = new URL(location.href); u.searchParams.set("lang", lang);
      history.replaceState(history.state, "", u);
    }
  }

  /* Мовне меню в шапці */
  const langWrap = $("#lang"), langBtn = $(".lang-btn"), langMenu = $("#lang-menu");
  const langItems = $$("button", langMenu);
  function openLang(open, focusItem) {
    langMenu.hidden = !open;
    langBtn.setAttribute("aria-expanded", String(open));
    if (open && focusItem) (langMenu.querySelector('[aria-checked="true"]') || langItems[0]).focus();
  }
  langBtn.addEventListener("click", e => openLang(langMenu.hidden, e.detail === 0));
  langBtn.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); openLang(true, true); }
  });
  langMenu.addEventListener("keydown", e => {
    const i = langItems.indexOf(document.activeElement);
    let n = -1;
    if (e.key === "ArrowDown") n = (i + 1) % langItems.length;
    else if (e.key === "ArrowUp") n = (i - 1 + langItems.length) % langItems.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = langItems.length - 1;
    else if (e.key === "Tab") openLang(false);
    if (n > -1) { e.preventDefault(); langItems[n].focus(); }
  });
  document.addEventListener("click", e => {
    if (!langMenu.hidden && !langWrap.contains(e.target)) openLang(false);
    const b = e.target.closest("[data-lang]");
    if (!b) return;
    setLang(b.dataset.lang, true);
    if (langMenu.contains(b)) { openLang(false); langBtn.focus(); }
  });

  /* Бургер-меню на мобільному */
  const burger = $("#burger"), menu = $("#menu");
  function syncBurgerLabel() {
    burger.setAttribute("aria-label", t(burger.getAttribute("aria-expanded") === "true" ? "menu.close" : "menu.open"));
  }
  function setMenu(open) {
    menu.hidden = !open;
    burger.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
    syncBurgerLabel();
  }
  burger.addEventListener("click", () => setMenu(menu.hidden));
  menu.addEventListener("click", e => { if (e.target.closest("[data-close]")) setMenu(false); });
  matchMedia("(min-width: 901px)").addEventListener("change", e => { if (e.matches) setMenu(false); });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!langMenu.hidden) { openLang(false); langBtn.focus(); }
    else if (!menu.hidden) { setMenu(false); burger.focus(); }
  });

  /* Шапка після прокрутки */
  const hdr = $("#hdr");
  const onHdr = () => hdr.classList.toggle("scrolled", scrollY > 8);

  /* ===== Банер: акордеон з роботами =====
     На десктопі активна картка розкривається, решта стоять вузькими смугами з підписом.
     На мобільному картки гортаються пальцем, стрілки переходять на сусідню. */
  if ($("#acc")) {
  const acc = $("#acc"), accItems = $$(".acc-i", acc), accTabs = $$(".acc-tab", acc);
  const accCur = $("#acc-cur"), mqAcc = matchMedia("(max-width: 900px)"), accN = accItems.length;
  let accI = 0;
  function setAcc(i, focus) {
    accI = (i + accN) % accN;
    accItems.forEach((it, k) => {
      const on = k === accI;
      it.classList.toggle("on", on);
      accTabs[k].setAttribute("aria-expanded", String(on));
      $(".acc-p", it).inert = !on && !mqAcc.matches;
    });
    accCur.textContent = String(accI + 1).padStart(2, "0");
    if (focus) $(".acc-h", accItems[accI]).focus({ preventScroll: true });
  }
  const accStep = () => accItems[1].offsetLeft - accItems[0].offsetLeft;
  function goAcc(d) {
    if (!mqAcc.matches) return setAcc(accI + d);
    const i = (accI + d + accN) % accN;
    acc.scrollTo({ left: i * accStep(), behavior: RM ? "auto" : "smooth" });
  }
  accTabs.forEach((b, k) => b.addEventListener("click", () => setAcc(k, true)));
  $("#acc-prev").addEventListener("click", () => goAcc(-1));
  $("#acc-next").addEventListener("click", () => goAcc(1));
  acc.addEventListener("scroll", () => {
    if (!mqAcc.matches) return;
    const end = acc.scrollLeft >= acc.scrollWidth - acc.clientWidth - 2;
    const i = end ? accN - 1 : Math.round(acc.scrollLeft / accStep());
    if (i !== accI) setAcc(i);
  }, { passive: true });
  mqAcc.addEventListener("change", () => { acc.scrollLeft = 0; setAcc(mqAcc.matches ? 0 : accI); });
  setAcc(0);
  }

  /* ===== Процес: 3D-кімната на прокрутку =====
     Кроки лежать поверх сцени, а p (0…5) каже їй, що показувати.
     Без WebGL2, з економією трафіку чи зменшеним рухом лишаються звичайні картки стосом. */
  const steps = $$(".steps .st"), navItems = $$(".proc-nav li"), pm = $(".pm"), pmV = $("#pm-v");
  const proces = $("#proces"), p3 = $(".p3"), p3Stage = $(".p3-stage"), mqP3 = matchMedia("(min-width:901px)");
  let procI = -1, on3d = false, rowH = 1, topH = 0;
  const has3d = () => {
    if (RM || !p3 || !("DecompressionStream" in window) || !("createImageBitmap" in window)) return false;
    if (navigator.connection && navigator.connection.saveData) return false;
    const g = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!g) return false;
    const ok = g.getParameter(g.MAX_TEXTURE_SIZE) >= 4096 && g.getParameter(g.MAX_TEXTURE_IMAGE_UNITS) >= 16;
    const x = g.getExtension("WEBGL_lose_context");
    if (x) x.loseContext();
    return ok;
  };
  const p3Size = () => {
    if (!on3d) return;
    rowH = parseFloat(getComputedStyle($(".steps")).gridTemplateRows) || innerHeight;
    topH = parseFloat(getComputedStyle(p3Stage).top) || 0;
  };
  const p3P = () => (topH - p3.getBoundingClientRect().top) / rowH - (mqP3.matches ? 0 : .15);
  function set3d(on) {
    on3d = on;
    proces.classList.toggle("p3-on", on);
    p3.hidden = !on;
    if (on) p3.append($(".steps"), $(".proc-meter"));
    else { $(".proc-side").append($(".proc-meter")); $(".proc").append($(".steps")); }
    p3Size();
  }
  const fail3d = why => {
    if (!on3d) return;
    console.warn("3D:", why);
    set3d(false); procI = -1; onProc();
  };
  if (has3d()) {
    set3d(true);
    addEventListener("resize", p3Size);
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      const s = document.createElement("script");
      s.src = "room3d.js?v=20270114";
      s.onerror = () => fail3d("script");
      s.onload = () => Room3D.start({
        canvas: $("canvas", p3Stage), getP: p3P, lang: () => root.lang,
        small: Math.min(screen.width, screen.height) < 700,
        onReady: () => p3Stage.classList.add("ready"),
        onFail: () => fail3d("context lost")
      }).then(r => { p3Stage.room = r; }, e => fail3d(e.message));
      document.head.append(s);
    }, { rootMargin: "1600px 0px" });
    io.observe(p3);
  }
  function onProc() {
    let k = 0;
    if (on3d) k = Math.max(0, Math.min(steps.length - 1, Math.floor(p3P() + (mqP3.matches ? .42 : .2))));
    else {
      const line = innerHeight * .55;
      steps.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) k = i; });
    }
    if (k === procI) return;
    procI = k;
    steps.forEach((s, i) => { s.classList.toggle("on", i === k); s.classList.toggle("past", i < k); });
    navItems.forEach((n, i) => { n.classList.toggle("on", i === k); n.classList.toggle("done", i < k); });
    const v = +steps[k].dataset.paid;
    pmV.textContent = v + "%";
    pm.style.setProperty("--v", v / 100);
  }
  onProc();
  addEventListener("resize", onProc);

  addEventListener("scroll", () => { onHdr(); onProc(); }, { passive: true });
  onHdr();

  /* ===== Калькулятор муралу: площа × рівень деталізації ===== */
  const calc = $("#calc");
  const range = $("#area-range"), num = $("#area-num"), wIn = $("#w"), hIn = $("#h");
  const totalEl = $("#total"), formulaEl = $("#formula"), minEl = $("#min-note"), liveEl = $("#calc-live");
  const discEl = $("#disc"), volEl = $("#vol-hint");
  const quoteBox = $("#f-quote"), quotePrev = $("#quote-prev");
  const RMIN = +range.min, RMAX = +range.max;
  let area = +range.value || 8, liveT = 0;
  const parse = v => parseFloat(String(v).replace(",", "."));
  const areaTxt = a => `${fmtN(a, 1)} ${LANGS[lang].m2}`;

  // Знижка за площу росте за логарифмом, тож ціна за м² падає, а сума все одно росте з площею
  function volDisc(a, V = CONFIG.volume) {
    if (a < V.from) return 0;
    const start = V.start || 0;
    return start + (V.max - start) * clamp(Math.log(a / V.from) / Math.log(V.to / V.from));
  }

  function quote() {
    const level = (calc.querySelector('[name="level"]:checked') || {}).value || "medium";
    const base = CONFIG.levels[level], disc = volDisc(area);
    const rate = Math.round(base * (1 - disc));
    const rounded = Math.round(area * rate / 10) * 10;
    const sum = Math.max(CONFIG.minOrder, rounded);
    return { level, base, rate, disc, area, sum, min: rounded < CONFIG.minOrder };
  }

  function quoteLine(q = quote()) {
    return t("quote.line", { level: t("lvl." + q.level), area: areaTxt(q.area), total: money(q.sum) });
  }

  // Плавно докручує суму в елементі до нового значення
  function counter(el) {
    let shown = 0, raf = 0;
    return (v, instant) => {
      cancelAnimationFrame(raf);
      if (instant || RM) { shown = v; el.textContent = money(v); return; }
      const from = shown, t0 = performance.now();
      const step = now => {
        const k = clamp((now - t0) / 420);
        shown = Math.round(from + (v - from) * (1 - Math.pow(1 - k, 3)));
        el.textContent = money(shown);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
  }
  const countTo = counter(totalEl);

  function renderCalc(instant) {
    const q = quote();
    $$(".rate[data-rate]").forEach(el => { el.textContent = t("rate", { rate: fmtN(CONFIG.levels[el.dataset.rate]) }); });
    countTo(q.sum, instant);
    formulaEl.textContent = `${areaTxt(q.area)} × ${t("rate", { rate: fmtN(q.rate) })}`;
    const pct = Math.round(q.disc * 100);
    discEl.hidden = !pct;
    discEl.textContent = pct ? t("calc.disc", { pct, base: fmtN(q.base), rate: t("rate", { rate: fmtN(q.rate) }) }) : "";
    volEl.textContent = t("calc.vol", { from: fmtN(CONFIG.volume.from), to: fmtN(CONFIG.volume.to), max: Math.round(CONFIG.volume.max * 100) });
    minEl.hidden = !q.min;
    minEl.textContent = q.min ? t("calc.minNote", { min: money(CONFIG.minOrder) }) : "";
    $("#p0").textContent = money(0);
    $("#p1").textContent = money(q.sum);
    range.style.setProperty("--fill", ((clamp(q.area, RMIN, RMAX) - RMIN) / (RMAX - RMIN) * 100).toFixed(1) + "%");
    clearTimeout(liveT);
    liveT = setTimeout(() => { liveEl.textContent = t("calc.live", { total: money(q.sum) }); }, 600);
    renderQuotePrev();
  }

  function setArea(v, from) {
    area = clamp(f1(v), 1, 500);
    if (from !== range) range.value = clamp(area, RMIN, RMAX);
    if (from !== num) num.value = area;
    if (from === range || from === num) { wIn.value = ""; hIn.value = ""; }
    renderCalc(false);
  }

  calc.addEventListener("change", e => { if (e.target.name === "level") renderCalc(false); });
  range.addEventListener("input", () => setArea(+range.value, range));
  num.addEventListener("input", () => { const v = parse(num.value); if (v > 0) setArea(v, num); });
  num.addEventListener("blur", () => { num.value = area; });
  [wIn, hIn].forEach(el => el.addEventListener("input", () => {
    const w = parse(wIn.value), h = parse(hIn.value);
    if (w > 0 && h > 0) setArea(w * h, el);
  }));

  /* ===== Калькулятор картини: формат полотна × рівень деталізації ===== */
  const pcalc = $("#pcalc"), pwIn = $("#pw"), phIn = $("#ph");
  const pFormulaEl = $("#pformula"), pNoteEl = $("#pnote"), pLiveEl = $("#pcalc-live"), pSizeEl = $("#pdim-txt");
  const pDiscEl = $("#pdisc"), pHintEl = $("#psize-hint");
  const P = CONFIG.paintings, countP = counter($("#ptotal"));
  let pdim = { ...P.sizes.m }, pCut = false, pLiveT = 0;
  const cmTxt = d => `${fmtN(d.w)} × ${fmtN(d.h)} ${LANGS[lang].cm}`;
  const pLevel = () => (pcalc.querySelector('[name="plevel"]:checked') || {}).value || "medium";

  function pquote(level = pLevel(), d = pdim) {
    // Що більше полотно, то нижча ставка за м² (як знижка за площу в муралах)
    const area = d.w * d.h / 1e4, base = P.rates[level], disc = volDisc(area, P.size);
    const rate = Math.round(base * (1 - disc));
    const pbase = (P.bases && P.bases[level]) || P.base;
    const rounded = Math.round((pbase + area * rate) / 10) * 10;
    const pmin = (P.mins && P.mins[level]) || P.min;
    const sum = Math.max(pmin, rounded);
    return { level, base, rate, disc, area, sum, pbase, pmin, min: rounded < pmin };
  }

  function paintLine(q = pquote()) {
    return t("paint.line", { level: t("lvl." + q.level), size: cmTxt(pdim), total: money(q.sum) });
  }

  function renderPaint(instant) {
    const q = pquote(), m2 = a => `${fmtN(a, 2)} ${LANGS[lang].m2}`;
    $$("[data-prate]").forEach(el => { el.textContent = money(pquote(el.dataset.prate).sum); });
    $$("[data-size]").forEach(el => { el.textContent = cmTxt(P.sizes[el.dataset.size]); });
    $$("[data-pprice]").forEach(el => { el.textContent = money(pquote(q.level, P.sizes[el.dataset.pprice]).sum); });
    $$("[data-pdisc]").forEach(el => { const s = P.sizes[el.dataset.pdisc], p = Math.round(volDisc(s.w * s.h / 1e4, P.size) * 100); el.textContent = p ? `−${p}%` : ""; });
    countP(q.sum, instant);
    pSizeEl.textContent = `${cmTxt(pdim)} · ${m2(q.area)}`;
    pFormulaEl.textContent = t("pcalc.formula", { area: m2(q.area), rate: t("rate", { rate: fmtN(q.rate) }), base: money(q.pbase) });
    const pct = Math.round(q.disc * 100);
    pDiscEl.hidden = !pct;
    pDiscEl.textContent = pct ? t("pcalc.disc", { pct, base: fmtN(q.base), rate: t("rate", { rate: fmtN(q.rate) }) }) : "";
    pHintEl.textContent = t("pcalc.vol", { from: cmTxt(P.sizes.s), to: fmtN(P.size.to), max: Math.round(P.size.max * 100) });
    const note = pCut ? t("pcalc.range", { min: fmtN(P.side[0]), max: fmtN(P.side[1]) }) : q.min ? t("calc.minNote", { min: money(q.pmin) }) : "";
    pNoteEl.hidden = !note;
    pNoteEl.textContent = note;
    $("#pp0").textContent = money(0);
    $("#pp1").textContent = money(q.sum);
    clearTimeout(pLiveT);
    pLiveT = setTimeout(() => { pLiveEl.textContent = t("calc.live", { total: money(q.sum) }); }, 600);
    renderQuotePrev();
  }

  pcalc.addEventListener("change", e => {
    if (e.target.name === "psize") { pdim = { ...P.sizes[e.target.value] }; pwIn.value = ""; phIn.value = ""; pCut = false; }
    if (e.target.name === "psize" || e.target.name === "plevel") renderPaint(false);
  });
  [pwIn, phIn].forEach(el => el.addEventListener("input", () => {
    const w = Math.round(parse(pwIn.value)), h = Math.round(parse(phIn.value));
    if (!(w > 0 && h > 0)) return;
    const [lo, hi] = P.side;
    pdim = { w: clamp(w, lo, hi), h: clamp(h, lo, hi) };
    pCut = pdim.w !== w || pdim.h !== h;
    $$('[name="psize"]', pcalc).forEach(r => { r.checked = P.sizes[r.value].w === pdim.w && P.sizes[r.value].h === pdim.h; });
    renderPaint(false);
  }));
  [calc, pcalc].forEach(f => f.addEventListener("submit", e => e.preventDefault()));

  /* ===== Форма: відкриває поштову програму з готовим листом ===== */
  const form = $("#form"), statusEl = $("#form-status");
  const kind = () => (form.querySelector('[name="kind"]:checked') || {}).value || "mural";
  function setKind(v) {
    const r = form.querySelector(`[name="kind"][value="${v}"]`);
    if (r) r.checked = true;
    quoteBox.checked = true;
    renderQuotePrev();
  }
  // Для декорацій калькулятора немає, тож галочку «додати розрахунок» ховаємо
  function renderQuotePrev() {
    const k = kind(), noQ = k === "decor" || k === "brand", on = quoteBox.checked && !noQ;
    quoteBox.closest("label").hidden = noQ;
    quotePrev.hidden = !on;
    quotePrev.textContent = on ? (k === "painting" ? paintLine() : quoteLine()) : "";
  }
  $("#calc-cta").addEventListener("click", () => setKind("mural"));
  $("#art-cta").addEventListener("click", () => setKind("painting"));
  $("#decor-cta").addEventListener("click", () => setKind("decor"));
  form.addEventListener("change", e => { if (e.target.name === "kind" || e.target === quoteBox) renderQuotePrev(); });

  function formStatus(msg, err) {
    statusEl.textContent = msg;
    statusEl.classList.toggle("err", !!err);
  }
  form.addEventListener("submit", e => {
    e.preventDefault();
    const field = n => form.elements.namedItem(n);
    const val = n => field(n).value.trim();
    const name = val("name"), contact = val("contact"), place = val("place"), msg = val("msg");
    if (!name || !contact) {
      formStatus(t("form.err"), true);
      field(name ? "contact" : "name").focus();
      return;
    }
    const k = kind(), isP = k === "painting", isD = k === "decor", isB = k === "brand";
    const lines = [t(isP ? "form.kPaint" : isD ? "form.kDecor" : isB ? "form.kBrand" : "form.kMural"), "", `${t("form.name")}: ${name}`, `${t("form.contact")}: ${contact}`];
    if (place) lines.push(`${t("form.place")}: ${place}`);
    if (msg) lines.push("", msg);
    if (quoteBox.checked && !isD && !isB) lines.push("", isP ? paintLine() : quoteLine());
    const subject = t(isP ? "form.subjectP" : isD ? "form.subjectD" : isB ? "form.subjectB" : "form.subject", { name });
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    formStatus(t("form.sent", { email: CONFIG.email }));
  });

  /* ===== Контакти ===== */
  const tel = CONFIG.phone.replace(/[^\d+]/g, "");
  $("#c-phone").hidden = !tel;
  $$('[data-cfg="phone"]').forEach(a => { a.href = "tel:" + tel; a.textContent = CONFIG.phone; });
  $$('[data-cfg="email"]').forEach(a => { a.href = "mailto:" + CONFIG.email; a.textContent = CONFIG.email; });
  const ig = CONFIG.instagram.replace(/^@/, "");
  $("#c-ig").hidden = !ig;
  $$('[data-cfg="instagram"]').forEach(a => { a.href = "https://www.instagram.com/" + encodeURIComponent(ig) + "/"; a.textContent = "@" + ig; });
  const tg = CONFIG.telegram.trim().replace(/^@/, ""), wa = CONFIG.whatsapp.replace(/\D/g, "");
  const tgUrl = "https://t.me/" + encodeURIComponent(tg), waUrl = "https://wa.me/" + wa;
  $("#c-tg").hidden = !tg;
  $("#c-wa").hidden = !wa;
  $$('[data-cfg="telegram"]').forEach(a => { a.href = tgUrl; a.textContent = "@" + tg; });
  $$('[data-cfg="whatsapp"]').forEach(a => { a.href = waUrl; a.textContent = CONFIG.whatsapp; });
  $$('[data-soc="telegram"]').forEach(a => { a.href = tgUrl; a.hidden = !tg; });
  $$('[data-soc="whatsapp"]').forEach(a => { a.href = waUrl; a.hidden = !wa; });
  $("#ftr-soc").hidden = !tg && !wa;

  /* ===== Поява блоків і рік ===== */
  const reveals = $$("[data-reveal]");
  if (!RM && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("in"));
  }
  /* ===== Відео в банері: вантажимо лише коли доїхали, і не при reduced motion ===== */
  const vids = $$("video[data-src]");
  if (vids.length) {
    const startVid = v => {
      if (v.dataset.started) return;
      v.dataset.started = "1";
      v.muted = true;
      v.src = v.dataset.src;
      const go = v.play();
      if (go && go.catch) go.catch(() => {});
    };
    if (RM) {
      /* reduced motion: лишаємо постер, відео не вантажимо */
    } else if ("IntersectionObserver" in window) {
      const vio = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { startVid(e.target); vio.unobserve(e.target); }
      }), { rootMargin: "300px 0px" });
      vids.forEach(v => vio.observe(v));
    } else {
      vids.forEach(startVid);
    }
  }

  $("#yr").textContent = new Date().getFullYear();

  setLang(initialLang(), false);
})();
