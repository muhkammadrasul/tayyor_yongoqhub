/* Kurs sahifasi */
function renderCourse() {
  const id = new URLSearchParams(location.search).get("id");
  const c = findCourse(id);
  const lessons = allLessons(c);
  document.title = `${c.title} — Yong‘oq Hub`;
  $("#bcTitle").textContent = c.title;
  $("#cTitle").textContent = c.title;
  $("#cDesc").textContent = c.desc;
  $("#cLevel").textContent = findCategory(c.cat).title + " · " + c.level;
  $("#cModules").textContent = c.modules.length;
  $("#cLessons").textContent = lessons.length;
  $("#cCover").className = "course-cover has-img " + c.cover;
  $("#cCover").innerHTML = `<span class="cover-icon"><i data-lucide="${c.icon}"></i></span>${coverImg(c, 720)}<span class="badge">${esc(findCategory(c.cat).title)}</span>`;

  const p = courseProgress(c);
  const next = lessons.find(l => !isDone(l.id)) || lessons[0];
  $("#startBtn").href = `dars.html?id=${next.id}`;
  $("#startBtn").innerHTML = (getUser() && p.done ? "Davom ettirish" : "Darsni boshlash") + ' <i data-lucide="arrow-right"></i>';
  $("#progressBox").innerHTML = getUser()
    ? `<div style="margin-bottom:16px"><div class="progress-row"><span>Sizning progressingiz</span><span>${p.done}/${p.total}</span></div><div class="progress"><span style="width:${p.pct}%"></span></div></div>`
    : "";

  let n = 0;
  $("#modules").innerHTML = c.modules.map((m, i) => {
    const doneCount = m.lessons.filter(l => isDone(l.id)).length;
    return `
    <div class="module ${i === 0 ? "open" : ""}">
      <button class="module-head" data-toggle-module>
        <span class="m-num">${String(i + 1).padStart(2, "0")}</span>
        <div><h3>${esc(m.title)}</h3><small>${m.lessons.length} ta dars${getUser() ? ` · ${doneCount} tasi ko‘rilgan` : ""}</small></div>
        <i data-lucide="chevron-down"></i>
      </button>
      <div class="module-lessons">
        ${m.lessons.map(l => {
          n++;
          const done = isDone(l.id);
          return `<a class="lesson-row ${done ? "done" : ""}" href="dars.html?id=${l.id}">
            <span class="l-icon">${done ? '<i data-lucide="check"></i>' : n}</span>
            <span>${esc(l.title)}</span>
            <span class="l-meta">${done ? '<span class="badge badge-success">Dars ko‘rildi</span>' : ""}<i data-lucide="${l.type === "mp4" ? "film" : "youtube"}"></i>${l.dur}</span>
          </a>`;
        }).join("")}
      </div>
    </div>`;
  }).join("");
  icons();
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-toggle-module]");
  if (b) b.parentElement.classList.toggle("open");
});
document.addEventListener("DOMContentLoaded", renderCourse);
document.addEventListener("auth-change", renderCourse);
