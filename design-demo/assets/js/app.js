/* =========================================================
   Yong‘oq Hub — umumiy skript (demo)
   Mavzu, header/footer, qidiruv, kirish oynasi, sevimlilar, demo ma’lumot
   ========================================================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* xotira yopiq bo‘lishi mumkin */ }
  }
};

function esc(v = "") {
  return String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function icons() { if (window.lucide) window.lucide.createIcons(); }

/* ---------- Demo ma’lumotlar (haqiqiy kontentni administrator qo‘shadi) ---------- */
const photoUrl = (id, w = 640) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
const L = (id, title, dur, type = "youtube") => ({ id, title, dur, type });

const DEMO = {
  categories: [
    { id: "dasturlash", title: "Dasturlash", icon: "code-xml" },
    { id: "algoritmlar", title: "Algoritmlar", icon: "git-branch" },
    { id: "veb", title: "Veb-dasturlash", icon: "globe" },
    { id: "bazalar", title: "Ma’lumotlar bazasi", icon: "database" },
    { id: "savodxonlik", title: "Kompyuter savodxonligi", icon: "monitor" },
    { id: "xavfsizlik", title: "Kiberxavfsizlik", icon: "shield-check" },
    { id: "ai", title: "Sun’iy intellekt", icon: "bot" },
    { id: "mobil", title: "Mobil ilovalar", icon: "smartphone" }
  ],
  courses: [
    {
      id: "cpp", cat: "dasturlash", title: "C++ dasturlash asoslari", icon: "code-xml", cover: "cover-blue", level: "Boshlang‘ich",
      photo: "photo-1555066931-4365d14bab8c",
      desc: "Noldan boshlab C++ tilida dastur yozishni o‘rganing: o‘zgaruvchilar, shartlar, sikllar va funksiyalar.",
      modules: [
        { title: "Kirish", lessons: [
          L("cpp-1", "Dasturlash nima?", "12 daq"),
          L("cpp-2", "Birinchi dastur: Salom, Dunyo!", "15 daq"),
          L("cpp-3", "Kiritish va chiqarish", "18 daq", "mp4")
        ]},
        { title: "O‘zgaruvchilar va turlar", lessons: [
          L("cpp-4", "O‘zgaruvchilar e’lon qilish", "14 daq"),
          L("cpp-5", "Arifmetik amallar", "16 daq"),
          L("cpp-6", "Konstantalar", "10 daq", "mp4")
        ]},
        { title: "Shartlar va sikllar", lessons: [
          L("cpp-7", "if va else operatorlari", "20 daq"),
          L("cpp-8", "for sikli", "17 daq"),
          L("cpp-9", "while sikli", "15 daq")
        ]}
      ]
    },
    {
      id: "algo", cat: "algoritmlar", title: "Algoritmlar va mantiq", icon: "git-branch", cover: "cover-indigo", level: "O‘rta",
      photo: "photo-1531403009284-440f080d1e12",
      desc: "Masalani bosqichlarga bo‘lish, blok-sxemalar, qidirish va saralash algoritmlarini amalda o‘rganing.",
      modules: [
        { title: "Algoritmik fikrlash", lessons: [
          L("al-1", "Algoritm nima?", "10 daq"), L("al-2", "Blok-sxemalar", "14 daq"), L("al-3", "Chiziqli qidiruv", "16 daq")
        ]},
        { title: "Saralash", lessons: [
          L("al-4", "Pufakchali saralash", "18 daq"), L("al-5", "Tanlab saralash", "15 daq")
        ]}
      ]
    },
    {
      id: "veb", cat: "veb", title: "Veb-dasturlash: HTML va CSS", icon: "globe", cover: "cover-cyan", level: "Boshlang‘ich",
      photo: "photo-1547658719-da2b51169166",
      desc: "Birinchi veb-sahifangizni yarating: HTML tuzilishi, matn, rasm, havolalar va CSS bilan chiroyli bezash.",
      modules: [
        { title: "HTML asoslari", lessons: [
          L("w-1", "HTML nima?", "11 daq"), L("w-2", "Teglar va sahifa tuzilishi", "16 daq"), L("w-3", "Havolalar va rasmlar", "14 daq")
        ]},
        { title: "CSS bilan bezash", lessons: [
          L("w-4", "Selektorlar", "15 daq"), L("w-5", "Ranglar va shriftlar", "13 daq")
        ]}
      ]
    },
    {
      id: "sql", cat: "bazalar", title: "Ma’lumotlar bazasi va SQL", icon: "database", cover: "cover-navy", level: "O‘rta",
      photo: "photo-1558494949-ef010cbdcc31",
      desc: "Ma’lumotlarni jadvallarda saqlash va SQL so‘rovlari bilan kerakli ma’lumotni topishni o‘rganing.",
      modules: [
        { title: "Kirish", lessons: [L("d-1", "Ma’lumotlar bazasi nima?", "12 daq"), L("d-2", "Jadvallar va ustunlar", "14 daq")] },
        { title: "SQL so‘rovlari", lessons: [L("d-3", "SELECT so‘rovi", "17 daq"), L("d-4", "WHERE va saralash", "16 daq")] }
      ]
    },
    {
      id: "savod", cat: "savodxonlik", title: "Kompyuter savodxonligi", icon: "monitor", cover: "cover-cyan", level: "Boshlang‘ich",
      photo: "photo-1587831990711-23ca6441447b",
      desc: "Kompyuter qanday ishlashini, fayllar, internet va xavfsizlik asoslarini sodda tilda o‘rganing.",
      modules: [
        { title: "Kompyuter tuzilishi", lessons: [L("sv-1", "Apparat va dasturiy ta’minot", "11 daq"), L("sv-2", "Operatsion tizim", "13 daq")] },
        { title: "Internet", lessons: [L("sv-3", "Internet qanday ishlaydi?", "15 daq"), L("sv-4", "Brauzer va qidiruv", "12 daq", "mp4")] }
      ]
    },
    {
      id: "kiber", cat: "xavfsizlik", title: "Kiberxavfsizlik asoslari", icon: "shield-check", cover: "cover-navy", level: "Boshlang‘ich",
      photo: "photo-1550751827-4bd374c3f58b",
      desc: "Parollar, fishing hujumlari va ikki bosqichli himoya — o‘zingizni internetda himoya qilishni o‘rganing.",
      modules: [
        { title: "Xavfsiz foydalanish", lessons: [L("k-1", "Kuchli parol yaratish", "10 daq"), L("k-2", "Fishing nima?", "13 daq"), L("k-3", "Ikki bosqichli himoya", "11 daq")] }
      ]
    },
    {
      id: "ai", cat: "ai", title: "Sun’iy intellektga kirish", icon: "bot", cover: "cover-indigo", level: "Boshlang‘ich",
      photo: "photo-1677442136019-21780ecad995",
      desc: "Sun’iy intellekt nima, u qanday o‘rganadi va undan kundalik hayotda qanday foydalanish mumkin.",
      modules: [
        { title: "AI nima?", lessons: [L("ai-1", "Sun’iy intellekt nima?", "12 daq"), L("ai-2", "Mashinali o‘rganish", "16 daq"), L("ai-3", "AI vositalaridan foydalanish", "14 daq")] }
      ]
    },
    {
      id: "mobil", cat: "mobil", title: "Mobil ilovalar yaratish asoslari", icon: "smartphone", cover: "cover-blue", level: "O‘rta",
      photo: "photo-1512941937669-90a1b58e7e9c",
      desc: "Mobil ilova g‘oyasidan tayyor interfeysgacha: ilova turlari, rejalashtirish va dizayn asoslari.",
      modules: [
        { title: "Boshlang‘ich qadamlar", lessons: [L("m-1", "Mobil ilova turlari", "11 daq"), L("m-2", "Ilova rejasini tuzish", "14 daq"), L("m-3", "Interfeys dizayni", "17 daq")] }
      ]
    }
  ]
};

function findCourse(id) { return DEMO.courses.find(c => c.id === id) || DEMO.courses[0]; }
function findCategory(id) { return DEMO.categories.find(c => c.id === id) || DEMO.categories[0]; }
function allLessons(course) { return course.modules.flatMap(m => m.lessons); }
function findLesson(id) {
  for (const c of DEMO.courses) for (const m of c.modules) for (const l of m.lessons) if (l.id === id) return { course: c, module: m, lesson: l };
  const c = DEMO.courses[0];
  return { course: c, module: c.modules[0], lesson: c.modules[0].lessons[1] };
}

/* Kurs muqovasi: surat + (internet bo‘lmasa) gradient va ikonka */
function coverImg(c, w = 640) {
  return `<img src="${photoUrl(c.photo, w)}" alt="" loading="lazy" onerror="this.remove()">`;
}

/* ---------- Progress ---------- */
function getProgress() { return store.get("yh-progress", {}); }
function lessonState(id) { return getProgress()[id] || {}; }
function setLessonState(id, patch) {
  const p = getProgress();
  p[id] = { ...(p[id] || {}), ...patch };
  const s = p[id];
  if (s.video && s.quiz && s.blank && s.cpp && !s.done) { s.done = true; s.doneAt = Date.now(); }
  store.set("yh-progress", p);
  return s;
}
function isDone(id) { return !!lessonState(id).done; }
function courseProgress(course) {
  const ls = allLessons(course);
  const done = ls.filter(l => isDone(l.id)).length;
  return { done, total: ls.length, pct: ls.length ? Math.round(done / ls.length * 100) : 0 };
}

/* ---------- Sevimli kurslar ---------- */
function getFavs() { return store.get("yh-favs", []); }
function isFav(id) { return getFavs().includes(id); }
function toggleFav(id) {
  const f = getFavs();
  const i = f.indexOf(id);
  if (i >= 0) f.splice(i, 1); else f.push(id);
  store.set("yh-favs", f);
  return i < 0;
}

/* ---------- Mavzu (qorong‘i / yorug‘) ---------- */
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("yh-theme", t); } catch {}
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-theme-toggle]")) setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

