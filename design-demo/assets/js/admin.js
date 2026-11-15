/* =========================================================
   Admin panel (demo) — barcha o‘zgarishlar faqat shu brauzerda saqlanadi
   ========================================================= */

const VIEW_TITLES = {
  dashboard: "Boshqaruv paneli",
  courses: "Kurslar va darslar",
  lesson: "Dars muharriri",
  exercises: "Mashqlar",
  students: "Talabalar"
};

/* ---------- Yo‘naltirish ---------- */
function showView(name) {
  if (!VIEW_TITLES[name]) name = "dashboard";
  $$(".admin-view").forEach(v => v.classList.toggle("active", v.dataset.view === name));
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === name));
  $("#viewTitle").textContent = VIEW_TITLES[name];
  $("#adminSidebar").classList.remove("open");
  window.scrollTo({ top: 0 });
}
window.addEventListener("hashchange", () => showView(location.hash.slice(1)));

/* ---------- Saralash (drag & drop) ---------- */
function sortable(container, selector, onMove) {
  const items = () => $$(selector, container).filter(el => el.parentElement === container);
  let dragEl = null;
  items().forEach(item => {
    const handle = $(".drag-handle", item);
    if (handle) {
      handle.addEventListener("mousedown", () => { item.draggable = true; });
      handle.addEventListener("mouseup", () => { item.draggable = false; });
    }
    item.addEventListener("dragstart", e => {
      if (e.target !== item) return;
      e.stopPropagation();
      dragEl = item;
      item.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", "");
    });
    item.addEventListener("dragend", e => {
      e.stopPropagation();
      item.draggable = false;
      item.classList.remove("dragging");
      items().forEach(i => i.classList.remove("drag-over"));
      dragEl = null;
    });
    item.addEventListener("dragover", e => {
      if (!dragEl || dragEl === item) return;
      e.preventDefault(); e.stopPropagation();
      item.classList.add("drag-over");
    });
    item.addEventListener("dragleave", () => item.classList.remove("drag-over"));
    item.addEventListener("drop", e => {
      if (!dragEl || dragEl === item) return;
      e.preventDefault(); e.stopPropagation();
      const list = items();
      onMove(list.indexOf(dragEl), list.indexOf(item));
    });
  });
}
function move(arr, from, to) { const [x] = arr.splice(from, 1); arr.splice(to, 0, x); }

/* =========================================================
   BOSHQARUV PANELI
   ========================================================= */
function renderDashboard() {
  const visits = [312, 280, 365, 410, 390, 455, 520, 488, 470, 560, 610, 590, 645, 702];
  const days = ["29", "30", "31", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"];
  const max = Math.max(...visits);
  $("#visitChart").innerHTML = visits.map((v, i) =>
    `<div class="bar" data-v="${v}"><span style="height:${Math.round(v / max * 100)}%"></span><small>${days[i]}</small></div>`).join("");

  const popular = [
    ["Birinchi dastur: Salom, Dunyo!", "C++ dasturlash asoslari", 1240],
    ["Dasturlash nima?", "C++ dasturlash asoslari", 1105],
    ["Internet qanday ishlaydi?", "Kompyuter savodxonligi", 864],
    ["if va else operatorlari", "C++ dasturlash asoslari", 702],
    ["Algoritm nima?", "Algoritmlar va mantiq", 590]
  ];
  $("#popularList").innerHTML = popular.map((p, i) => `
    <div class="rank-item"><span class="rk">${i + 1}</span>
      <div class="rk-main"><b>${esc(p[0])}</b><small>${esc(p[1])}</small></div>
      <span class="rk-val">${p[2].toLocaleString("uz-UZ").replace(/,/g, " ")}</span></div>`).join("");

  const errs = [
    ["for siklida yig‘indini hisoblash", "for sikli", "C++", 412, 68],
    ["Bo‘sh joy: shart operatorlari", "if va else operatorlari", "Bo‘sh joy", 530, 54],
    ["Test: ma’lumot turlari", "O‘zgaruvchilar e’lon qilish", "ABCD test", 688, 47],
    ["Ikki sonni qo‘shish", "Arifmetik amallar", "C++", 375, 41],
    ["Test: while sharti", "while sikli", "ABCD test", 290, 33]
  ];
  $("#errorTable").innerHTML = errs.map(e => `
    <tr><td><b style="color:var(--text)">${esc(e[0])}</b></td><td>${esc(e[1])}</td>
    <td><span class="badge ${e[2] === "C++" ? "badge-success" : e[2] === "ABCD test" ? "badge-primary" : "badge-warning"}">${e[2]}</span></td>
    <td>${e[3]}</td>
    <td><div class="mini-bar"><div class="progress err-bar"><span style="width:${e[4]}%"></span></div><b style="color:${e[4] > 50 ? "var(--danger-text)" : "var(--text)"}">${e[4]}%</b></div></td></tr>`).join("");

  $("#rangeSeg").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#rangeSeg button").forEach(x => x.classList.toggle("active", x === b));
    toast("Demo: davr bo‘yicha filtr haqiqiy ma’lumotlarda ishlaydi.");
  };
}

