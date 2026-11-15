/* Profil sahifasi */
function getProfile() {
  const u = getUser() || { name: "" };
  const [first = "", ...rest] = u.name.split(" ");
  return { first, last: rest.join(" "), avatar: "", interests: "C++, Algoritmlar, Veb-dasturlash", visibility: "private", ...store.get("yh-profile", {}) };
}
function saveProfile(p) { store.set("yh-profile", p); }

function computeStats() {
  const prog = getProgress();
  const all = DEMO.courses.flatMap(allLessons);
  const done = all.filter(l => prog[l.id]?.done).length;
  const scores = Object.values(prog).filter(s => s.quiz).map(s => s.quizScore || 0);
  const exercises = Object.values(prog).reduce((n, s) => n + (s.quiz ? 1 : 0) + (s.blank ? 1 : 0) + (s.cpp ? 1 : 0), 0);
  return {
    done, total: all.length,
    pct: all.length ? Math.round(done / all.length * 100) : 0,
    accuracy: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
    exercises
  };
}

function activityLog() {
  const prog = getProgress();
  const items = [];
  for (const [id, s] of Object.entries(prog)) {
    const { lesson } = findLesson(id);
    if (s.done) items.push({ icon: "circle-check", cls: "act-ok", text: `«${lesson.title}» darsi yakunlandi`, t: "Bugun" });
    if (s.cpp) items.push({ icon: "code", cls: "act-ok", text: `C++ topshiriq bajarildi — «${lesson.title}»`, t: "Bugun" });
    if (s.quiz) items.push({ icon: "list-checks", cls: "act-info", text: `Test yechildi: ${s.quizScore}% — «${lesson.title}»`, t: "Bugun" });
  }
  items.push(
    { icon: "circle-x", cls: "act-err", text: "C++ kompilyatsiya xatosi: ';' belgisi qolib ketgan", t: "Kecha" },
    { icon: "user-plus", cls: "act-info", text: "Yong‘oq Hub’da hisob ochildi", t: "3 kun oldin" }
  );
  return items.slice(0, 7);
}

function avatarHtml(p, cls = "") {
  const name = (p.first + " " + p.last).trim();
  return p.avatar
    ? `<img class="avatar ${cls}" src="${esc(p.avatar)}" alt="" style="object-fit:cover" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'avatar ${cls}',textContent:'${esc(initials(name)).replace(/'/g, "")}'}))">`
    : `<span class="avatar ${cls}">${esc(initials(name))}</span>`;
}

