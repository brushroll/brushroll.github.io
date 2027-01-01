/* Сторінка дизайну: мови, меню, контакти, форма. Польські тексти беруться з розмітки. */
(function () {
  "use strict";

  /* ===== Налаштування — ті самі контакти, що в ../app.js (міняй в обох місцях) ===== */
  const CONFIG = {
    title: "ROZMAI",   // повна назва в заголовку вкладки
    email: "mryndzak38@gmail.com",    // куди приходять заявки
    whatsapp: "+380508768859"                      // номер з кодом країни, напр. "+48 512 345 678"; порожньо — сховано
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const RM = root.classList.contains("rm");
  // та сама версія ?v=…, з якою підключено цей файл: щоб box3d.js не брався зі старого кешу
  const VER = (/\?.*$/.exec((document.currentScript || {}).src || "") || [""])[0];

  /* ===== Тексти ===== */
  const LANGS = {
    pl: { label: "PL", og: "pl_PL" },
    en: { label: "EN", og: "en_GB" },
    uk: { label: "UA", og: "uk_UA" }
  };
  const T = {
    pl: {
      "meta.title": "{brand} · Logo, identyfikacja, strony www",
      "meta.desc": "Projektuję logo, identyfikację wizualną i strony internetowe dla małych firm. Pracuję zdalnie. Wycena po krótkiej rozmowie.",
      "menu.close": "Zamknij menu",
      "rail.map": "Przewijaj w bok",
      "rail.prev": "Poprzednie",
      "rail.next": "Następne",
      "form.need": "Potrzebuję",
      "form.subject": "Projekt graficzny — zapytanie od {name}",
      "form.sent": "Otwiera się Twoja poczta z gotową wiadomością. Jeśli nic się nie stało, napisz na {email}.",
      "form.err": "Podaj imię i kontakt, żebym mógł odpowiedzieć."
    },
    en: {
      "meta.title": "{brand} · Logos, brand identity, websites",
      "meta.desc": "I design logos, visual identities and websites for small businesses. I work remotely. Quote after a short call.",
      "menu.open": "Open menu",
      "rail.map": "Scroll sideways",
      "rail.prev": "Previous",
      "rail.next": "Next",
      "menu.close": "Close menu",
      "lang.label": "Site language",
      "lang.title": "Language",
      "nav.skip": "Skip to the form",
      "nav.services": "Services",
      "nav.process": "How I work",
      "nav.faq": "FAQ",
      "nav.contact": "Contact",
      "nav.murals": "Murals &amp; paintings",
      "cta.short": "Discuss a project",
      "hero.kicker": "Brand and web design",
      "hero.title": "Logos, brand identity and websites",
      "hero.lead": "I design the mark, the colours and the website as one consistent system — so people recognise your business on a sign, a phone screen and a business card.",
      "hero.cta2": "See services",
      "hero.panel": "What I design",
      "svc.kicker": "Services",
      "svc.title": "What I do",
      "svc.sub": "Order each service on its own or all together. I start with a conversation about your business and your customers.",
      "nav.work": "Work",
      "nav.brand": "Branding",
      "work.kicker": "Websites",
      "work.title": "Projects",
      "work.sub": "Three sites for clients in the US: a pharmacy network, specialist booking and telehealth.",
      "work.open": "View the case",
      "case.close": "Close",
      "case.end": "End of the case study",
      "work.w1.a": "A 503A and 503B pharmacy network — one account for clinics and telehealth teams.",
      "work.w1.d": "Website: 7 desktop templates, 5 mobile, three audiences.",
      "work.w2.a": "Patients book a specialist with no referral, at one transparent price.",
      "work.w2.d": "Site redesign: home, physician landing, city and specialty templates.",
      "work.w3.a": "Hormone telehealth on a membership model.",
      "work.w3.d": "Page-by-page redesign: ten page types in one system.",
      "svc.play": "Play the film",
      "svc.t4": "Print and social media",
      "svc.l4a": "Business cards, leaflets, catalogues",
      "svc.l4b": "Posters, banners, roll-ups",
      "svc.l4c": "Packaging and labels",
      "svc.l4d": "Social media templates",
      "svc.cap1": "Alchemist Peptides — brand identity",
      "svc.cap2": "Atlas Longevity Center — brand book",
      "svc.t1": "Logo",
      "svc.p1": "A mark and name that are easy to remember and work at any size — from a phone icon to a shop sign.",
      "svc.l1a": "Several directions to choose from",
      "svc.l1b": "Full, short and symbol-only versions",
      "svc.l1c": "Colour, mono and dark-background versions",
      "svc.l1d": "SVG, PDF and PNG files",
      "svc.t2": "Visual identity",
      "svc.p2": "Colours, typefaces and rules that make all your company’s materials look as if they came from one hand.",
      "svc.l2a": "Colour palette and typography",
      "svc.l2b": "Business cards and letterhead",
      "svc.l2c": "Rules and a short brand book",
      "svc.l2d": "One look across every material",
      "svc.t3": "Website",
      "svc.p3": "A fast website that says clearly what you do and leads customers to get in touch.",
      "svc.l3a": "Designed around your goals",
      "svc.l3b": "Phone and desktop versions",
      "svc.l3c": "Several language versions",
      "svc.l3d": "Publishing and domain setup",
      "x.kicker": "Murals with your identity",
      "x.title": "From logo to <em>wall</em>",
      "x.text": "I also paint murals — your finished mark and brand colours can go on the wall of an office, café or shop.",
      "x.cta": "See murals and paintings",
      "proc.sub": "Move the slider and the flat sheet folds into a box.",
      "box.fold": "Fold the box",
      "box.turn": "Drag the box to turn it",
      "brd.kicker": "Branding",
      "brd.title": "Brand book for Atlas Men’s Health",
      "brd.sub": "A men’s health clinic in the US. Logo, colour, type, components and photography in one system.",
      "brd.open": "View the brand book",
      "brd.a1": "Open the brand book: cover",
      "brd.a2": "Open the brand book: typefaces",
      "brd.a3": "Open the brand book: colour palette",
      "brd.a4": "Open the brand book: the whole system on one page",
      "brd.a5": "Open the brand book: Typography chapter",
      "brd.a6": "Open the brand book: photography",
      "cre.kicker": "Ad creatives",
      "cre.title": "Ads for CATTIX",
      "cre.sub": "CATTIX is an AI-driven Google Ads tool. One film and nine creatives.",
      "cre.play": "Play the CATTIX film",
      "proc.kicker": "Print and packaging",
      "proc.title": "How I make packaging",
      "proc.res": "Result",
      "proc.t1": "Die-line",
      "proc.p1": "I start with the product's dimensions and draw the die-line: cuts, creases, flaps and the glue area.",
      "proc.o1": "Die-line at 1:1 scale",
      "proc.t2": "Artwork and finishes",
      "proc.p2": "I design straight on the die-line, so nothing lands on a crease or under the glue. Foil and embossing sit on separate layers.",
      "proc.o2": "Artwork on the die-line",
      "proc.t3": "Folding",
      "proc.p3": "I fold a mock-up and check that everything meets: the drawing at the edges, small text, flaps.",
      "proc.o3": "Checked mock-up",
      "proc.t4": "Print files",
      "proc.p4": "I prepare a PDF with CMYK and Pantone colours, bleed, and the die-line and finishes on separate layers.",
      "proc.o4": "Print-ready PDF",
      "faq.kicker": "Questions",
      "faq.title": "Questions and answers",
      "faq.more": "Your question isn’t here? Write to me.",
      "faq.cta": "Ask a question",
      "faq.q1": "How much does a logo or website cost?",
      "faq.a1": "I quote every project individually after a short call — the price depends on the scope and the number of materials and pages. You get the quote in writing before I start.",
      "faq.q2": "How long does it take?",
      "faq.a2": "I give the timeline together with the quote. It depends on the scope and on how quickly your feedback comes back.",
      "faq.q3": "Can I order just a logo?",
      "faq.a3": "Yes. Each service can be ordered on its own, and you can come back for the identity or website later — everything will fit together.",
      "faq.q4": "What file formats will I get?",
      "faq.a4": "SVG and PDF for print and further work, PNG for the web and social media — in colour, single-colour and dark-background versions.",
      "faq.q5": "Will the website work on phones?",
      "faq.a5": "Yes. I design for phones first, then extend the layout to tablet and desktop.",
      "faq.q6": "Do you work remotely?",
      "faq.a6": "Yes. The whole project runs online: video calls, presentations and files over the internet.",
      "contact.kicker": "Contact",
      "contact.title": "Let’s discuss your project",
      "contact.sub": "Write what you do and what you need — I’ll reply with questions and a suggested time for a call.",
      "contact.email": "Email",
      "contact.city": "Work",
      "contact.cityV": "Remote — with clients in Europe and the US",
      "form.kind": "What do you need?",
      "form.kId": "Identity",
      "form.kPrint": "Print",
      "form.name": "Name",
      "form.contact": "Phone or email",
      "form.biz": "Business or project",
      "form.bizPh": "e.g. a café",
      "form.msg": "Description",
      "form.msgPh": "What do you do, who are your customers, when do you need it?",
      "form.send": "Send enquiry",
      "form.hint": "Your email app will open with a ready message.",
      "form.need": "I need",
      "form.subject": "Design project — enquiry from {name}",
      "form.sent": "Opening your email app with a ready message. If nothing happened, write to {email}.",
      "form.err": "Please enter your name and contact so I can reply.",
      "footer.legal": "Every project is quoted individually after a call. Images on this site are illustrative visualisations.",
      "footer.more": "Murals and paintings for your walls"
    },
    uk: {
      "meta.title": "{brand} · Логотипи, айдентика, сайти",
      "meta.desc": "Проєктую логотипи, візуальну айдентику та сайти для малого бізнесу. Працюю віддалено. Ціна — після короткої розмови.",
      "menu.open": "Відкрити меню",
      "rail.map": "Гортати вбік",
      "rail.prev": "Назад",
      "rail.next": "Далі",
      "menu.close": "Закрити меню",
      "lang.label": "Мова сторінки",
      "lang.title": "Мова",
      "nav.skip": "Перейти до форми",
      "nav.services": "Послуги",
      "nav.process": "Як я працюю",
      "nav.faq": "FAQ",
      "nav.contact": "Контакт",
      "nav.murals": "Розпис і картини",
      "cta.short": "Обговорити проєкт",
      "hero.kicker": "Дизайн бренду та сайтів",
      "hero.title": "Логотипи, айдентика й сайти",
      "hero.lead": "Проєктую знак, кольори й сайт як одну цілісну систему — щоб вашу компанію впізнавали на вивісці, в телефоні й на візитівці.",
      "hero.cta2": "Переглянути послуги",
      "hero.panel": "Що я проєктую",
      "svc.kicker": "Послуги",
      "svc.title": "Що я роблю",
      "svc.sub": "Кожну послугу можна замовити окремо або разом. Починаю з розмови про вашу компанію та клієнтів.",
      "nav.work": "Роботи",
      "nav.brand": "Брендинг",
      "work.kicker": "Сайти",
      "work.title": "Проєкти",
      "work.sub": "Три сайти для клієнтів зі США: мережа аптек, запис до лікаря й телемедицина.",
      "work.open": "Переглянути кейс",
      "case.close": "Закрити",
      "case.end": "Кінець кейсу",
      "work.w1.a": "Мережа аптек 503A і 503B — один акаунт для клінік і телемед-команд.",
      "work.w1.d": "Сайт: 7 десктопних шаблонів, 5 мобільних, три групи аудиторії.",
      "work.w2.a": "Пацієнт записується до спеціаліста без скерування, за однією прозорою ціною.",
      "work.w2.d": "Редизайн сайту: головна, лендинг для лікарів, шаблони міст і спеціалізацій.",
      "work.w3.a": "Гормональна телемедицина за моделлю членства.",
      "work.w3.d": "Редизайн сторінка за сторінкою: десять типів сторінок в одній системі.",
      "svc.play": "Увімкнути відео",
      "svc.t4": "Друк і соцмережі",
      "svc.l4a": "Візитівки, листівки, каталоги",
      "svc.l4b": "Плакати, банери, рол-апи",
      "svc.l4c": "Паковання й етикетки",
      "svc.l4d": "Шаблони для соцмереж",
      "svc.cap1": "Alchemist Peptides — айдентика",
      "svc.cap2": "Atlas Longevity Center — книга знака",
      "svc.t1": "Логотип",
      "svc.p1": "Знак і назва у формі, яку легко запамʼятати і яка працює в будь-якому розмірі — від іконки в телефоні до вивіски.",
      "svc.l1a": "Кілька напрямів на вибір",
      "svc.l1b": "Повна, скорочена версія і сам знак",
      "svc.l1c": "Кольорова, монохромна й для темного тла",
      "svc.l1d": "Файли SVG, PDF і PNG",
      "svc.t2": "Візуальна айдентика",
      "svc.p2": "Кольори, шрифти й правила, завдяки яким усі матеріали компанії виглядають як зроблені однією рукою.",
      "svc.l2a": "Палітра кольорів і типографіка",
      "svc.l2b": "Візитівки й фірмовий бланк",
      "svc.l2c": "Правила й коротка книга знака",
      "svc.l2d": "Єдиний вигляд усіх матеріалів",
      "svc.t3": "Сайт",
      "svc.p3": "Швидкий сайт, який чітко пояснює, чим ви займаєтеся, і веде клієнта до звернення.",
      "svc.l3a": "Проєкт під ваші цілі",
      "svc.l3b": "Версія для телефона й компʼютера",
      "svc.l3c": "Кілька мовних версій",
      "svc.l3d": "Публікація й підключення домену",
      "x.kicker": "Розпис з айдентикою",
      "x.title": "Від логотипа до <em>стіни</em>",
      "x.text": "Я також розписую стіни — готовий знак і кольори бренду можуть зʼявитися на стіні офісу, кавʼярні чи магазину.",
      "x.cta": "Переглянути розпис і картини",
      "proc.sub": "Пересуньте повзунок, і плаский аркуш складеться в коробку.",
      "box.fold": "Складіть коробку",
      "box.turn": "Потягніть коробку, щоб обернути",
      "brd.kicker": "Брендинг",
      "brd.title": "Брендбук для Atlas Men’s Health",
      "brd.sub": "Клініка чоловічого здоровʼя зі США. Логотип, кольори, шрифти, компоненти й фото в одній системі.",
      "brd.open": "Переглянути брендбук",
      "brd.a1": "Відкрити брендбук: обкладинка",
      "brd.a2": "Відкрити брендбук: шрифти",
      "brd.a3": "Відкрити брендбук: палітра кольорів",
      "brd.a4": "Відкрити брендбук: уся система на одній сторінці",
      "brd.a5": "Відкрити брендбук: розділ «Типографіка»",
      "brd.a6": "Відкрити брендбук: фотографія",
      "cre.kicker": "Рекламні креативи",
      "cre.title": "Реклама для CATTIX",
      "cre.sub": "CATTIX — інструмент Google Ads на AI. Один ролик і девʼять креативів.",
      "cre.play": "Увімкнути ролик CATTIX",
      "proc.kicker": "Друк і упаковка",
      "proc.title": "Як я роблю упаковку",
      "proc.res": "Результат",
      "proc.t1": "Розгортка",
      "proc.p1": "Починаю з розмірів продукту. Креслю розгортку: лінії різу, згини, клапани й місце під клей.",
      "proc.o1": "Розгортка в масштабі 1:1",
      "proc.t2": "Графіка й оздоблення",
      "proc.p2": "Малюю одразу на розгортці, щоб рисунок не потрапив на згин чи під клей. Фольга й тиснення йдуть окремими шарами.",
      "proc.o2": "Дизайн на розгортці",
      "proc.t3": "Складання",
      "proc.p3": "Складаю макет і перевіряю, чи все сходиться: рисунок на ребрах, дрібний текст, клапани.",
      "proc.o3": "Перевірений макет",
      "proc.t4": "Файли до друку",
      "proc.p4": "Готую PDF: CMYK і Pantone, вильоти, розгортка й оздоблення окремими шарами.",
      "proc.o4": "PDF, готовий для друкарні",
      "faq.kicker": "Питання",
      "faq.title": "Питання й відповіді",
      "faq.more": "Немає вашого питання? Напишіть мені.",
      "faq.cta": "Поставити питання",
      "faq.q1": "Скільки коштує логотип або сайт?",
      "faq.a1": "Кожен проєкт оцінюю індивідуально після короткої розмови — ціна залежить від обсягу, кількості матеріалів і сторінок. Кошторис ви отримуєте письмово до початку роботи.",
      "faq.q2": "Скільки це триває?",
      "faq.a2": "Терміни називаю разом із кошторисом. Вони залежать від обсягу й від того, як швидко надходять ваші правки.",
      "faq.q3": "Чи можна замовити лише логотип?",
      "faq.a3": "Так. Кожну послугу можна замовити окремо, а до айдентики чи сайту повернутися пізніше — усе пасуватиме одне до одного.",
      "faq.q4": "У яких форматах я отримаю файли?",
      "faq.a4": "SVG і PDF — для друку й подальшої роботи, PNG — для інтернету й соцмереж; у кольоровій, одноколірній версії та для темного тла.",
      "faq.q5": "Чи працюватиме сайт на телефоні?",
      "faq.a5": "Так. Спершу проєктую під телефон, а потім розширюю макет на планшет і компʼютер.",
      "faq.q6": "Ви працюєте віддалено?",
      "faq.a6": "Так. Весь проєкт веду онлайн: відеодзвінки, презентації та файли через інтернет.",
      "contact.kicker": "Контакт",
      "contact.title": "Обговорімо ваш проєкт",
      "contact.sub": "Напишіть, чим займаєтеся і що вам потрібно, — відповім із питаннями та запропоную час для розмови.",
      "contact.email": "E-mail",
      "contact.city": "Робота",
      "contact.cityV": "Віддалено — з клієнтами в Європі та США",
      "form.kind": "Що вам потрібно?",
      "form.kId": "Айдентика",
      "form.kPrint": "Друк",
      "form.name": "Імʼя",
      "form.contact": "Телефон або e-mail",
      "form.biz": "Компанія або проєкт",
      "form.bizPh": "напр. кавʼярня",
      "form.msg": "Опис",
      "form.msgPh": "Чим ви займаєтеся, хто ваші клієнти, на коли потрібно?",
      "form.send": "Надіслати запит",
      "form.hint": "Відкриється ваша пошта з готовим листом.",
      "form.need": "Потрібно",
      "form.subject": "Дизайн-проєкт — запит від {name}",
      "form.sent": "Відкривається ваша пошта з готовим листом. Якщо нічого не сталося, напишіть на {email}.",
      "form.err": "Вкажіть імʼя та контакт, щоб я міг відповісти.",
      "footer.legal": "Кожен проєкт оцінюю індивідуально після розмови. Зображення на сайті — ілюстративні візуалізації.",
      "footer.more": "Розпис стін і картини"
    }
  };
  const pl = {};
  $$("[data-i18n]").forEach(el => { pl[el.dataset.i18n] = el.innerHTML.trim(); });
  $$("[data-i18n-aria]").forEach(el => { pl[el.dataset.i18nAria] = el.getAttribute("aria-label"); });
  $$("[data-i18n-ph]").forEach(el => { pl[el.dataset.i18nPh] = el.getAttribute("placeholder"); });
  T.pl = Object.assign(pl, T.pl);

  let lang = "pl";
  function t(key, vars) {
    let s = (T[lang] && T[lang][key]) ?? T.pl[key] ?? "";
    s = s.replace(/\{brand\}/g, CONFIG.title);
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, n) => (n in vars ? vars[n] : m));
    return s;
  }
  // текст без розмітки — для листа
  const plain = key => { const d = document.createElement("div"); d.innerHTML = t(key); return d.textContent; };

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
    document.title = t("meta.title");
    const md = $('meta[name="description"]'); if (md) md.content = t("meta.desc");
    const og = $('meta[property="og:locale"]'); if (og) og.content = LANGS[lang].og;
    $$(".lang-cur").forEach(el => { el.textContent = LANGS[lang].label; });
    $$('[role="menuitemradio"][data-lang]').forEach(b => b.setAttribute("aria-checked", String(b.dataset.lang === lang)));
    $$(".seg [data-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    // посилання на сайт розпису веде тією самою мовою
    $$('a[href^="../"]').forEach(a => { a.href = "../?lang=" + lang; });
    syncBurgerLabel();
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

  /* Бургер-меню */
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
  matchMedia("(min-width: 1201px)").addEventListener("change", e => { if (e.matches) setMenu(false); });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!langMenu.hidden) { openLang(false); langBtn.focus(); }
    else if (!menu.hidden) { setMenu(false); burger.focus(); }
  });

  /* Шапка після прокрутки */
  const hdr = $("#hdr");
  const onHdr = () => hdr.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onHdr, { passive: true });
  onHdr();

  /* ===== Форма: лист у пошті ===== */
  const form = $("#form"), statusEl = $("#form-status");
  function formStatus(msg, err) {
    statusEl.textContent = msg;
    statusEl.classList.toggle("err", !!err);
  }
  form.addEventListener("submit", e => {
    e.preventDefault();
    const val = n => form.elements.namedItem(n).value.trim();
    const name = val("name"), contact = val("contact"), biz = val("biz"), msg = val("msg");
    if (!name || !contact) {
      formStatus(t("form.err"), true);
      form.elements.namedItem(name ? "contact" : "name").focus();
      return;
    }
    const needs = $$('input[name="need"]:checked', form).map(i => i.closest("label").textContent.trim());
    const lines = [];
    if (needs.length) lines.push(`${plain("form.need")}: ${needs.join(", ")}`, "");
    lines.push(`${plain("form.name")}: ${name}`, `${plain("form.contact")}: ${contact}`);
    if (biz) lines.push(`${plain("form.biz")}: ${biz}`);
    if (msg) lines.push("", msg);
    const subject = t("form.subject", { name });
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    formStatus(t("form.sent", { email: CONFIG.email }));
  });

  /* ===== Контакти ===== */
  $$('[data-cfg="email"]').forEach(a => { a.href = "mailto:" + CONFIG.email; a.textContent = CONFIG.email; });
  const wa = CONFIG.whatsapp.replace(/\D/g, "");
  const waUrl = "https://wa.me/" + wa;
  $("#c-wa").hidden = !wa;
  $$('[data-cfg="whatsapp"]').forEach(a => { a.href = waUrl; a.textContent = CONFIG.whatsapp; });
  $$("[data-wa]").forEach(e => { e.hidden = !wa; });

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
  $("#yr").textContent = new Date().getFullYear();

  /* ===== Стрічки: ряд гортається вбік, а під ним завжди видно мінікарту ряду.
     Рамка на мінікарті — це видима частина: її можна тягнути, а по мініатюрі клікнути. ===== */
  $$("[data-rail]").forEach((rail, n) => {
    const vp = $(".rail-vp", rail), row = $(".rail-row", rail), items = [...row.children];
    vp.id = "rail-" + (n + 1);
    const ui = document.createElement("div");
    ui.className = "rail-ui";
    ui.innerHTML =
      `<div class="rail-map" role="scrollbar" tabindex="0" aria-controls="${vp.id}" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-i18n-aria="rail.map">
        <div class="rail-ths" aria-hidden="true"></div><i class="rail-win" aria-hidden="true"><svg viewBox="0 0 24 12"><path d="M7 2 3 6l4 4M17 2l4 4-4 4"/></svg></i>
      </div>
      <div class="rail-btns"><button type="button" class="rail-b1" data-i18n-aria="rail.prev"></button><button type="button" class="rail-b2" data-i18n-aria="rail.next"></button></div>`;
    rail.appendChild(ui);
    const map = $(".rail-map", ui), ths = $(".rail-ths", ui), win = $(".rail-win", ui),
          prev = $(".rail-b1", ui), next = $(".rail-b2", ui);
    const thumbs = items.map(it => {
      const s = document.createElement("span"), i = new Image(), m = it.querySelector("img, video");
      i.alt = ""; i.loading = "lazy"; i.decoding = "async"; i.draggable = false;
      i.src = m.getAttribute("poster") || m.getAttribute("src");
      s.appendChild(i); ths.appendChild(s);
      return s;
    });

    let content = 1, view = 1, pos = [], aim = null, idle = 0;
    const max = () => vp.scrollWidth - vp.clientWidth;
    const clamp = x => Math.max(0, Math.min(max(), x));

    const paint = () => {
      const x = clamp(vp.scrollLeft), m = max();
      win.style.left = (x / content) * 100 + "%";
      ths.style.setProperty("--a", (x / content) * 100 + "%");
      ths.style.setProperty("--b", ((x + view) / content) * 100 + "%");
      map.setAttribute("aria-valuenow", m > 0 ? Math.round((x / m) * 100) : 0);
      prev.setAttribute("aria-disabled", String(x < 2));
      next.setAttribute("aria-disabled", String(x > m - 2));
    };
    const layout = () => {
      const x0 = items[0].offsetLeft, last = items[items.length - 1];
      rail.style.setProperty("--vw", root.clientWidth + "px");
      content = last.offsetLeft + last.offsetWidth - x0 || 1;
      view = Math.min(content, vp.clientWidth - 2 * parseFloat(getComputedStyle(row).paddingLeft));
      pos = items.map(i => i.offsetLeft - x0);
      // мінікарта зменшена рівно в стільки разів, у скільки мініатюра менша за картинку
      const pic = items[0].querySelector("img, video").offsetHeight || 1;
      map.style.width = content * (map.clientHeight / pic) + "px";
      thumbs.forEach((s, i) => {
        s.style.left = (pos[i] / content) * 100 + "%";
        s.style.width = (items[i].offsetWidth / content) * 100 + "%";
      });
      win.style.width = (view / content) * 100 + "%";
      paint();
    };

    const rest = () => { aim = null; if (!rail.matches(".scrub, .pull")) rail.classList.remove("free"); };
    const go = (x, now) => {
      aim = clamp(x);
      vp.scrollTo({ left: aim, behavior: RM || now ? "auto" : "smooth" });
    };
    const near = x => pos.reduce((a, p) => Math.abs(Math.min(p, max()) - x) < Math.abs(a - x) ? Math.min(p, max()) : a, 0);
    const step = d => {
      const x = aim ?? vp.scrollLeft;
      const to = d > 0 ? pos.find(p => p > x + 4) : [...pos].reverse().find(p => p < x - 4);
      go(to ?? (d > 0 ? max() : 0));
    };
    vp.addEventListener("scroll", () => {
      paint();
      clearTimeout(idle); idle = setTimeout(rest, 160);
    }, { passive: true });
    prev.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    map.addEventListener("keydown", e => {
      const k = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
      if (k) step(k); else if (e.key === "Home") go(0); else if (e.key === "End") go(max()); else return;
      e.preventDefault();
    });

    // рамку тягнуть; клік по мініатюрі веде до її картинки
    map.addEventListener("pointerdown", e => {
      if (e.button) return;
      const box = map.getBoundingClientRect(), w = win.getBoundingClientRect();
      const inside = e.clientX >= w.left && e.clientX <= w.right;
      const grab = inside ? e.clientX - w.left : w.width / 2, x0 = e.clientX;
      let moved = false;
      map.setPointerCapture(e.pointerId);
      const move = ev => {
        if (!moved && Math.abs(ev.clientX - x0) < 4) return;
        moved = true; rail.classList.add("scrub", "free");
        go(((ev.clientX - grab - box.left) / box.width) * content, true);
      };
      const up = ev => {
        map.removeEventListener("pointermove", move);
        map.removeEventListener("pointerup", up);
        map.removeEventListener("pointercancel", up);
        rail.classList.remove("scrub");
        if (moved) go(near(vp.scrollLeft));
        else if (!inside && ev.type === "pointerup") {
          const at = ((x0 - box.left) / box.width) * content;
          go(pos.filter(p => p <= at).pop() || 0);
        }
      };
      map.addEventListener("pointermove", move);
      map.addEventListener("pointerup", up);
      map.addEventListener("pointercancel", up);
    });

    // сам ряд теж можна тягнути мишкою; після протягування клік не спрацьовує
    vp.addEventListener("dragstart", e => e.preventDefault());
    vp.addEventListener("pointerdown", e => {
      if (e.button || e.pointerType !== "mouse") return;
      const x0 = e.clientX, s0 = vp.scrollLeft;
      let moved = false, px = x0, pt = e.timeStamp, v = 0;
      const move = ev => {
        if (!moved && Math.abs(ev.clientX - x0) < 6) return;
        if (!moved) { moved = true; vp.setPointerCapture(e.pointerId); rail.classList.add("pull", "free"); }
        const dt = Math.max(1, ev.timeStamp - pt);
        v = .6 * v + .4 * (ev.clientX - px) / dt; px = ev.clientX; pt = ev.timeStamp;
        go(s0 - (ev.clientX - x0), true);
      };
      const up = ev => {
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", up);
        removeEventListener("pointercancel", up);
        if (!moved) return;
        rail.classList.remove("pull");
        const stop = c => { c.stopPropagation(); c.preventDefault(); };
        vp.addEventListener("click", stop, { capture: true, once: true });
        setTimeout(() => vp.removeEventListener("click", stop, true), 0);
        // кидок докочує ряд щонайбільше на пів екрана
        const roll = ev.timeStamp - pt < 80 ? Math.max(-view / 2, Math.min(view / 2, v * 260)) : 0;
        go(near(clamp(vp.scrollLeft - roll)));
      };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", up);
    });

    const ro = new ResizeObserver(layout);
    ro.observe(vp); ro.observe(row);
    layout();
  });

  /* ===== Картка з відео: наведення вмикає, дотик — по кліку ===== */
  $$("[data-vplay]").forEach(card => {
    const v = card.querySelector("video");
    if (!v) return;
    const play = () => { v.play().then(() => card.classList.add("playing")).catch(() => {}); };
    const stop = () => { v.pause(); card.classList.remove("playing"); };
    card.addEventListener("pointerenter", e => { if (e.pointerType !== "touch" && !RM) play(); });
    card.addEventListener("pointerleave", stop);
    card.addEventListener("click", () => { v.paused ? play() : stop(); });
  });


  /* ===== Перегляд кейсу: поп-ап, у якому гортається весь дек ===== */
  const CASES = {
    ironsail: { name: "Ironsail Pharma", dir: "img/case/ironsail", s: ["1400x1084", "1400x1300", "1400x1096", "1400x947", "1400x1477", "1400x1427", "1400x947", "1400x727", "1400x854", "1400x947", "1400x879", "1400x1514", "1400x802", "1400x805", "1400x977", "1400x540"] },
    uberdoc: { name: "UberDoc", dir: "img/case/uberdoc", s: ["1400x933", "1400x452", "1400x781", "1400x788", "1400x788", "1400x933", "1400x2036", "1400x949", "1400x1890", "1400x839", "1400x1901", "1400x1199", "1400x1364", "1400x933", "1400x2212", "1400x933", "1400x809", "1400x1050", "1400x933"] },
    vitabella: { name: "Vita Bella Health", dir: "img/case/vitabella", s: ["1400x1050", "1400x867", "1400x1423", "1400x859", "1400x1910", "1400x1050", "1400x1237", "1400x1050", "1400x1021", "1400x1017", "1400x1199", "1400x1050", "1400x936", "1400x1050", "1400x969", "1400x1061", "1400x933", "1400x591"] },
    atlas: { name: "Atlas Men’s Health", dir: "img/case/atlas", s: Array(23).fill("1684x1191") }
  };
  const cs = $("#case-view");
  if (cs) {
    const sheet  = cs.querySelector(".cs-sheet");
    const bag    = cs.querySelector(".cs-slides");
    const nameEl = cs.querySelector("#cs-name");
    const numEl  = cs.querySelector(".cs-num");
    const prog   = cs.querySelector(".cs-prog i");
    const scroll = cs.querySelector(".cs-scroll");
    const xBtn   = cs.querySelector(".cs-x");
    let back = null, total = 0, tm = 0;

    const build = key => {
      const c = CASES[key];
      bag.textContent = "";
      total = c.s.length;
      c.s.forEach((dim, i) => {
        const d = dim.split("x");
        const img = new Image();
        img.width = d[0]; img.height = d[1];
        img.alt = c.name + " — " + (i + 1) + "/" + total;
        img.decoding = "async";
        if (i > 1) img.loading = "lazy";
        img.src = c.dir + "/" + String(i + 1).padStart(2, "0") + ".jpg";
        bag.appendChild(img);
      });
      nameEl.textContent = c.name;
      numEl.textContent = "1 / " + total;
    };

    const onScroll = () => {
      const max = scroll.scrollHeight - scroll.clientHeight;
      prog.style.width = (max > 0 ? (scroll.scrollTop / max) * 100 : 0) + "%";
      const mid = scroll.scrollTop + scroll.clientHeight * 0.35;
      let n = 1;
      const kids = bag.children;
      for (let i = 0; i < kids.length; i++) if (kids[i].offsetTop <= mid) n = i + 1;
      if (max > 0 && scroll.scrollTop >= max - 4) n = total;   // у самому низу — останній слайд
      numEl.textContent = n + " / " + total;
    };

    const close = () => {
      cs.classList.remove("on");
      const done = () => { cs.hidden = true; bag.textContent = ""; };
      if (RM) done(); else tm = setTimeout(done, 360);
      document.documentElement.classList.remove("cs-lock");
      if (back) back.focus();
    };

    const open = (key, at) => {
      if (!CASES[key]) return;
      clearTimeout(tm);               // швидке повторне відкриття не має очистити слайди
      back = document.activeElement;
      build(key);
      cs.hidden = false;
      const to = bag.children[(at || 1) - 1];      // з плитки відкриваємо одразу потрібний аркуш
      scroll.scrollTop = to ? to.offsetTop - bag.children[0].offsetTop : 0;
      onScroll();                     // лічильник і смужка одразу з потрібного аркуша
      document.documentElement.style.setProperty("--sbw",
        (window.innerWidth - document.documentElement.clientWidth) + "px");
      document.documentElement.classList.add("cs-lock");
      void cs.offsetWidth;            // змушуємо перерахунок, щоб перехід програвся
      cs.classList.add("on");
      xBtn.focus();
    };

    $$("[data-case]").forEach(b => b.addEventListener("click", () => open(b.dataset.case, +b.dataset.at)));
    xBtn.addEventListener("click", close);
    cs.addEventListener("mousedown", e => { if (!sheet.contains(e.target)) close(); });
    scroll.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", e => {
      if (cs.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key === "Home") { e.preventDefault(); scroll.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); return; }
      if (e.key === "End")  { e.preventDefault(); scroll.scrollTo({ top: scroll.scrollHeight, behavior: RM ? "auto" : "smooth" }); return; }
      if (e.key === "Tab") {
        const f = [xBtn, scroll];
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    });
  }


  /* ===== Упаковка: повзунок складає коробку, перетяг її обертає, кроки ведуть до свого етапу ===== */
  (function () {
    const fig = $(".bx"); if (!fig) return;
    const cv = $(".bx-cv", fig), range = $(".bx-r", fig),
          steps = $$(".steps-bx li"), nums = $$(".steps-bx .st-n");
    // на самій коробці текст завжди англійський і без імені
    const TEXT = { title: "Box no. 1", sub: "56 × 40 × 100 mm", ring: "Box no. 1  ·  Folding carton  ·  Box no. 1  ·  Folding carton  ·  ", back: [
      ["Contents", "300 gsm board, full-colour print and one Pantone, silver and holographic foil, raised emboss, matt varnish."],
      ["How to use", "Move the slider to fold the box. Drag it to turn it around."],
      ["Warning", "Do not scale the die-line. Keep text at least 3 mm away from the creases."],
      ["Size", "56 × 40 × 100 mm"]] };
    let B = null, cur = -1, touched = false;

    // повзунок і активний крок завжди показують те саме, що й сцена
    const sync = f => {
      range.style.setProperty("--fill", (f * 100).toFixed(2) + "%");
      const i = f < .24 ? 0 : f < .505 ? 1 : f < .755 ? 2 : 3;
      if (i === cur) return; cur = i;
      steps.forEach((li, k) => li.classList.toggle("on", k === i));
      nums.forEach((b, k) => k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"));
    };
    sync(1);

    const boot = async () => {
      try {
        await new Promise((ok, no) => {
          const s = document.createElement("script");
          s.src = "box3d.js" + VER; s.onload = ok; s.onerror = no; document.head.appendChild(s);
        });
        const logo = new Image(); logo.src = "img/logo-mark-xl.webp"; await logo.decode();
        const faces = ["600 20px Inter", "500 20px Figtree", "600 20px Figtree", "700 20px Figtree"];
        await Promise.race([
          Promise.all(faces.map(f => document.fonts.load(f, "Aąłż Яїє"))),
          new Promise(r => setTimeout(r, 2500))
        ]).catch(() => {});
        const mark = document.createElement("canvas");
        mark.height = 1400; mark.width = Math.round(1400 * logo.naturalWidth / logo.naturalHeight);
        mark.getContext("2d").drawImage(logo, 0, 0, mark.width, mark.height);
        const wide = innerWidth > 760;
        B = window.Box3D.mount(cv, {
          mark, text: TEXT, pad: wide ? [.86, .8] : [.9, .74], lift: wide ? .09 : .17,
          onframe(f) { if (document.activeElement !== range || B && B.busy) range.value = Math.round(f * 1000); sync(f); },
          ontouch() { touched = true; hint(); },
          onlost() { fig.hidden = true; }
        });
      } catch (e) { B = null; }
      if (!B) { fig.hidden = true; return; }
      fig.classList.add("ready");
      if (RM) return;
      // один раз показуємо весь шлях: креслення → друк → складання
      B.jump(0);
      const io = new IntersectionObserver(es => {
        if (!es[es.length - 1].isIntersecting) return;
        io.disconnect(); if (!touched) B.go(1, 7000, true, null, true, true);
      }, { threshold: .45 });
      io.observe(cv);
    };
    const hint = () => fig.classList.add("used");

    range.addEventListener("input", () => {
      touched = true; if (!B) return;
      B.stop(); B.set(+range.value / 1000);
      range.style.setProperty("--fill", range.value / 10 + "%");
    });
    nums.forEach(b => b.addEventListener("click", () => {
      touched = true; if (!B) return;
      const v = +b.dataset.v;
      if (RM) B.jump(v); else B.go(v, 700 + Math.abs(v - B.f) * 2600, true);
      const r = cv.getBoundingClientRect();
      if (r.top < 0 || r.top > innerHeight * .5) fig.scrollIntoView({ block: "start", behavior: RM ? "auto" : "smooth" });
    }));

    const near = new IntersectionObserver(es => {
      if (!es[es.length - 1].isIntersecting) return;
      near.disconnect(); boot();
    }, { rootMargin: "600px" });
    near.observe(fig);
  })();

  /* ===== Послуги: ноутбук відкривається на прокрутку =====
     Кадри кришки намальовано наперед (img/mac), а відео справжнє: воно лягає на екран за чотирма кутами
     з quads.json. Якщо кадри не завантажились — лишається звичайне відео з програвачем. */
  (function () {
    const box = $("#mac"); if (!box) return;
    const pin = $(".mac-pin", box), track = $(".mac-track", box), fig = $(".mac-fig", box), stage = $(".mac-stage", box),
      cv = $(".mac-cv", box), scr = $(".mac-scr", box), cap = $(".mac-cap", box), btn = $(".mac-play", box),
      v = $("video", box), cards = $$(".sb-col", box), g = cv.getContext("2d");
    if (!g || !("IntersectionObserver" in window)) return;
    const wideMq = matchMedia("(min-width:1100px) and (min-height:680px)");
    const PW = 1024, PH = 672, DIR = "img/mac/";
    const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
    const seg = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
    const lerp = (a, b, k) => a + (b - a) * k;

    box.classList.add(RM ? "still" : "on");
    v.removeAttribute("controls"); btn.hidden = false;

    let Q = null, N = 0, set = "d", imgs = [], hi = {}, dead = false, started = false;
    let wide = false, vh = 1, sc = 1, fw = 1, fh = 1, dx = 0, dy = 0, topPx = 0, cur = null, raf = 0, last = 0, drawn = "", seen = false, lid = 0;
    let wanted = !RM;            // чи хоче людина, щоб відео грало

    const fail = () => {
      if (dead) return; dead = true;
      box.classList.remove("on", "still");
      [stage, scr, cap].concat(cards).forEach(e => e.removeAttribute("style"));
      cards.forEach(c => c.classList.add("in"));
      v.setAttribute("controls", ""); btn.hidden = true;
    };

    /* прямокутник PW×PH → чотири кути на кадрі (matrix3d) */
    const toQuad = (q, w, h) => {
      const x0 = q[1] * w, y0 = q[2] * h, x1 = q[3] * w, y1 = q[4] * h, x2 = q[5] * w, y2 = q[6] * h, x3 = q[7] * w, y3 = q[8] * h;
      const a1 = x1 - x2, a2 = x3 - x2, a3 = x0 - x1 + x2 - x3, b1 = y1 - y2, b2 = y3 - y2, b3 = y0 - y1 + y2 - y3;
      const d = a1 * b2 - a2 * b1, G = (a3 * b2 - a2 * b3) / d, H = (a1 * b3 - a3 * b1) / d;
      const m = [(x1 - x0 + G * x1) / PW, (y1 - y0 + G * y1) / PW, 0, G / PW,
        (x3 - x0 + H * x3) / PH, (y3 - y0 + H * y3) / PH, 0, H / PH, 0, 0, 1, 0, x0, y0, 0, 1];
      return "matrix3d(" + m.map(n => n.toFixed(8)).join(",") + ")";
    };

    const nearest = k => {
      for (let d = 0; d < N; d++) { if (imgs[k - d]) return k - d; if (imgs[k + d]) return k + d; }
      return -1;
    };
    const draw = () => {
      if (!Q) return;
      const k = nearest(Math.round(lid * (N - 1))); if (k < 0) return;
      const im = hi[k] || imgs[k], id = k + "|" + (hi[k] ? 1 : 0) + "|" + cv.width;
      if (id !== drawn) {
        drawn = id;
        g.clearRect(0, 0, cv.width, cv.height);
        g.drawImage(im, 0, 0, cv.width, cv.height);
        const q = Q.q[k], on = q[0] ? seg(k / (N - 1), .2, .52) : 0;
        scr.style.opacity = on;
        scr.style.visibility = on ? "visible" : "hidden";
        if (on) scr.style.transform = toQuad(q, fw, fh);
      }
    };

    const measure = () => {
      wide = wideMq.matches; vh = innerHeight; drawn = "";
      fw = stage.offsetWidth; fh = stage.offsetHeight;
      const hdrH = parseFloat(getComputedStyle(root).getPropertyValue("--hdr")) || 72;
      if (RM) { sc = 1; }
      else if (wide) {
        topPx = hdrH;
        const pw = pin.clientWidth, ph = pin.clientHeight, fx = fig.offsetLeft + stage.offsetLeft, fy = fig.offsetTop + stage.offsetTop;
        sc = Math.max(1, Math.min((ph + 30) / fh, document.documentElement.clientWidth / fw));
        dx = pw / 2 - (fx + fw / 2); dy = (ph - 30) / 2 - (fy + fh / 2);
      } else {
        sc = 1; topPx = Math.max(hdrH + 8, (vh - fig.offsetHeight) / 2);
        box.style.setProperty("--mac-top", topPx + "px");
        stage.style.transform = cap.style.transform = "";
        cap.style.opacity = "";
        cards.forEach(c => { c.style.opacity = c.style.transform = ""; });
      }
      const px = Math.round(Math.min(2000, fw * sc * Math.min(devicePixelRatio || 1, 3)));
      if (cv.width !== px) { cv.width = px; cv.height = Math.round(px * .8); }
    };

    const where = () => (topPx - (wide ? box : track).getBoundingClientRect().top) / vh;
    const apply = u => {
      if (RM) { lid = 1; draw(); return; }
      if (wide) {
        lid = clamp((u + .28) / 1.2, 0, 1);
        const m = seg(u, 1, 1.45), s = lerp(sc, 1, m), x = lerp(dx, 0, m), y = lerp(dy, 0, m);
        stage.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) scale(" + s.toFixed(4) + ")";
        cap.style.transform = "translate3d(" + x.toFixed(2) + "px," + (y + fh * (s - 1) * .43).toFixed(2) + "px,0)";
        cards.forEach((c, i) => {
          const a = seg(u, 1.28 + i * .13, 1.5 + i * .13);
          c.style.opacity = a.toFixed(3);
          c.style.transform = "translate3d(0," + ((1 - a) * 34).toFixed(1) + "px,0)";
        });
      } else {
        lid = clamp((u + .32) / .86, 0, 1);
      }
      cap.style.opacity = seg(lid, .5, .8).toFixed(3);
      draw(); video();
    };

    /* відео грає, лише поки ноутбук відкритий і його видно */
    const video = () => {
      const go = wanted && seen && (RM || lid > .3);
      if (go && v.paused) v.play().catch(() => {});
      else if (!go && !v.paused) v.pause();
    };
    const label = () => btn.setAttribute("aria-pressed", String(!v.paused));
    v.addEventListener("play", label); v.addEventListener("pause", label);
    const toggle = () => { wanted = v.paused; video(); };
    btn.addEventListener("click", toggle);
    scr.addEventListener("click", toggle);

    /* плавно доганяємо прокрутку */
    const tick = now => {
      raf = 0; if (dead) return;
      const to = where(), dt = Math.min(250, now - last || 16); last = now;
      if (cur === null || !seen) cur = to; else cur += (to - cur) * (1 - Math.exp(-dt / 95));
      if (Math.abs(to - cur) < .0006) cur = to;
      apply(cur);
      if (cur !== to) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(tick); } };

    const pic = src => new Promise((ok, no) => {
      const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = no; i.src = src + VER;
    });
    const name = k => String(k).padStart(3, "0") + ".webp";
    const load = async () => {
      if (started) return; started = true;
      try {
        set = fw * sc * (devicePixelRatio || 1) > 1000 && wide ? "d" : "m";
        const r = await fetch(DIR + "quads.json" + VER); if (!r.ok) throw 0;
        const data = await r.json(), n = data.q.length, end = n - 1;
        const first = RM ? [end] : [0, end];
        const got = await Promise.all(first.map(k => pic(DIR + set + "/" + name(k))));
        if (dead) return;
        N = n; Q = data; first.forEach((k, i) => { imgs[k] = got[i]; });
        drawn = ""; kick();
        if (fw * sc * (devicePixelRatio || 1) > 1000)
          first.slice().reverse().forEach(k => pic(DIR + "hi/" + name(k)).then(i => { hi[k] = i; drawn = ""; kick(); }, () => {}));
        if (RM) return;
        // спершу кожен 16-й кадр, далі щільніше: рух плавний ще до повного завантаження
        const order = [], had = new Set(first);
        for (let st = 16; st >= 1; st /= 2) for (let k = 0; k < n; k += st) if (!had.has(k)) { had.add(k); order.push(k); }
        const worker = async () => {
          while (order.length) {
            const k = order.shift();
            try { imgs[k] = await pic(DIR + set + "/" + name(k)); kick(); } catch (e) { /* сусідній кадр замінить */ }
          }
        };
        for (let i = 0; i < 6; i++) worker();
      } catch (e) { fail(); }
    };

    const near = new IntersectionObserver(es => {
      if (!es[es.length - 1].isIntersecting) return;
      near.disconnect(); v.preload = RM ? "metadata" : "auto"; load();
    }, { rootMargin: "1400px" });
    near.observe(box);
    new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; kick(); if (!seen) v.pause(); }).observe(fig);
    const inn = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); inn.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    cards.forEach(c => inn.observe(c));

    /* посилання з першого екрана на картку: на широкому екрані картки видно, коли ноутбук уже відкритий */
    const jump = id => {
      if (RM || dead || !wide || !cards.some(c => c.contains(document.getElementById(id)))) return false;
      scrollTo({ top: box.getBoundingClientRect().top + scrollY - topPx + vh * 1.96, behavior: "smooth" });
      return true;
    };
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href^="#s-"]');
      if (a && !e.metaKey && !e.ctrlKey && jump(a.hash.slice(1))) { e.preventDefault(); history.pushState(null, "", a.hash); }
    });
    if (location.hash.startsWith("#s-")) addEventListener("load", () => jump(location.hash.slice(1)));

    measure(); kick();
    addEventListener("scroll", kick, { passive: true });
    new ResizeObserver(() => { if (!dead) { measure(); cur = null; kick(); } }).observe(stage);
    addEventListener("resize", () => { if (!dead) { measure(); cur = null; kick(); } });
  })();

  setLang(initialLang(), false);
})();