/* =========================================================
   KURSLAR QURUVCHISI
   ========================================================= */
function initialCourses() {
  const copy = JSON.parse(JSON.stringify(DEMO.courses));
  copy.forEach((c, i) => {
    c.status = i === copy.length - 1 ? "draft" : "published";
    c.modules.forEach(m => m.lessons.forEach((l, j) => { l.status = (i === 0 && m.title === "Shartlar va sikllar" && j === 2) ? "draft" : c.status; }));
  });
  return copy;
}
let courses = store.get("yh-admin-courses-v2", null) || initialCourses();
let selectedCourse = courses[0]?.id;
function saveCourses() { store.set("yh-admin-courses-v2", courses); $("#navCourseCount").textContent = courses.length; }
const statusBadge = s => s === "published"
  ? '<span class="badge badge-success"><i data-lucide="globe"></i>Nashr qilingan</span>'
  : '<span class="badge badge-warning"><i data-lucide="pencil-line"></i>Qoralama</span>';

function renderCourseList() {
  const box = $("#courseListAdmin");
  box.innerHTML = courses.map(c => `
    <div class="ca-item ${c.id === selectedCourse ? "active" : ""}" data-course-id="${c.id}">
      <span class="drag-handle" title="Ushlab suring"><i data-lucide="grip-vertical"></i></span>
      <span class="ca-icon ${c.cover}"><i data-lucide="${c.icon}"></i></span>
      <div class="ca-main"><b>${esc(c.title)}</b><small>${c.modules.length} modul · ${allLessons(c).length} dars · ${c.status === "published" ? "Nashrda" : "Qoralama"}</small></div>
    </div>`).join("") || `<div class="empty"><div class="empty-icon"><i data-lucide="layers"></i></div><h3>Hali kurs yo‘q</h3><p>«Yangi kurs» tugmasi bilan birinchi kursni yarating.</p></div>`;
  icons();
  sortable(box, ".ca-item", (from, to) => { move(courses, from, to); saveCourses(); renderCourseList(); toast("Kurslar tartibi saqlandi.", "success"); });
}