function renderProfile() {
  const root = $("#profileRoot");
  const u = getUser();
  if (!u) {
    root.innerHTML = `
      <div class="container guest-gate">
        <div class="modal-icon"><i data-lucide="user-round"></i></div>
        <h1>Profilingizni ko‘rish uchun kiring</h1>
        <p>Progressingiz, test natijalari va mashqlar tarixi hisobingizda saqlanadi va istalgan qurilmadan ochiladi.</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-primary btn-lg" data-open-auth="login">Kirish</button>
          <button class="btn btn-secondary btn-lg" data-open-auth="signup">Ro‘yxatdan o‘tish</button>
        </div>
      </div>`;
    icons();
    return;
  }
  const p = getProfile();
  const s = computeStats();
  const fullName = (p.first + " " + p.last).trim() || u.name;
  const tags = p.interests.split(",").map(t => t.trim()).filter(Boolean);

  root.innerHTML = `
    <div class="profile-cover"></div>
    <div class="container" style="padding-bottom:72px">
      <div class="profile-head">
        ${avatarHtml(p, "avatar-lg")}
        <div class="info">
          <h1>${esc(fullName)}</h1>
          <p>${esc(u.email)} · <span class="badge ${p.visibility === "public" ? "badge-success" : ""}" style="height:22px"><i data-lucide="${p.visibility === "public" ? "globe" : "lock"}"></i>${p.visibility === "public" ? "Ochiq profil" : "Yopiq profil"}</span></p>
        </div>
        <div class="actions">
          <button class="btn btn-secondary" id="previewPublic"><i data-lucide="eye"></i> Boshqalarga qanday ko‘rinadi</button>
          <button class="btn btn-primary" id="openEdit"><i data-lucide="pencil"></i> Tahrirlash</button>
        </div>
      </div>

      <div class="stat-grid" style="margin-top:28px">
        <div class="stat-card"><div class="sc-top">Yakunlangan darslar <span class="sc-icon"><i data-lucide="circle-check"></i></span></div><b>${s.done}</b><small>jami ${s.total} ta darsdan</small></div>
        <div class="stat-card"><div class="sc-top">Umumiy progress <span class="sc-icon"><i data-lucide="trending-up"></i></span></div><b>${s.pct}%</b><div class="progress" style="margin-top:10px"><span style="width:${s.pct}%"></span></div></div>
        <div class="stat-card"><div class="sc-top">Test aniqligi <span class="sc-icon"><i data-lucide="target"></i></span></div><b>${s.accuracy}%</b><small>barcha testlar bo‘yicha o‘rtacha</small></div>
        <div class="stat-card"><div class="sc-top">Bajarilgan mashqlar <span class="sc-icon"><i data-lucide="dumbbell"></i></span></div><b>${s.exercises}</b><small>test, bo‘sh joy va C++</small></div>
      </div>

      <div class="profile-grid">
        <div>
          <div class="panel">
            <div class="panel-head"><h3>Kurslar bo‘yicha progress</h3><a href="index.html#kurslar" class="btn btn-ghost btn-sm">Barcha kurslar <i data-lucide="arrow-right"></i></a></div>
            ${DEMO.courses.map(c => {
              const cp = courseProgress(c);
              return `<a class="cp-item" href="kurs.html?id=${c.id}">
                <span class="cp-icon ${c.cover}"><i data-lucide="${c.icon}"></i></span>
                <div class="cp-main"><b>${esc(c.title)}</b><div class="progress"><span style="width:${cp.pct}%"></span></div></div>
                <span class="badge ${cp.pct === 100 ? "badge-success" : cp.done ? "badge-primary" : ""}">${cp.done}/${cp.total}</span>
              </a>`;
            }).join("")}
          </div>
          <div class="panel">
            <div class="panel-head"><h3>Sevimli kurslar</h3><small>${getFavs().length} ta</small></div>
            ${getFavs().length
              ? `<div class="fav-list">${getFavs().map(id => { const c = findCourse(id); return `<a class="fav-row" href="kurs.html?id=${c.id}"><span class="th">${coverImg(c, 160)}</span><div><b>${esc(c.title)}</b><small>${esc(findCategory(c.cat).title)}</small></div><span class="heart"><i data-lucide="heart"></i></span></a>`; }).join("")}</div>`
              : `<p style="color:var(--muted);font-size:14.5px">Hali sevimli kurs yo‘q. Kurs kartasidagi yurakcha belgisini bosib qo‘shing.</p>`}
          </div>
          <div class="panel">
            <div class="panel-head"><h3>Faollik tarixi</h3><small>So‘nggi harakatlar</small></div>
            <div class="activity">
              ${activityLog().map(a => `<div class="act-item"><span class="act-icon ${a.cls}"><i data-lucide="${a.icon}"></i></span><div>${esc(a.text)}<small>${a.t}</small></div></div>`).join("")}
            </div>
          </div>
        </div>

        <div>
          <div class="panel">
            <div class="panel-head"><h3>Profil ko‘rinishi</h3></div>
            <div class="visibility-opt ${p.visibility === "private" ? "active" : ""}" data-vis="private" role="radio" tabindex="0" aria-checked="${p.visibility === "private"}">
              <span class="vo-icon"><i data-lucide="lock"></i></span>
              <div><b>Yopiq</b><small>Profilingizni faqat siz va administrator ko‘radi.</small></div>
            </div>
            <div class="visibility-opt ${p.visibility === "public" ? "active" : ""}" data-vis="public" role="radio" tabindex="0" aria-checked="${p.visibility === "public"}">
              <span class="vo-icon"><i data-lucide="globe"></i></span>
              <div><b>Ochiq</b><small>Boshqalar faqat ismingiz, qiziqishlaringiz va progressni ko‘radi. Email hech qachon ko‘rsatilmaydi.</small></div>
            </div>
          </div>
          <div class="panel">
            <div class="panel-head"><h3>Qiziqishlar va maqsadlar</h3><button class="btn btn-ghost btn-sm" id="editInterests"><i data-lucide="pencil"></i></button></div>
            <div class="interests">${tags.length ? tags.map(t => `<span class="badge badge-primary">${esc(t)}</span>`).join("") : '<span style="color:var(--muted);font-size:14px">Hali qo‘shilmagan</span>'}</div>
          </div>
          <div class="panel">
            <div class="panel-head"><h3>Hisob</h3></div>
            <div class="kv" style="margin-top:0">
              <div><span>Kirish usuli</span><b>${u.via === "google" ? "Google" : "Email va parol"}</b></div>
              <div><span>Email</span><b>${esc(u.email)}</b></div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  icons();

  $("#openEdit").onclick = $("#editInterests").onclick = openEdit;
  $("#previewPublic").onclick = openPublic;
  $$(".visibility-opt").forEach(el => {
    const pick = () => {
      const pr = getProfile(); pr.visibility = el.dataset.vis; saveProfile(pr);
      toast(pr.visibility === "public" ? "Profilingiz endi ochiq." : "Profilingiz endi yopiq.", "success");
      renderProfile();
    };
    el.onclick = pick;
    el.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } };
  });
}

function openEdit() {
  const p = getProfile();
  $("#eFirst").value = p.first; $("#eLast").value = p.last; $("#eAvatar").value = p.avatar; $("#eInterests").value = p.interests;
  $("#editModal").classList.add("open");
}
function openPublic() {
  const p = getProfile();
  const s = computeStats();
  const name = (p.first + " " + p.last).trim();
  $("#publicBody").innerHTML = p.visibility === "private"
    ? `<div class="modal-icon"><i data-lucide="lock"></i></div><h2>Profil yopiq</h2><p class="modal-sub">Boshqa foydalanuvchilar sizning profilingizni ko‘ra olmaydi. Uni ochiq qilish uchun «Profil ko‘rinishi» bo‘limidan foydalaning.</p>`
    : `<div style="text-align:center">${avatarHtml(p, "avatar-lg").replace('class="avatar', 'style="margin:0 auto 14px" class="avatar')}
        <h2>${esc(name)}</h2><p class="modal-sub">Yong‘oq Hub talabasi</p>
        <div class="interests" style="justify-content:center;margin:16px 0">${p.interests.split(",").map(t => t.trim()).filter(Boolean).map(t => `<span class="badge badge-primary">${esc(t)}</span>`).join("")}</div>
        <div class="kv" style="text-align:left"><div><span>Yakunlangan darslar</span><b>${s.done}</b></div><div><span>Umumiy progress</span><b>${s.pct}%</b></div></div>
        <p class="modal-foot">Email va shaxsiy faollik ochiq profilda ko‘rsatilmaydi.</p></div>`;
  icons();
  $("#publicModal").classList.add("open");
}

document.addEventListener("DOMContentLoaded", () => {
  renderProfile();
  $("#editForm").onsubmit = e => {
    e.preventDefault();
    const p = getProfile();
    p.first = $("#eFirst").value.trim(); p.last = $("#eLast").value.trim();
    p.avatar = $("#eAvatar").value.trim(); p.interests = $("#eInterests").value.trim();
    if (!p.first) return toast("Iltimos, ismingizni kiriting.", "error");
    saveProfile(p);
    const u = getUser(); u.name = (p.first + " " + p.last).trim(); store.set("yh-user", u); renderAuthSlot();
    $("#editModal").classList.remove("open");
    toast("Profil saqlandi.", "success");
    renderProfile();
  };
  document.addEventListener("click", e => {
    if (e.target.closest("[data-close-edit]") || e.target.id === "editModal") $("#editModal").classList.remove("open");
    if (e.target.closest("[data-close-public]") || e.target.id === "publicModal") $("#publicModal").classList.remove("open");
  });
});
document.addEventListener("auth-change", renderProfile);