/* ---------- Foydalanuvchi (demo) ---------- */
function getUser() { return store.get("yh-user", null); }
function setUser(u) { store.set("yh-user", u); renderAuthSlot(); document.dispatchEvent(new CustomEvent("auth-change")); }
function initials(name = "") { return name.split(/\s+/).filter(Boolean).slice(0, 2).map(s => s[0]).join("").toUpperCase() || "?"; }

function renderAuthSlot() {
  const slot = $("[data-auth-slot]");
  if (!slot) return;
  const u = getUser();
  if (!u) {
    slot.innerHTML = `
      <button class="btn btn-ghost btn-login" data-open-auth="login"><i data-lucide="user-round"></i>Kirish</button>
      <button class="btn btn-primary" data-open-auth="signup">Ro‘yxatdan o‘tish</button>`;
  } else {
    slot.innerHTML = `
      <div class="user-menu">
        <button class="user-chip" data-user-toggle aria-haspopup="true">
          <span class="avatar">${esc(initials(u.name))}</span><span class="name">${esc(u.name.split(" ")[0])}</span>
          <i data-lucide="chevron-down"></i>
        </button>
        <div class="dropdown" data-user-dropdown>
          <div class="dropdown-head"><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div>
          <a href="profil.html"><i data-lucide="user-round"></i>Mening profilim</a>
          <a href="kurs.html?id=cpp"><i data-lucide="book-open"></i>Kurslarim</a>
          <button data-logout><i data-lucide="log-out"></i>Chiqish</button>
        </div>
      </div>`;
  }
  icons();
}