function renderCourseDetail() {
  const c = courses.find(x => x.id === selectedCourse);
  const box = $("#courseDetail");
  if (!c) { box.innerHTML = `<div class="empty"><h3>Kurs tanlanmagan</h3><p>Chap tomondan kursni tanlang.</p></div>`; return; }
  let n = 0;
  box.innerHTML = `
    <div class="panel-head" style="align-items:flex-start">
      <div style="display:flex;gap:14px;align-items:center;min-width:0">
        <span class="ca-icon ${c.cover}" style="width:48px;height:48px;border-radius:13px;display:grid;place-items:center;color:#fff;font-size:22px;flex:none"><i data-lucide="${c.icon}"></i></span>
        <div style="min-width:0"><h3 style="font-size:19px">${esc(c.title)}</h3><div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap">${statusBadge(c.status)}<span class="badge badge-primary">${esc(findCategory(c.cat).title)}</span><span class="badge">${esc(c.level)}</span></div></div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-sm ${c.status === "published" ? "btn-secondary" : "btn-primary"}" data-act="toggle-course">${c.status === "published" ? '<i data-lucide="eye-off"></i> Nashrdan olish' : '<i data-lucide="send"></i> Nashr qilish'}</button>
        <a class="btn btn-sm btn-secondary" href="kurs.html?id=${c.id}" target="_blank"><i data-lucide="eye"></i> Ko‘rish</a>
        <button class="btn btn-sm btn-danger-ghost" data-act="delete-course"><i data-lucide="trash-2"></i></button>
      </div>
    </div>
    <p style="color:var(--text-2);font-size:14px;margin:-4px 0 20px">${esc(c.desc)}</p>
    <div id="modBox">
      ${c.modules.map((m, mi) => `
        <div class="mod-admin" data-mi="${mi}">
          <div class="mod-admin-head">
            <span class="drag-handle" title="Modulni suring"><i data-lucide="grip-vertical"></i></span>
            <b>${mi + 1}-modul. ${esc(m.title)}</b>
            <span class="badge">${m.lessons.length} dars</span>
            <div class="row-actions">
              <button data-act="rename-module" data-mi="${mi}" title="Nomini o‘zgartirish"><i data-lucide="pencil"></i></button>
              <button class="del" data-act="delete-module" data-mi="${mi}" title="O‘chirish"><i data-lucide="trash-2"></i></button>
            </div>
          </div>
          <div class="les-box" data-mi="${mi}">
            ${m.lessons.map((l, li) => {
              n++;
              return `<div class="les-admin" data-li="${li}">
                ${li > 0 ? `<div class="insert-line" style="position:absolute;left:0;right:0;top:0"><button data-act="insert-lesson" data-mi="${mi}" data-li="${li}"><i data-lucide="plus"></i> Shu yerga dars</button></div>` : ""}
                <span class="drag-handle"><i data-lucide="grip-vertical"></i></span>
                <span style="color:var(--muted);font-size:12px;font-weight:800;width:20px">${n}</span>
                <span class="la-type" title="${l.type === "mp4" ? "MP4 video" : "YouTube"}"><i data-lucide="${l.type === "mp4" ? "film" : "youtube"}"></i></span>
                <span class="la-title">${esc(l.title)}</span>
                ${l.status === "published" ? '<span class="badge badge-success">Nashrda</span>' : '<span class="badge badge-warning">Qoralama</span>'}
                <div class="row-actions">
                  <button data-act="edit-lesson" title="Tahrirlash"><i data-lucide="pencil"></i></button>
                  <button data-act="toggle-lesson" data-mi="${mi}" data-li="${li}" title="${l.status === "published" ? "Nashrdan olish" : "Nashr qilish"}"><i data-lucide="${l.status === "published" ? "eye-off" : "eye"}"></i></button>
                  <button class="del" data-act="delete-lesson" data-mi="${mi}" data-li="${li}" title="O‘chirish"><i data-lucide="trash-2"></i></button>
                </div>
              </div>`;
            }).join("")}
          </div>
          <button class="add-row" data-act="add-lesson" data-mi="${mi}"><i data-lucide="plus"></i> Dars qo‘shish</button>
        </div>`).join("")}
    </div>
    <button class="btn btn-secondary btn-block" data-act="add-module" style="margin-top:4px;border-style:dashed"><i data-lucide="folder-plus"></i> Modul qo‘shish</button>`;
  $$(".les-admin", box).forEach(el => el.style.position = "relative");
  icons();

  sortable($("#modBox"), ".mod-admin", (from, to) => {
    move(c.modules, from, to); saveCourses(); renderCourseDetail(); toast("Modullar tartibi saqlandi.", "success");
  });
  $$(".les-box", box).forEach(lb => sortable(lb, ".les-admin", (from, to) => {
    move(c.modules[+lb.dataset.mi].lessons, from, to); saveCourses(); renderCourseDetail(); toast("Darslar tartibi saqlandi.", "success");
  }));
}

function newLesson(title = "Yangi dars") {
  return { id: "new-" + Date.now(), title, dur: "—", type: "youtube", status: "draft" };
}

document.addEventListener("click", e => {
  const item = e.target.closest(".ca-item");
  if (item && !e.target.closest(".drag-handle")) { selectedCourse = item.dataset.courseId; renderCourseList(); renderCourseDetail(); return; }

  const b = e.target.closest("[data-act]");
  if (!b) return;
  const c = courses.find(x => x.id === selectedCourse);
  const mi = +b.dataset.mi, li = +b.dataset.li;
  switch (b.dataset.act) {
    case "toggle-course":
      c.status = c.status === "published" ? "draft" : "published";
      toast(c.status === "published" ? "Kurs nashr qilindi — talabalarga ko‘rinadi." : "Kurs qoralamaga qaytarildi.", "success");
      break;
    case "delete-course":
      if (!confirm(`«${c.title}» kursini butunlay o‘chirasizmi? Bu amalni ortga qaytarib bo‘lmaydi.`)) return;
      courses = courses.filter(x => x !== c); selectedCourse = courses[0]?.id; toast("Kurs o‘chirildi.");
      break;
    case "add-module": {
      const t = prompt("Yangi modul nomi:", "Yangi modul"); if (!t) return;
      c.modules.push({ title: t.trim(), lessons: [] }); toast("Modul qo‘shildi.", "success"); break;
    }
    case "rename-module": {
      const t = prompt("Modulning yangi nomi:", c.modules[mi].title); if (!t) return;
      c.modules[mi].title = t.trim(); break;
    }
    case "delete-module":
      if (!confirm("Modul va undagi barcha darslar o‘chiriladi. Davom etasizmi?")) return;
      c.modules.splice(mi, 1); toast("Modul o‘chirildi."); break;
    case "add-lesson": {
      const t = prompt("Dars nomi:", "Yangi dars"); if (!t) return;
      c.modules[mi].lessons.push(newLesson(t.trim())); toast("Dars qoralama sifatida qo‘shildi.", "success"); break;
    }
    case "insert-lesson": {
      const t = prompt("Bu yerga qo‘shiladigan dars nomi:", "Yangi dars"); if (!t) return;
      c.modules[mi].lessons.splice(li, 0, newLesson(t.trim())); toast("Dars kerakli joyga qo‘shildi.", "success"); break;
    }
    case "toggle-lesson": {
      const l = c.modules[mi].lessons[li];
      l.status = l.status === "published" ? "draft" : "published";
      toast(l.status === "published" ? "Dars nashr qilindi." : "Dars qoralamaga qaytarildi."); break;
    }
    case "delete-lesson":
      if (!confirm("Darsni o‘chirasizmi?")) return;
      c.modules[mi].lessons.splice(li, 1); toast("Dars o‘chirildi."); break;
    case "edit-lesson":
      location.hash = "#lesson"; return;
    default: return;
  }
  saveCourses(); renderCourseList(); renderCourseDetail();
});

