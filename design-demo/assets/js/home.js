/* Bosh sahifa: yo‘nalishlar va mashhur kurslar */
let activeCat = new URLSearchParams(location.search).get("cat") || "";
if (activeCat && !DEMO.categories.some(c => c.id === activeCat)) activeCat = "";

function renderCats() {
  $("#cats").innerHTML = DEMO.categories.map(c => `
    <button class="cat ${c.id === activeCat ? "active" : ""}" data-cat="${c.id}" aria-pressed="${c.id === activeCat}">
      <span class="cat-ic"><i data-lucide="${c.icon}"></i></span><span class="nm">${esc(c.title)}</span>
    </button>`).join("");
}

function cardHTML(c) {
  const lessons = allLessons(c).length;
  const p = courseProgress(c);
  const user = getUser();
  const fav = isFav(c.id);
  return `
  <article class="ccard">
    <div class="ccard-img">
      <i data-lucide="${c.icon}" class="fb"></i>
      ${coverImg(c)}
      <span class="ccard-chip">${esc(findCategory(c.cat).title)}</span>
      <button class="fav ${fav ? "on" : ""}" data-fav="${c.id}" aria-pressed="${fav}" aria-label="${fav ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo‘shish"}"><i data-lucide="heart"></i></button>
    </div>
    <div class="ccard-body">
      <h3><a class="ccard-link" href="kurs.html?id=${c.id}">${esc(c.title)}</a></h3>
      ${user && p.done ? `<div class="progress"><span style="width:${p.pct}%"></span></div>` : ""}
      <div class="ccard-meta">
        <span><i data-lucide="layers"></i>${c.modules.length} modul</span>
        <span><i data-lucide="circle-play"></i>${lessons} dars</span>
        <span class="go"><i data-lucide="arrow-right"></i></span>
      </div>
    </div>
  </article>`;
}

function renderCourses() {
  const list = DEMO.courses.filter(c => !activeCat || c.cat === activeCat);
  $("#courseGrid").innerHTML = list.map(cardHTML).join("");
  $("#courseEmpty").classList.toggle("hidden", list.length > 0);
  $("#filterTag").innerHTML = activeCat
    ? `<span class="filter-tag">Yo‘nalish: ${esc(findCategory(activeCat).title)}<button data-clear-cat aria-label="Filtrni olib tashlash"><i data-lucide="x"></i></button></span>`
    : "";
  icons();
}

function setCat(id, scroll) {
  activeCat = id;
  const url = new URL(location.href);
  if (id) url.searchParams.set("cat", id); else url.searchParams.delete("cat");
  history.replaceState(null, "", url.pathname + url.search + location.hash);
  renderCats(); renderCourses(); icons();
  if (scroll) $("#kurslar").scrollIntoView({ behavior: "smooth" });
}

document.addEventListener("click", e => {
  const cat = e.target.closest("[data-cat]");
  if (cat) return setCat(cat.dataset.cat === activeCat ? "" : cat.dataset.cat, true);
  if (e.target.closest("[data-clear-cat]") || e.target.closest("#allCourses")) return setCat("", false);

  const fav = e.target.closest("[data-fav]");
  if (fav) {
    const id = fav.dataset.fav;
    requireAuth(() => {
      const on = toggleFav(id);
      toast(on ? "Kurs sevimlilarga qo‘shildi." : "Kurs sevimlilardan olib tashlandi.", on ? "success" : "info");
      renderCourses();
    }, "Kursni sevimlilarga qo‘shish uchun tizimga kiring");
  }
});

document.addEventListener("DOMContentLoaded", () => {
  renderCats();
  renderCourses();
  icons();
  if (activeCat && location.hash === "") $("#kurslar").scrollIntoView();
});
document.addEventListener("auth-change", renderCourses);