/* ---------- Header va footer (barcha sahifalarda bir xil) ---------- */
function headerHTML(withSidebar) {
  const cats = DEMO.categories.map(c => `<a href="index.html?cat=${c.id}#kurslar"><i data-lucide="${c.icon}"></i>${esc(c.title)}</a>`).join("");
  const page = location.pathname.split("/").pop() || "index.html";
  const onCourses = ["kurs.html", "dars.html"].includes(page);
  return `
  <header class="site-header">
    <div class="container header-inner">
      ${withSidebar ? '<button class="icon-btn sidebar-toggle" id="sidebarToggle" aria-label="Darslar ro‘yxati"><i data-lucide="panel-left"></i></button>' : ""}
      <a href="index.html" class="logo" aria-label="Yong‘oq Hub — bosh sahifa"><span class="logo-mark">Y</span><span class="logo-text">Yong‘oq <b>Hub</b></span></a>
      <nav class="main-nav" id="mainNav" aria-label="Asosiy menyu">
        <a href="index.html" class="${page === "index.html" ? "active" : ""}">Bosh sahifa</a>
        <div class="nav-item has-dd ${onCourses ? "current" : ""}">
          <button type="button" data-dd aria-haspopup="true">Kurslar <i data-lucide="chevron-down"></i></button>
          <div class="nav-dd">${cats}<a class="dd-all" href="index.html#kurslar"><i data-lucide="layout-grid"></i>Barcha kurslar</a></div>
        </div>
        <div class="nav-item has-dd">
          <button type="button" data-dd aria-haspopup="true">Platforma <i data-lucide="chevron-down"></i></button>
          <div class="nav-dd">
            <a href="index.html#biz-haqimizda"><i data-lucide="heart-handshake"></i>Biz haqimizda</a>
            <a href="index.html#qanday-ishlaydi"><i data-lucide="route"></i>Qanday ishlaydi</a>
            <a href="index.html#afzalliklar"><i data-lucide="star"></i>Afzalliklar</a>
            <a href="index.html#savollar"><i data-lucide="message-circle-question"></i>Savol-javob</a>
          </div>
        </div>
        <a href="index.html#aloqa">Aloqa</a>
      </nav>
      <div class="header-actions">
        <button class="icon-btn" data-open-search aria-label="Kurslarni qidirish"><i data-lucide="search"></i></button>
        <button class="icon-btn" data-theme-toggle aria-label="Yorug‘ yoki qorong‘i rejim"><i data-lucide="sun" class="icon-sun"></i><i data-lucide="moon" class="icon-moon"></i></button>
        <div class="auth-slot" data-auth-slot></div>
        <button class="icon-btn menu-toggle" data-menu-toggle aria-label="Menyuni ochish"><i data-lucide="menu"></i></button>
      </div>
    </div>
  </header>`;
}