/* Yangi kurs oynasi */
function slugify(s) {
  return s.toLowerCase().replace(/[‘’'`ʻʼ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function initCourseModal() {
  const modal = $("#courseModal");
  $("#ncCat").innerHTML = DEMO.categories.map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join("");
  let slugTouched = false;
  $("#newCourseBtn").onclick = () => { $("#courseForm").reset(); slugTouched = false; $("#slugPreview").textContent = "..."; modal.classList.add("open"); setTimeout(() => $("#ncTitle").focus(), 100); };
  $("#ncTitle").oninput = () => { if (!slugTouched) $("#ncSlug").value = slugify($("#ncTitle").value); $("#slugPreview").textContent = $("#ncSlug").value || "..."; };
  $("#ncSlug").oninput = () => { slugTouched = true; $("#ncSlug").value = slugify($("#ncSlug").value); $("#slugPreview").textContent = $("#ncSlug").value || "..."; };
  modal.addEventListener("click", e => { if (e.target === modal || e.target.closest("[data-close-course]")) modal.classList.remove("open"); });
  $("#courseForm").onsubmit = e => {
    e.preventDefault();
    const title = $("#ncTitle").value.trim();
    const slug = $("#ncSlug").value || slugify(title);
    if (courses.some(c => c.id === slug)) return toast("Bu havola (slug) band. Boshqasini tanlang.", "error");
    const covers = ["cover-blue", "cover-cyan", "cover-indigo", "cover-navy"];
    courses.push({
      id: slug, title, cat: $("#ncCat").value, desc: $("#ncDesc").value.trim() || "Tavsif hali qo‘shilmagan.", level: $("#ncLevel").value,
      status: $("#ncStatus").value, icon: "book-open", cover: covers[courses.length % covers.length], photo: "photo-1481627834876-b7833e8f5570", modules: []
    });
    selectedCourse = slug;
    saveCourses(); renderCourseList(); renderCourseDetail();
    modal.classList.remove("open");
    toast("Kurs yaratildi. Endi modul va darslar qo‘shing.", "success");
  };
}

/* =========================================================
   DARS MUHARRIRI
   ========================================================= */
const MAX_MP4_MB = 500, MAX_ATT_MB = 20;
let attachments = [
  { name: "Dars konspekti.pdf", size: 1.2 * 1024 * 1024, type: "pdf" },
  { name: "salom_dunyo.cpp", size: 820, type: "cpp" }
];
const fmtSize = b => b > 1024 * 1024 ? (b / 1024 / 1024).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";

function ytId(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1);
    if (u.pathname.startsWith("/embed/")) return u.pathname.split("/")[2];
    if (u.pathname.startsWith("/shorts/")) return u.pathname.split("/")[2];
    return u.searchParams.get("v");
  } catch { return null; }
}

function renderAttachments() {
  $("#attList").innerHTML = attachments.map((a, i) => `
    <div class="file-item">
      <span class="a-icon ${a.type === "pdf" ? "a-pdf" : "a-cpp"}"><i data-lucide="${a.type === "pdf" ? "file-text" : "file-code"}"></i></span>
      <div class="fi-main"><b>${esc(a.name)}</b><small>${a.type.toUpperCase()} · ${fmtSize(a.size)}</small>${a.progress < 100 ? `<div class="progress upload-progress"><span style="width:${a.progress}%"></span></div>` : ""}</div>
      <div class="row-actions"><button class="del" data-del-att="${i}" title="O‘chirish"><i data-lucide="trash-2"></i></button></div>
    </div>`).join("");
  icons();
}

