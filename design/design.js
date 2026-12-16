/* Сторінка дизайн-студії: мови, меню, контакти, форма. Польські тексти беруться з розмітки. */
(function () {
  "use strict";

  /* ===== Налаштування — ті самі контакти, що в ../app.js (міняй в обох місцях) ===== */
  const CONFIG = {
    brand: "Brushroll",          // назва (лого не міняємо)
    email: "mryndzak38@gmail.com",    // куди приходять заявки
    telegram: "MykhailoRyndzak",                     // нік без @; порожньо — сховано
    whatsapp: "+380508768859"                      // номер з кодом країни, напр. "+48 512 345 678"; порожньо — сховано
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const RM = root.classList.contains("rm");

  /* ===== Тексти ===== */
  const LANGS = {
    pl: { label: "PL", og: "pl_PL" },
    en: { label: "EN", og: "en_GB" },
    uk: { label: "UA", og: "uk_UA" }
  };
  const T = {
    pl: {
      "meta.title": "{brand} — studio projektowe: logo, identyfikacja, strony www",
      "meta.desc": "Projektujemy logo, identyfikację wizualną i strony internetowe dla małych firm. Wrocław i zdalnie. Wycena po krótkiej rozmowie.",
      "menu.close": "Zamknij menu",
      "form.need": "Potrzebuję",
      "form.subject": "Projekt graficzny — zapytanie od {name}",
      "form.sent": "Otwieramy Twoją pocztę z gotową wiadomością. Jeśli nic się nie stało, napisz na {email}.",
      "form.err": "Podaj imię i kontakt, żebyśmy mogli odpowiedzieć."
    },
    en: {
      "meta.title": "{brand} — design studio: logos, brand identity, websites",
      "meta.desc": "We design logos, visual identities and websites for small businesses. Wrocław and remote. Quote after a short call.",
      "menu.open": "Open menu",
      "menu.close": "Close menu",
      "lang.label": "Site language",
      "lang.title": "Language",
      "nav.skip": "Skip to the form",
      "logo.tag": "design studio",
      "nav.services": "Services",
      "nav.process": "How we work",
      "nav.faq": "FAQ",
      "nav.contact": "Contact",
      "nav.murals": "Murals &amp; paintings",
      "cta.short": "Discuss a project",
      "hero.kicker": "Design studio · Wrocław",
      "hero.title": "A logo, identity and <em>website</em> that work for your brand",
      "hero.lead": "We design the mark, the colours and the website as one consistent system — so people recognise your business on a sign, a phone screen and a business card.",
      "hero.cta2": "See services",
      "hero.panel": "What we design",
      "svc.kicker": "Services",
      "svc.title": "From mark to website — <em>one</em> consistent system",
      "svc.sub": "Order each service on its own or all together. We start with a conversation about your business and your customers.",
      "svc.moreShort": "Full list of services",
      "nav.work": "Work",
      "work.kicker": "Selected work",
      "work.title": "Projects that <em>shipped</em>",
      "work.sub": "Websites, apps and dashboards for clients in the US and Ukraine. Linked cards open the full case study.",
      "work.w1.a": "Precision medicine over telehealth.",
      "work.w1.d": "Allen, an AI assistant that turns a lab panel into a plan.",
      "work.w2.a": "A New York optician since 1971.",
      "work.w2.d": "The brands page: 14 designer houses, a brand switcher, 13 stores.",
      "work.w3.a": "Vita Bella Health’s home for podcasts and press.",
      "work.w3.d": "The Media Center: 22 podcasts, articles and press, one row of filters.",
      "work.w4.a": "The app of Ukraine’s largest mobile operator.",
      "work.w4.d": "Redesigned the offers section. Team of four, 4 weeks.",
      "work.w5.a": "A New York agency selling AI-run marketing.",
      "work.w5.d": "The website: five service pages, About and Contacts.",
      "work.w6.a": "The internal workspace of the Webugol agency.",
      "work.w6.d": "The Inbox, team chat and My overview.",
      "work.w7.a": "The admin dashboard behind GreenCity, an eco platform for habits and local initiatives.",
      "work.w7.d": "One sidebar, one toolbar, one table grammar — repeated across 10 sections.",
      "work.cx.t": "CATTIX — the product film",
      "work.cx.sub": "An AI tool that keeps a local business visible online. UI and screen animation, cut for two formats.",
      "work.cx.l1": "Desktop · 48 s",
      "work.cx.l2": "Mobile · 48 s",
      "work.cx.l3": "Short cut · 27 s",
      "work.ab.t": "Atlas Longevity Center — the brand book",
      "work.ab.sub": "A brand identity presentation: mark, palette, typefaces, components and photography gathered into one print-ready document.",
      "work.ab.l1": "Presentation · 24 s",
      "work.id.t": "Mark and identity",
      "work.id.sub": "Logo, mark construction, palette and type — for brands in the US, Canada and the UK.",
      "work.id.a": "A diamond that reads as a wolf's head.",
      "work.id.b": "An M monogram with its construction grid.",
      "work.id.c": "An abstract S and a malachite palette.",
      "work.id.d": "Brand books: logo, colour, type.",
      "work.cre.cap": "Nine launch banners — one system, nine takes.",
      "work.cre.v": "Animated version · 5 s",
      "work.sc.t": "Social media and sites",
      "work.sc.sub": "Ad creative and site screens — same rules, different format.",
      "work.sc.a": "Posts and stories for clinics and health brands.",
      "work.sc.b": "Product and promo creative built to sell.",
      "work.sc.c": "Brand site: desktop and mobile screens.",
      "work.cl": "Brands we did it for.",
      "work.play": "Play the CATTIX film",
      "svc.play": "Play the film",
      "svc.t4": "Print and social media",
      "svc.l4a": "Business cards, leaflets, catalogues",
      "svc.l4b": "Posters, banners, roll-ups",
      "svc.l4c": "Packaging and labels",
      "svc.l4d": "Social media templates",
      "svc.cap1": "Alchemist Peptides — brand identity",
      "svc.cap2": "Atlas Longevity Center — brand book",
      "svc.more": "Full list of services — print, graphics, signage",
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
      "x.text": "We also paint murals — your finished mark and brand colours can go on the wall of an office, café or shop.",
      "x.cta": "See murals and paintings",
      "proc.kicker": "How we work",
      "proc.title": "Four steps from <em>conversation</em> to files",
      "proc.res": "Result",
      "proc.t1": "Conversation and brief",
      "proc.p1": "We talk about your business, customers and competitors. We agree the scope, timing and price — in writing, before we start.",
      "proc.o1": "Quote and timeline",
      "proc.t2": "Directions",
      "proc.p2": "We show several different directions already in use — on a sign, a business card and a phone screen.",
      "proc.o2": "Directions to choose from",
      "proc.t3": "Refinement",
      "proc.p3": "We refine the chosen direction together: shape, colours and typography — until everything fits.",
      "proc.o3": "Approved design",
      "proc.t4": "Files and launch",
      "proc.p4": "You get a full set of files and a short guide. We publish the website and connect it to your domain.",
      "proc.o4": "Files and a live website",
      "faq.kicker": "Questions",
      "faq.title": "Frequently asked <em>questions</em>",
      "faq.q1": "How much does a logo or website cost?",
      "faq.a1": "We quote every project individually after a short call — the price depends on the scope and the number of materials and pages. You get the quote in writing before we start.",
      "faq.q2": "How long does it take?",
      "faq.a2": "We give the timeline together with the quote. It depends on the scope and on how quickly your feedback comes back.",
      "faq.q3": "Can I order just a logo?",
      "faq.a3": "Yes. Each service can be ordered on its own, and you can come back for the identity or website later — everything will fit together.",
      "faq.q4": "What file formats will I get?",
      "faq.a4": "SVG and PDF for print and further work, PNG for the web and social media — in colour, single-colour and dark-background versions.",
      "faq.q5": "Will the website work on phones?",
      "faq.a5": "Yes. We design for phones first, then extend the layout to tablet and desktop.",
      "faq.q6": "Do you work remotely?",
      "faq.a6": "Yes. We are based in Wrocław, but the whole project can run online: video calls, presentations and files over the internet.",
      "contact.kicker": "Contact",
      "contact.title": "Tell us about your <em>brand</em>",
      "contact.sub": "Write what you do and what you need — we’ll reply with questions and a suggested time for a call.",
      "contact.email": "Email",
      "contact.city": "City",
      "contact.cityV": "Wrocław · we also work remotely",
      "form.kind": "What do you need?",
      "form.kId": "Identity",
      "form.name": "Name",
      "form.contact": "Phone or email",
      "form.biz": "Business or project",
      "form.bizPh": "e.g. a café in Nadodrze",
      "form.msg": "Description",
      "form.msgPh": "What do you do, who are your customers, when do you need it?",
      "form.send": "Send enquiry",
      "form.hint": "Your email app will open with a ready message.",
      "form.need": "I need",
      "form.subject": "Design project — enquiry from {name}",
      "form.sent": "Opening your email app with a ready message. If nothing happened, write to {email}.",
      "form.err": "Please enter your name and contact so we can reply.",
      "footer.legal": "Every project is quoted individually after a call. Images on this site are illustrative visualisations.",
      "footer.more": "Murals and paintings for your walls"
    },
    uk: {
      "meta.title": "{brand} — дизайн-студія: логотипи, айдентика, сайти",
      "meta.desc": "Проєктуємо логотипи, візуальну айдентику та сайти для малого бізнесу. Вроцлав і віддалено. Ціна — після короткої розмови.",
      "menu.open": "Відкрити меню",
      "menu.close": "Закрити меню",
      "lang.label": "Мова сторінки",
      "lang.title": "Мова",
      "nav.skip": "Перейти до форми",
      "logo.tag": "дизайн-студія",
      "nav.services": "Послуги",
      "nav.process": "Як працюємо",
      "nav.faq": "FAQ",
      "nav.contact": "Контакт",
      "nav.murals": "Розпис і картини",
      "cta.short": "Обговорити проєкт",
      "hero.kicker": "Дизайн-студія · Вроцлав",
      "hero.title": "Логотип, айдентика й <em>сайт</em>, які працюють на ваш бренд",
      "hero.lead": "Проєктуємо знак, кольори й сайт як одну цілісну систему — щоб вашу компанію впізнавали на вивісці, в телефоні й на візитівці.",
      "hero.cta2": "Переглянути послуги",
      "hero.panel": "Що ми проєктуємо",
      "svc.kicker": "Послуги",
      "svc.title": "Від знака до сайту — <em>одна</em> цілісна система",
      "svc.sub": "Кожну послугу можна замовити окремо або разом. Починаємо з розмови про вашу компанію та клієнтів.",
      "svc.moreShort": "Повний перелік послуг",
      "nav.work": "Роботи",
      "work.kicker": "Вибрані роботи",
      "work.title": "Проєкти, <em>які пішли в роботу</em>",
      "work.sub": "Сайти, застосунки й панелі для клієнтів зі США та України. Картки з посиланням ведуть на повний кейс.",
      "work.w1.a": "Precision-медицина у форматі телемедицини.",
      "work.w1.d": "Allen — ШІ-асистент, що перетворює панель аналізів на план.",
      "work.w2.a": "Нью-йоркський оптик, працює з 1971 року.",
      "work.w2.d": "Сторінка брендів: 14 дизайнерських домів, перемикач брендів, 13 салонів.",
      "work.w3.a": "Домівка Vita Bella Health для подкастів і преси.",
      "work.w3.d": "Media Center: 22 подкасти, статті й преса, один ряд фільтрів.",
      "work.w4.a": "Застосунок найбільшого мобільного оператора України.",
      "work.w4.d": "Редизайн блоку пропозицій. Команда з чотирьох, 4 тижні.",
      "work.w5.a": "Нью-йоркська агенція, що продає маркетинг на ШІ.",
      "work.w5.d": "Сайт: п’ять сторінок послуг, «Про нас» і «Контакти».",
      "work.w6.a": "Внутрішній робочий простір агенції Webugol.",
      "work.w6.d": "Inbox, командний чат і «Мій огляд».",
      "work.w7.a": "Адмінпанель GreenCity — екоплатформи для звичок і місцевих ініціатив.",
      "work.w7.d": "Один сайдбар, один тулбар, одна граматика таблиць — повторені в 10 розділах.",
      "work.cx.t": "CATTIX — продуктове відео",
      "work.cx.sub": "ШІ-інструмент, що тримає локальний бізнес помітним у мережі. Анімація інтерфейсу й екранів, зведена у двох форматах.",
      "work.cx.l1": "Десктоп · 48 с",
      "work.cx.l2": "Мобільна · 48 с",
      "work.cx.l3": "Коротка · 27 с",
      "work.ab.t": "Atlas Longevity Center — книга знака",
      "work.ab.sub": "Презентація бренд-айдентики: знак, палітра, шрифти, компоненти й фото, зведені в один документ під друк.",
      "work.ab.l1": "Презентація · 24 с",
      "work.id.t": "Знак і айдентика",
      "work.id.sub": "Логотип, побудова знака, палітра й шрифти — для брендів зі США, Канади й Британії.",
      "work.id.a": "Діамант, що читається як вовча голова.",
      "work.id.b": "Монограма M із сіткою побудови.",
      "work.id.c": "Абстрактна S і палітра з малахіту.",
      "work.id.d": "Книги знака: логотип, колір, шрифти.",
      "work.cre.cap": "Девʼять банерів запуску — одна система, девʼять кадрів.",
      "work.cre.v": "Анімована версія · 5 с",
      "work.sc.t": "Соцмережі й сайти",
      "work.sc.sub": "Рекламні креативи й екрани сайтів — ті самі правила, інший формат.",
      "work.sc.a": "Пости й сторіз для клінік і брендів здоровʼя.",
      "work.sc.b": "Продуктові й промо-креативи, що продають.",
      "work.sc.c": "Сайт бренду: десктопні й мобільні екрани.",
      "work.cl": "Бренди, для яких ми це робили.",
      "work.play": "Увімкнути відео CATTIX",
      "svc.play": "Увімкнути відео",
      "svc.t4": "Друк і соцмережі",
      "svc.l4a": "Візитівки, листівки, каталоги",
      "svc.l4b": "Плакати, банери, рол-апи",
      "svc.l4c": "Паковання й етикетки",
      "svc.l4d": "Шаблони для соцмереж",
      "svc.cap1": "Alchemist Peptides — айдентика",
      "svc.cap2": "Atlas Longevity Center — книга знака",
      "svc.more": "Повний перелік послуг — друк, графіка, вивіски",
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
      "x.text": "Ми також розписуємо стіни — готовий знак і кольори бренду можуть зʼявитися на стіні офісу, кавʼярні чи магазину.",
      "x.cta": "Переглянути розпис і картини",
      "proc.kicker": "Як працюємо",
      "proc.title": "Чотири кроки від <em>розмови</em> до файлів",
      "proc.res": "Результат",
      "proc.t1": "Розмова і бриф",
      "proc.p1": "Говоримо про компанію, клієнтів і конкурентів. Узгоджуємо обсяг, терміни й ціну — письмово, ще до початку роботи.",
      "proc.o1": "Кошторис і терміни",
      "proc.t2": "Напрями",
      "proc.p2": "Показуємо кілька різних напрямів одразу в дії — на вивісці, візитівці й екрані телефона.",
      "proc.o2": "Напрями на вибір",
      "proc.t3": "Доопрацювання",
      "proc.p3": "Обраний напрям доопрацьовуємо разом: форму, кольори й типографіку — поки все не стане на місце.",
      "proc.o3": "Затверджений дизайн",
      "proc.t4": "Файли й запуск",
      "proc.p4": "Ви отримуєте повний комплект файлів і коротку інструкцію. Сайт публікуємо й підключаємо до вашого домену.",
      "proc.o4": "Файли й сайт онлайн",
      "faq.kicker": "Питання",
      "faq.title": "Часті <em>питання</em>",
      "faq.q1": "Скільки коштує логотип або сайт?",
      "faq.a1": "Кожен проєкт оцінюємо індивідуально після короткої розмови — ціна залежить від обсягу, кількості матеріалів і сторінок. Кошторис ви отримуєте письмово до початку роботи.",
      "faq.q2": "Скільки це триває?",
      "faq.a2": "Терміни називаємо разом із кошторисом. Вони залежать від обсягу й від того, як швидко надходять ваші правки.",
      "faq.q3": "Чи можна замовити лише логотип?",
      "faq.a3": "Так. Кожну послугу можна замовити окремо, а до айдентики чи сайту повернутися пізніше — усе пасуватиме одне до одного.",
      "faq.q4": "У яких форматах я отримаю файли?",
      "faq.a4": "SVG і PDF — для друку й подальшої роботи, PNG — для інтернету й соцмереж; у кольоровій, одноколірній версії та для темного тла.",
      "faq.q5": "Чи працюватиме сайт на телефоні?",
      "faq.a5": "Так. Спершу проєктуємо під телефон, а потім розширюємо макет на планшет і компʼютер.",
      "faq.q6": "Ви працюєте віддалено?",
      "faq.a6": "Так. Ми у Вроцлаві, але весь проєкт можна провести онлайн: відеодзвінки, презентації та файли через інтернет.",
      "contact.kicker": "Контакт",
      "contact.title": "Розкажіть про свій <em>бренд</em>",
      "contact.sub": "Напишіть, чим займаєтеся і що вам потрібно, — відповімо з питаннями та запропонуємо час для розмови.",
      "contact.email": "E-mail",
      "contact.city": "Місто",
      "contact.cityV": "Вроцлав · працюємо й віддалено",
      "form.kind": "Що вам потрібно?",
      "form.kId": "Айдентика",
      "form.name": "Імʼя",
      "form.contact": "Телефон або e-mail",
      "form.biz": "Компанія або проєкт",
      "form.bizPh": "напр. кавʼярня на Надодже",
      "form.msg": "Опис",
      "form.msgPh": "Чим ви займаєтеся, хто ваші клієнти, на коли потрібно?",
      "form.send": "Надіслати запит",
      "form.hint": "Відкриється ваша пошта з готовим листом.",
      "form.need": "Потрібно",
      "form.subject": "Дизайн-проєкт — запит від {name}",
      "form.sent": "Відкриваємо вашу пошту з готовим листом. Якщо нічого не сталося, напишіть на {email}.",
      "form.err": "Вкажіть імʼя та контакт, щоб ми могли відповісти.",
      "footer.legal": "Кожен проєкт оцінюємо індивідуально після розмови. Зображення на сайті — ілюстративні візуалізації.",
      "footer.more": "Розпис стін і картини"
    }
  };
  const pl = {};
  $$("[data-i18n]").forEach(el => { pl[el.dataset.i18n] = el.innerHTML.trim(); });
  $$("[data-i18n-aria]").forEach(el => { pl[el.dataset.i18nAria] = el.getAttribute("aria-label"); });
  $$("[data-i18n-ph]").forEach(el => { pl[el.dataset.i18nPh] = el.getAttribute("placeholder"); });
  T.pl = Object.assign(pl, T.pl);
  /* Словник окремої сторінки (напр. uslugi-i18n.js) — перекриває спільні ключі */
  if (window.T_EXTRA) Object.keys(window.T_EXTRA).forEach(l => { T[l] = Object.assign(T[l] || {}, window.T_EXTRA[l]); });

  let lang = "pl";
  function t(key, vars) {
    let s = (T[lang] && T[lang][key]) ?? T.pl[key] ?? "";
    s = s.replace(/\{brand\}/g, CONFIG.brand);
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
    $$("[data-brand]").forEach(el => { el.textContent = CONFIG.brand; });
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
  matchMedia("(min-width: 1001px)").addEventListener("change", e => { if (e.matches) setMenu(false); });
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
  $("#yr").textContent = new Date().getFullYear();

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

  setLang(initialLang(), false);
})();