function footerHTML() {
  return `
  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <a href="index.html" class="logo"><span class="logo-mark">Y</span><span class="logo-text">Yong‘oq <b>Hub</b></span></a>
        <p>Zamonaviy IT kasblari va dasturlashni qiziqarli, sodda va interaktiv usulda o‘rganish uchun bepul ta’lim platformasi.</p>
      </div>
      <div>
        <h4>Platforma</h4>
        <div class="footer-links">
          <a href="index.html#kurslar">Kurslar</a>
          <a href="index.html#biz-haqimizda">Biz haqimizda</a>
          <a href="index.html#qanday-ishlaydi">Qanday ishlaydi</a>
          <a href="index.html#savollar">Savol-javob</a>
        </div>
      </div>
      <div>
        <h4>Aloqa</h4>
        <div class="footer-links">
          <a href="tel:+998505004425"><i data-lucide="phone"></i> +998 50 500 44 25</a>
          <span><i data-lucide="pen-line"></i> Muallif: Botiroff</span>
        </div>
      </div>
    </div>
    <div class="container footer-bottom">
      <span>© <span data-year>${new Date().getFullYear()}</span> Yong‘oq Hub. Barcha huquqlar himoyalangan.</span>
      <span>Bilim — kelajak poydevori.</span>
    </div>
  </footer>`;
}

function renderSiteChrome() {
  const h = $("#siteHeader");
  if (h) h.outerHTML = headerHTML(h.hasAttribute("data-sidebar"));
  const f = $("#siteFooter");
  if (f) f.outerHTML = footerHTML();
  renderAuthSlot();
  icons();
}

/* ---------- Qidiruv oynasi ---------- */
function ensureSearchModal() {
  if ($("#searchModal")) return;
  document.body.insertAdjacentHTML("beforeend", `
  <div class="modal-backdrop search-modal" id="searchModal" role="dialog" aria-modal="true" aria-label="Kurslarni qidirish">
    <div class="modal">
      <div class="sm-top"><i data-lucide="search"></i><input id="smInput" type="search" placeholder="Kurs nomi yoki mavzu..." autocomplete="off"><kbd>Esc</kbd></div>
      <div class="sm-list" id="smList"></div>
    </div>
  </div>`);
  const m = $("#searchModal");
  m.addEventListener("click", e => { if (e.target === m) closeSearch(); });
  $("#smInput").addEventListener("input", renderSearch);
  icons();
}
function renderSearch() {
  const q = $("#smInput").value.toLowerCase().trim();
  const list = DEMO.courses.filter(c => !q || (c.title + " " + c.desc + " " + findCategory(c.cat).title).toLowerCase().includes(q));
  $("#smList").innerHTML = list.length
    ? list.map(c => `<a class="sm-item" href="kurs.html?id=${c.id}"><span class="th">${coverImg(c, 160)}</span><span><b>${esc(c.title)}</b><small>${esc(findCategory(c.cat).title)} · ${allLessons(c).length} ta dars</small></span></a>`).join("")
    : `<div class="sm-empty">«${esc($("#smInput").value)}» bo‘yicha kurs topilmadi.</div>`;
}
function openSearch() {
  ensureSearchModal();
  $("#smInput").value = "";
  renderSearch();
  $("#searchModal").classList.add("open");
  setTimeout(() => $("#smInput").focus(), 120);
}
function closeSearch() { $("#searchModal")?.classList.remove("open"); }