function fakeUpload(entry, render) {
  entry.progress = 0;
  const t = setInterval(() => {
    entry.progress = Math.min(100, entry.progress + 12 + Math.random() * 18);
    render();
    if (entry.progress >= 100) { clearInterval(t); toast(`«${entry.name}» yuklandi.`, "success"); }
  }, 180);
}

function handleAttFiles(files) {
  [...files].forEach(f => {
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["pdf", "cpp"].includes(ext)) return toast(`«${f.name}» — faqat .pdf va .cpp fayllar qabul qilinadi.`, "error");
    if (f.size > MAX_ATT_MB * 1024 * 1024) return toast(`«${f.name}» juda katta. Maksimal hajm: ${MAX_ATT_MB} MB.`, "error");
    const entry = { name: f.name, size: f.size, type: ext };
    attachments.push(entry);
    fakeUpload(entry, renderAttachments);
  });
}

let mp4File = null;
function renderMp4() {
  $("#mp4List").innerHTML = mp4File ? `
    <div class="file-item">
      <span class="a-icon a-cpp"><i data-lucide="film"></i></span>
      <div class="fi-main"><b>${esc(mp4File.name)}</b><small>MP4 · ${fmtSize(mp4File.size)}${mp4File.progress >= 100 ? " · Yuklandi" : ` · ${Math.round(mp4File.progress)}%`}</small>${mp4File.progress < 100 ? `<div class="progress upload-progress"><span style="width:${mp4File.progress}%"></span></div>` : ""}</div>
      <div class="row-actions"><button class="del" id="delMp4" title="O‘chirish"><i data-lucide="trash-2"></i></button></div>
    </div>` : "";
  icons();
  const d = $("#delMp4"); if (d) d.onclick = () => { mp4File = null; renderMp4(); };
}
function handleMp4(files) {
  const f = files[0]; if (!f) return;
  if (!/\.mp4$/i.test(f.name) && f.type !== "video/mp4") return toast("Faqat .mp4 formatidagi video qabul qilinadi.", "error");
  if (f.size > MAX_MP4_MB * 1024 * 1024) return toast(`Video juda katta. Maksimal hajm: ${MAX_MP4_MB} MB.`, "error");
  mp4File = { name: f.name, size: f.size };
  fakeUpload(mp4File, renderMp4);
}

function bindDrop(zone, input, handler) {
  input.onchange = () => { handler(input.files); input.value = ""; };
  ["dragenter", "dragover"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.add("over"); }));
  ["dragleave", "drop"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.remove("over"); }));
  zone.addEventListener("drop", e => handler(e.dataTransfer.files));
}

function initLessonEditor() {
  // Video manbasi
  $("#mediaSeg").onclick = e => {
    const b = e.target.closest("[data-media]"); if (!b) return;
    $$("#mediaSeg button").forEach(x => x.classList.toggle("active", x === b));
    $("#mediaYoutube").classList.toggle("hidden", b.dataset.media !== "youtube");
    $("#mediaMp4").classList.toggle("hidden", b.dataset.media !== "mp4");
  };
  $("#ytUrl").oninput = () => {
    const id = ytId($("#ytUrl").value.trim());
    $("#ytPreview").innerHTML = id && /^[\w-]{6,}$/.test(id)
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1" title="YouTube video" allowfullscreen loading="lazy"></iframe>`
      : `<span>${$("#ytUrl").value.trim() ? "Havola noto‘g‘ri. YouTube video havolasini kiriting." : "Havola kiritilgach, video shu yerda ko‘rinadi"}</span>`;
  };
  bindDrop($("#mp4Drop"), $("#mp4Input"), handleMp4);
  bindDrop($("#attDrop"), $("#attInput"), handleAttFiles);
  renderAttachments();
  $("#attList").onclick = e => { const b = e.target.closest("[data-del-att]"); if (b) { attachments.splice(+b.dataset.delAtt, 1); renderAttachments(); } };

  // Markdown
  const md = $("#mdText");
  md.value = "C++ dasturi bir nechta qismdan iborat.\n\n### Dastur tuzilishi\n\n```\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Salom, Dunyo!\";\n    return 0;\n}\n```\n\n- `cout` — ekranga ma’lumot chiqaradi.\n- `return 0;` — dastur muvaffaqiyatli tugaganini bildiradi.\n\nHar bir buyruq oxirida **nuqtali vergul** qo‘yiladi.";
  $("#mdSeg").onclick = e => {
    const b = e.target.closest("[data-md]"); if (!b) return;
    $$("#mdSeg button").forEach(x => x.classList.toggle("active", x === b));
    const prev = b.dataset.md === "preview";
    $("#mdWrite").classList.toggle("hidden", prev);
    $("#mdPreview").classList.toggle("hidden", !prev);
    if (prev) $("#mdPreview").innerHTML = renderMarkdown(md.value) || '<p style="color:var(--muted)">Hali matn yozilmagan.</p>';
  };
  $(".md-toolbar").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    md.focus();
    const s = md.selectionStart, en = md.selectionEnd, sel = md.value.slice(s, en);
    if (b.dataset.mdInsert) {
      const w = b.dataset.mdInsert;
      document.execCommand("insertText", false, w + (sel || "matn") + w);
    } else if (b.dataset.mdLine) {
      const ls = md.value.lastIndexOf("\n", s - 1) + 1;
      md.setSelectionRange(ls, ls);
      document.execCommand("insertText", false, b.dataset.mdLine);
    }
  };

  // Holat
  let published = false;
  const paintStatus = () => {
    const p = $("#statusPill");
    p.classList.toggle("pub", published);
    p.innerHTML = `<span class="dot"></span><div><b>${published ? "Nashr qilingan" : "Qoralama"}</b><small>${published ? "Talabalarga ko‘rinadi" : "Talabalarga ko‘rinmaydi"}</small></div>`;
    $("#publishBtn").innerHTML = published ? '<i data-lucide="eye-off"></i> Nashrdan olish' : '<i data-lucide="send"></i> Nashr qilish';
    $("#publishBtn").className = "btn btn-block " + (published ? "btn-secondary" : "btn-primary");
    icons();
  };
  $("#publishBtn").onclick = () => {
    if (!$("#lTitle").value.trim()) return toast("Dars nomini kiriting.", "error");
    published = !published; paintStatus();
    toast(published ? "Dars nashr qilindi." : "Dars nashrdan olindi.", "success");
  };
  $("#draftBtn").onclick = () => toast("Qoralama saqlandi.", "success");
  $("#deleteLesson").onclick = () => { if (confirm("Darsni butunlay o‘chirasizmi? Bu amalni ortga qaytarib bo‘lmaydi.")) toast("Demo: dars o‘chirilgan bo‘lardi."); };
  paintStatus();
}

/* =========================================================
   MASHQLAR
   ========================================================= */
let exercises = [
  { type: "quiz", title: "C++ da ekranga ma’lumot chiqarish uchun qaysi buyruq ishlatiladi?", meta: "4 variant · to‘g‘ri: B" },
  { type: "quiz", title: "Dastur qaysi funksiyadan boshlab bajariladi?", meta: "4 variant · to‘g‘ri: C" },
  { type: "quiz", title: "Har bir buyruq oxiriga qaysi belgi qo‘yiladi?", meta: "4 variant · to‘g‘ri: D" },
  { type: "quiz", title: "#include <iostream> nima uchun kerak?", meta: "4 variant · to‘g‘ri: A" },
  { type: "quiz", title: "return 0; nimani bildiradi?", meta: "4 variant · to‘g‘ri: B" },
  { type: "blank", title: "C++ da ekranga matn chiqarish uchun ___ buyrug‘i ishlatiladi...", meta: "3 ta bo‘sh joy" },
  { type: "cpp", title: "Ekranga «Salom, Dunyo!» chiqaring", meta: "Kutilgan natija: Salom, Dunyo!" }
];
const EX_META = {
  quiz: ["ex-quiz", "list-checks", "ABCD test"],
  blank: ["ex-blank", "text-cursor-input", "Bo‘sh joy"],
  cpp: ["ex-cpp", "code", "C++"]
};

function renderExercises() {
  const box = $("#exList");
  $("#exCount").textContent = exercises.length + " ta";
  box.innerHTML = exercises.map((x, i) => `
    <div class="ex-item">
      <span class="drag-handle"><i data-lucide="grip-vertical"></i></span>
      <span class="ex-type ${EX_META[x.type][0]}" title="${EX_META[x.type][2]}"><i data-lucide="${EX_META[x.type][1]}"></i></span>
      <div class="ex-main"><b>${i + 1}. ${esc(x.title)}</b><small>${EX_META[x.type][2]} · ${esc(x.meta)}</small></div>
      <div class="row-actions">
        <button data-ex-edit="${i}" title="Tahrirlash"><i data-lucide="pencil"></i></button>
        <button class="del" data-ex-del="${i}" title="O‘chirish"><i data-lucide="trash-2"></i></button>
      </div>
    </div>`).join("") || `<div class="empty"><h3>Mashqlar yo‘q</h3><p>Chap tomondagi forma orqali qo‘shing.</p></div>`;
  icons();
  sortable(box, ".ex-item", (from, to) => { move(exercises, from, to); renderExercises(); toast("Mashqlar tartibi saqlandi.", "success"); });
}