/* ---------- Kirish oynasi ---------- */
const GOOGLE_SVG = `<svg class="g-icon" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
const DEFAULT_GUEST_MSG = "Mashqlarni yechish va natijangizni saqlash uchun tizimga kiring";

function ensureAuthModal() {
  if ($("#authModal")) return;
  document.body.insertAdjacentHTML("beforeend", `
  <div class="modal-backdrop" id="authModal" role="dialog" aria-modal="true" aria-labelledby="authTitle">
    <div class="modal">
      <button class="modal-close" data-close-modal aria-label="Yopish"><i data-lucide="x"></i></button>
      <div class="modal-icon"><i data-lucide="graduation-cap"></i></div>
      <h2 id="authTitle">Xush kelibsiz!</h2>
      <p class="modal-sub" id="authSub">Davom etish uchun hisobingizga kiring.</p>
      <div class="guest-alert hidden" id="guestAlert"><i data-lucide="lock"></i><span id="guestMsg">${DEFAULT_GUEST_MSG}</span></div>
      <div class="tabs" role="tablist">
        <button class="tab active" data-auth-tab="login" role="tab">Kirish</button>
        <button class="tab" data-auth-tab="signup" role="tab">Ro‘yxatdan o‘tish</button>
      </div>
      <button class="btn btn-google btn-block" id="googleLogin">${GOOGLE_SVG} Google orqali davom etish</button>
      <div class="divider">yoki email orqali</div>
      <form id="authForm" novalidate>
        <div class="form-row signup-only hidden">
          <label class="field"><span>Ism</span><input class="input" id="fFirst" placeholder="Ismingiz" autocomplete="given-name"></label>
          <label class="field"><span>Familiya</span><input class="input" id="fLast" placeholder="Familiyangiz" autocomplete="family-name"></label>
        </div>
        <label class="field"><span>Email</span><input class="input" id="fEmail" type="email" placeholder="name@example.com" autocomplete="email"></label>
        <label class="field"><span>Parol</span><input class="input" id="fPass" type="password" placeholder="Kamida 8 ta belgi" autocomplete="current-password"></label>
        <button class="btn btn-primary btn-block" type="submit" id="authSubmit">Kirish</button>
      </form>
      <p class="modal-foot">Demo rejim: ma’lumotlar faqat shu brauzerda saqlanadi.</p>
    </div>
  </div>`);
  icons();
  const modal = $("#authModal");
  modal.addEventListener("click", e => {
    if (e.target === modal || e.target.closest("[data-close-modal]")) closeAuth();
    const t = e.target.closest("[data-auth-tab]");
    if (t) setAuthMode(t.dataset.authTab);
  });
  $("#googleLogin").onclick = () => finishLogin({ name: "Aziz Karimov", email: "aziz.karimov@gmail.com", via: "google" });
  $("#authForm").onsubmit = e => {
    e.preventDefault();
    const email = $("#fEmail").value.trim();
    const pass = $("#fPass").value;
    const signup = modal.dataset.mode === "signup";
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast("Iltimos, to‘g‘ri email manzilini kiriting.", "error");
    if (pass.length < 8) return toast("Parol kamida 8 ta belgidan iborat bo‘lishi kerak.", "error");
    let name = email.split("@")[0];
    if (signup) {
      const f = $("#fFirst").value.trim(), l = $("#fLast").value.trim();
      if (!f) return toast("Iltimos, ismingizni kiriting.", "error");
      name = (f + " " + l).trim();
    }
    name = name.charAt(0).toUpperCase() + name.slice(1);
    finishLogin({ name, email, via: "email" });
  };
}

function setAuthMode(mode) {
  const m = $("#authModal");
  m.dataset.mode = mode;
  $$("[data-auth-tab]", m).forEach(t => t.classList.toggle("active", t.dataset.authTab === mode));
  $(".signup-only", m).classList.toggle("hidden", mode !== "signup");
  $("#authTitle").textContent = mode === "signup" ? "Hisob yarating" : "Xush kelibsiz!";
  $("#authSub").textContent = mode === "signup" ? "Bepul hisob oching va o‘rganishni boshlang." : "Davom etish uchun hisobingizga kiring.";
  $("#authSubmit").textContent = mode === "signup" ? "Ro‘yxatdan o‘tish" : "Kirish";
}

let afterLogin = null;
function openAuth(mode = "login", { guest = false, msg = "", then = null } = {}) {
  ensureAuthModal();
  setAuthMode(mode);
  afterLogin = then;
  $("#guestMsg").textContent = msg || DEFAULT_GUEST_MSG;
  $("#guestAlert").classList.toggle("hidden", !guest);
  $("#authModal").classList.add("open");
  setTimeout(() => $("#fEmail")?.focus(), 150);
}
function closeAuth() { $("#authModal")?.classList.remove("open"); }
function finishLogin(user) {
  setUser(user);
  closeAuth();
  toast(`Xush kelibsiz, ${user.name.split(" ")[0]}!`, "success");
  if (afterLogin) { const f = afterLogin; afterLogin = null; f(); }
}

/** Mehmon bo‘lsa — kirish oynasini ochadi; aks holda amalni bajaradi */
function requireAuth(action, msg = "") {
  if (getUser()) return action();
  openAuth("login", { guest: true, msg, then: action });
}

/* ---------- Bildirishnoma ---------- */
function toast(msg, type = "info") {
  let wrap = $(".toast-wrap");
  if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; document.body.appendChild(wrap); }
  const icon = type === "success" ? "circle-check" : type === "error" ? "circle-alert" : "info";
  const el = document.createElement("div");
  el.className = "toast " + type;
  el.innerHTML = `<i data-lucide="${icon}"></i><span>${esc(msg)}</span>`;
  wrap.appendChild(el);
  icons();
  setTimeout(() => { el.style.transition = ".25s"; el.style.opacity = "0"; setTimeout(() => el.remove(), 260); }, 2800);
}

/* ---------- Oddiy markdown ko‘rsatgich ---------- */
function renderMarkdown(src = "") {
  const blocks = [];
  let text = esc(src).replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    blocks.push(`<pre><code>${code.replace(/\n$/, "")}</code></pre>`);
    return `\u0000${blocks.length - 1}\u0000`;
  });
  const inline = s => s
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return text.split(/\n{2,}/).map(chunk => {
    const t = chunk.trim();
    if (!t) return "";
    const m = t.match(/^\u0000(\d+)\u0000$/);
    if (m) return blocks[+m[1]];
    if (/^### /.test(t)) return `<h3>${inline(t.slice(4))}</h3>`;
    if (/^## /.test(t)) return `<h3>${inline(t.slice(3))}</h3>`;
    if (/^- /m.test(t) && t.split("\n").every(l => /^- /.test(l))) return `<ul>${t.split("\n").map(l => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>`;
    return `<p>${inline(t).replace(/\n/g, "<br>")}</p>`;
  }).join("").replace(/\u0000(\d+)\u0000/g, (_, i) => blocks[+i]);
}

/* ---------- Umumiy bosishlar ---------- */
document.addEventListener("click", e => {
  const tgl = e.target.closest("[data-user-toggle]");
  const dd = $("[data-user-dropdown]");
  if (tgl && dd) { dd.classList.toggle("open"); return; }
  if (dd && !e.target.closest("[data-user-dropdown]")) dd.classList.remove("open");
  if (e.target.closest("[data-logout]")) { setUser(null); toast("Tizimdan chiqdingiz."); }

  const ob = e.target.closest("[data-open-auth]");
  if (ob) openAuth(ob.dataset.openAuth);
  if (e.target.closest("[data-open-search]")) openSearch();

  const ddb = e.target.closest("[data-dd]");
  $$(".has-dd.open").forEach(x => { if (!ddb || x !== ddb.parentElement) x.classList.remove("open"); });
  if (ddb) ddb.parentElement.classList.toggle("open");

  if (e.target.closest("[data-menu-toggle]")) $("#mainNav")?.classList.toggle("open");
  else if (e.target.closest("#mainNav a")) $("#mainNav")?.classList.remove("open");
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeAuth(); closeSearch(); }
});

/* ---------- Ishga tushirish ---------- */
renderSiteChrome();
document.addEventListener("DOMContentLoaded", () => {
  const y = $("[data-year]"); if (y) y.textContent = new Date().getFullYear();
  icons();
});