function blankPreview() {
  const t = esc($("#bText").value);
  $("#bPreview").innerHTML = t.replace(/\[\[(.+?)\]\]/g, '<span class="blank-input" style="display:inline-grid;place-items:center;width:auto;min-width:80px;padding:0 10px">____</span>') || '<span style="color:var(--muted)">Matn yozing...</span>';
}

function initExercises() {
  $("#exSeg").onclick = e => {
    const b = e.target.closest("[data-ex]"); if (!b) return;
    $$("#exSeg button").forEach(x => x.classList.toggle("active", x === b));
    $("#exQuiz").classList.toggle("hidden", b.dataset.ex !== "quiz");
    $("#exBlank").classList.toggle("hidden", b.dataset.ex !== "blank");
    $("#exCpp").classList.toggle("hidden", b.dataset.ex !== "cpp");
  };
  $("#cStarter").value = "#include <iostream>\nusing namespace std;\n\nint main() {\n    // Kodingizni shu yerga yozing\n    return 0;\n}";
  $("#bText").oninput = blankPreview;
  blankPreview();

  $("#exQuiz").onsubmit = e => {
    e.preventDefault();
    const correct = +$('#exQuiz input[name="correct"]:checked').value;
    exercises.push({ type: "quiz", title: $("#qText").value.trim(), meta: "4 variant · to‘g‘ri: " + "ABCD"[correct] });
    e.target.reset(); renderExercises(); toast("Test qo‘shildi.", "success");
  };
  $("#exBlank").onsubmit = e => {
    e.preventDefault();
    const n = ($("#bText").value.match(/\[\[(.+?)\]\]/g) || []).length;
    if (!n) return toast("Kamida bitta [[javob]] belgilang.", "error");
    exercises.push({ type: "blank", title: $("#bText").value.trim().slice(0, 60) + "...", meta: `${n} ta bo‘sh joy` });
    renderExercises(); toast("Mashq qo‘shildi.", "success");
  };
  $("#exCpp").onsubmit = e => {
    e.preventDefault();
    exercises.push({ type: "cpp", title: $("#cPrompt").value.trim(), meta: "Kutilgan natija: " + $("#cExpected").value.trim().split("\n")[0] });
    $("#cPrompt").value = ""; $("#cExpected").value = "";
    renderExercises(); toast("C++ topshiriq qo‘shildi.", "success");
  };
  $("#exList").onclick = e => {
    const d = e.target.closest("[data-ex-del]");
    if (d) { if (confirm("Mashqni o‘chirasizmi?")) { exercises.splice(+d.dataset.exDel, 1); renderExercises(); } return; }
    if (e.target.closest("[data-ex-edit]")) toast("Demo: tahrirlash oynasi haqiqiy versiyada ochiladi.");
  };
  renderExercises();
}

/* =========================================================
   TALABALAR
   ========================================================= */
const STUDENTS = [
  ["Dilnoza Rahimova", "dilnoza.r@example.com", "2026-09-02", "google", 16, "Bugun, 14:20"],
  ["Jasur Toshmatov", "jasur.t@example.com", "2026-09-05", "email", 12, "Bugun, 11:05"],
  ["Madina Yusupova", "madina.y@example.com", "2026-09-11", "google", 14, "Kecha"],
  ["Sardor Aliyev", "sardor.a@example.com", "2026-09-18", "email", 6, "Kecha"],
  ["Nodira Karimova", "nodira.k@example.com", "2026-09-21", "google", 9, "2 kun oldin"],
  ["Bekzod Ergashev", "bekzod.e@example.com", "2026-10-01", "google", 3, "3 kun oldin"],
  ["Shahzoda Nazarova", "shahzoda.n@example.com", "2026-10-04", "email", 11, "Bugun, 09:41"],
  ["Otabek Mirzayev", "otabek.m@example.com", "2026-10-12", "google", 2, "1 hafta oldin"],
  ["Gulnoza Saidova", "gulnoza.s@example.com", "2026-10-19", "email", 7, "4 kun oldin"],
  ["Azizbek Qodirov", "azizbek.q@example.com", "2026-10-27", "google", 15, "Bugun, 16:02"],
  ["Malika Hasanova", "malika.h@example.com", "2026-11-03", "google", 1, "5 kun oldin"],
  ["Ulug‘bek Sobirov", "ulugbek.s@example.com", "2026-11-09", "email", 0, "Kecha"]
];
const TOTAL_LESSONS = DEMO.courses.flatMap(allLessons).length;
const fmtDate = d => { const [y, m, dd] = d.split("-"); return `${dd}.${m}.${y}`; };

function renderStudents() {
  const q = ($("#studentSearch").value || "").toLowerCase().trim();
  const rows = STUDENTS.map((s, i) => ({ s, i })).filter(({ s }) => (s[0] + " " + s[1]).toLowerCase().includes(q));
  $("#studentRows").innerHTML = rows.map(({ s, i }) => {
    const pct = Math.round(s[4] / TOTAL_LESSONS * 100);
    return `<tr>
      <td><div class="who"><span class="avatar">${esc(initials(s[0]))}</span><div><b>${esc(s[0])}</b><small>${esc(s[1])}</small></div></div></td>
      <td>${fmtDate(s[2])}</td>
      <td><span class="badge">${s[3] === "google" ? "Google" : "Email"}</span></td>
      <td>${s[4]} / ${TOTAL_LESSONS}</td>
      <td><div class="mini-bar"><div class="progress"><span style="width:${Math.min(100, pct)}%"></span></div><b style="color:var(--text);font-size:13px">${Math.min(100, pct)}%</b></div></td>
      <td>${s[5]}</td>
      <td><button class="btn btn-ghost btn-sm" data-student="${i}">Batafsil <i data-lucide="chevron-right"></i></button></td>
    </tr>`;
  }).join("") || `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--muted)">Hech kim topilmadi</td></tr>`;
  icons();
}

function openStudent(i) {
  const s = STUDENTS[i];
  const pct = Math.min(100, Math.round(s[4] / TOTAL_LESSONS * 100));
  $("#drawer").innerHTML = `
    <button class="modal-close" data-close-drawer aria-label="Yopish"><i data-lucide="x"></i></button>
    <div style="text-align:center;padding-top:12px">
      <span class="avatar avatar-lg" style="margin:0 auto 12px">${esc(initials(s[0]))}</span>
      <h2 style="font-size:21px">${esc(s[0])}</h2>
      <p style="color:var(--muted);font-size:14px">${esc(s[1])}</p>
    </div>
    <div class="kv">
      <div><span>Ro‘yxatdan o‘tgan</span><b>${fmtDate(s[2])}</b></div>
      <div><span>Kirish usuli</span><b>${s[3] === "google" ? "Google" : "Email va parol"}</b></div>
      <div><span>Yakunlangan darslar</span><b>${s[4]} / ${TOTAL_LESSONS}</b></div>
      <div><span>Test aniqligi</span><b>${60 + (i * 7) % 35}%</b></div>
      <div><span>Profil</span><b>${i % 3 ? "Yopiq" : "Ochiq"}</b></div>
      <div><span>Oxirgi faollik</span><b>${s[5]}</b></div>
    </div>
    <div style="margin:20px 0 8px"><div class="progress-row"><span>Umumiy progress</span><span>${pct}%</span></div><div class="progress"><span style="width:${pct}%"></span></div></div>
    <h3 style="font-size:15px;margin:24px 0 6px">So‘nggi faollik</h3>
    <div class="activity">
      <div class="act-item"><span class="act-icon act-ok"><i data-lucide="circle-check"></i></span><div>«for sikli» darsi yakunlandi<small>${s[5]}</small></div></div>
      <div class="act-item"><span class="act-icon act-err"><i data-lucide="circle-x"></i></span><div>C++: kompilyatsiya xatosi (6-qator)<small>${s[5]}</small></div></div>
      <div class="act-item"><span class="act-icon act-info"><i data-lucide="list-checks"></i></span><div>Test yechildi: 80%<small>Kecha</small></div></div>
    </div>
    <p class="modal-foot" style="text-align:left;margin-top:20px"><i data-lucide="shield-check" style="vertical-align:-2px"></i> Parollar va maxfiy kalitlar hech qachon ko‘rsatilmaydi.</p>`;
  icons();
  $("#drawer").classList.add("open");
  $("#drawerBg").classList.add("open");
}
function closeDrawer() { $("#drawer").classList.remove("open"); $("#drawerBg").classList.remove("open"); }

/* ---------- Ishga tushirish ---------- */
document.addEventListener("DOMContentLoaded", () => {
  renderDashboard();
  renderCourseList();
  renderCourseDetail();
  initCourseModal();
  initLessonEditor();
  initExercises();
  renderStudents();
  saveCourses();

  $("#studentSearch").oninput = renderStudents;
  document.addEventListener("click", e => {
    const st = e.target.closest("[data-student]");
    if (st) openStudent(+st.dataset.student);
    if (e.target.closest("[data-close-drawer]") || e.target.id === "drawerBg") closeDrawer();
    if (e.target.closest("#adminMenu")) $("#adminSidebar").classList.toggle("open");
    else if ($("#adminSidebar").classList.contains("open") && !e.target.closest("#adminSidebar")) $("#adminSidebar").classList.remove("open");
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { closeDrawer(); $("#courseModal").classList.remove("open"); } });
  showView(location.hash.slice(1) || "dashboard");
});
