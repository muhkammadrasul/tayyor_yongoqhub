/* Dars sahifasi: nazariya, test, bo‘sh joy, C++ muharriri, yakunlash */

const LESSON_ID = new URLSearchParams(location.search).get("id") || "cpp-2";
const CTX = findLesson(LESSON_ID);

const THEORY = `C++ dasturi bir nechta qismdan iborat. Eng oddiy dastur ham ma’lum bir **tuzilma**ga ega bo‘ladi.

### Dastur tuzilishi

\`\`\`
#include <iostream>
using namespace std;

int main() {
    cout << "Salom, Dunyo!";
    return 0;
}
\`\`\`

- \`#include <iostream>\` — kiritish va chiqarish kutubxonasini ulaydi.
- \`int main()\` — dastur shu funksiyadan boshlanadi.
- \`cout\` — ekranga ma’lumot chiqaradi.
- \`return 0;\` — dastur muvaffaqiyatli tugaganini bildiradi.

Har bir buyruq oxirida **nuqtali vergul** \`;\` qo‘yilishi shart. Uni unutish — boshlovchilarning eng ko‘p uchraydigan xatosi.`;

const QUIZ = [
  { q: "C++ da ekranga ma’lumot chiqarish uchun qaysi buyruq ishlatiladi?", o: ["cin", "cout", "print", "echo"], a: 1 },
  { q: "Dastur qaysi funksiyadan boshlab bajariladi?", o: ["start()", "begin()", "main()", "run()"], a: 2 },
  { q: "Har bir buyruq oxiriga qaysi belgi qo‘yiladi?", o: [":", ".", ",", ";"], a: 3 },
  { q: "#include <iostream> nima uchun kerak?", o: ["Kiritish-chiqarish kutubxonasini ulash uchun", "Dasturni tugatish uchun", "O‘zgaruvchi e’lon qilish uchun", "Izoh yozish uchun"], a: 0 },
  { q: "return 0; nimani bildiradi?", o: ["Xatolik yuz berganini", "Dastur muvaffaqiyatli tugaganini", "Ekranga 0 chiqarishni", "Siklni boshlashni"], a: 1 }
];

const BLANKS = {
  text: "C++ da ekranga matn chiqarish uchun [[cout]] buyrug‘i ishlatiladi. Dastur [[main]] funksiyasidan boshlanadi. Har bir buyruq oxirida [[;]] belgisi qo‘yiladi.",
};

const STARTER = `#include <iostream>
using namespace std;

int main() {
    // Kodingizni shu yerga yozing
    return 0;
}`;
const EXPECTED = "Salom, Dunyo!";

/* ---------- Sidebar ---------- */
function renderSidebar() {
  const c = CTX.course;
  const p = courseProgress(c);
  $("#lessonSidebar").innerHTML = `
    <div class="sb-course">
      <a href="kurs.html?id=${c.id}"><i data-lucide="arrow-left"></i> Kurs sahifasi</a>
      <h3>${esc(c.title)}</h3>
      <div class="progress-row"><span>Progress</span><span>${p.done}/${p.total}</span></div>
      <div class="progress"><span style="width:${p.pct}%"></span></div>
    </div>
    ${c.modules.map((m, i) => `
      <div class="sb-module">
        <div class="sb-module-title">${i + 1}. ${esc(m.title)}</div>
        ${m.lessons.map(l => `
          <a class="sb-lesson ${l.id === CTX.lesson.id ? "active" : ""} ${isDone(l.id) ? "done" : ""}" href="dars.html?id=${l.id}">
            <span class="l-icon"><i data-lucide="check"></i></span>${esc(l.title)}
          </a>`).join("")}
      </div>`).join("")}`;
  icons();
}

/* ---------- Sarlavha qismi ---------- */
function renderHead() {
  const { course, module, lesson } = CTX;
  document.title = `${lesson.title} — Yong‘oq Hub`;
  $("#breadcrumb").innerHTML = `<a href="kurs.html?id=${course.id}">${esc(course.title)}</a><i data-lucide="chevron-right"></i><span>${esc(module.title)}</span>`;
  $("#lessonTitle").textContent = lesson.title;
  $("#videoType").textContent = lesson.type === "mp4" ? "MP4" : "YouTube";
  $("#videoDur").textContent = lesson.dur;
  $("#theory").innerHTML = renderMarkdown(THEORY);

  const ls = allLessons(course);
  const idx = ls.findIndex(l => l.id === lesson.id);
  const prev = ls[idx - 1], next = ls[idx + 1];
  $("#prevBtn").href = prev ? `dars.html?id=${prev.id}` : `kurs.html?id=${course.id}`;
  $("#nextBtn").href = next ? `dars.html?id=${next.id}` : `kurs.html?id=${course.id}`;
  if (!next) $("#nextBtn span").textContent = "Kursga qaytish";
}

/* ---------- Video ---------- */
function watchVideo() {
  if (!getUser()) {
    toast("Video ijro etilmoqda (namuna). Progressni saqlash uchun tizimga kiring.");
    return;
  }
  if (!lessonState(LESSON_ID).video) {
    setLessonState(LESSON_ID, { video: true });
    toast("Video ko‘rildi deb belgilandi.", "success");
    refreshCompletion();
  } else toast("Video ijro etilmoqda (namuna).");
}

/* ---------- Test ---------- */
const answers = {};
let quizChecked = false;

function renderQuiz() {
  $("#quizCount").textContent = `${QUIZ.length} ta savol`;
  $("#quiz").innerHTML = QUIZ.map((item, qi) => `
    <div class="quiz-q">
      <h4><span class="qn">${qi + 1}.</span>${esc(item.q)}</h4>
      <div class="options" data-q="${qi}">
        ${item.o.map((opt, oi) => `
          <button class="option" data-opt="${oi}">
            <span class="letter">${"ABCD"[oi]}</span><span>${esc(opt)}</span>
          </button>`).join("")}
      </div>
    </div>`).join("");
}

document.addEventListener("click", e => {
  const opt = e.target.closest(".option");
  if (!opt || quizChecked) return;
  const group = opt.closest(".options");
  const qi = +group.dataset.q;
  answers[qi] = +opt.dataset.opt;
  $$(".option", group).forEach(o => o.classList.toggle("selected", o === opt));
});

function checkQuiz() {
  if (quizChecked) return resetQuiz();
  requireAuth(() => {
    if (Object.keys(answers).length < QUIZ.length) {
      toast("Iltimos, avval barcha savollarga javob bering.", "error");
      return;
    }
    quizChecked = true;
    let correct = 0;
    QUIZ.forEach((item, qi) => {
      const group = $(`.options[data-q="${qi}"]`);
      group.classList.add("locked");
      $$(".option", group).forEach(o => {
        const oi = +o.dataset.opt;
        o.classList.remove("selected");
        if (oi === item.a) {
          o.classList.add("correct");
          o.insertAdjacentHTML("beforeend", '<i data-lucide="circle-check" class="opt-mark"></i>');
        } else if (oi === answers[qi]) {
          o.classList.add("wrong");
          o.insertAdjacentHTML("beforeend", '<i data-lucide="circle-x" class="opt-mark"></i>');
        }
      });
      if (answers[qi] === item.a) correct++;
    });
    const pct = Math.round(correct / QUIZ.length * 100);
    const r = $("#quizResult");
    r.className = "result-text " + (pct >= 60 ? "ok" : "bad");
    r.innerHTML = `<i data-lucide="${pct >= 60 ? "party-popper" : "circle-alert"}"></i> ${QUIZ.length} tadan ${correct} tasi to‘g‘ri (${pct}%)`;
    $("#quizCheck").innerHTML = '<i data-lucide="rotate-ccw"></i> Qayta yechish';
    $("#quizCheck").className = "btn btn-secondary";
    setLessonState(LESSON_ID, { quiz: true, quizScore: pct });
    icons();
    refreshCompletion();
  });
}

function resetQuiz() {
  quizChecked = false;
  Object.keys(answers).forEach(k => delete answers[k]);
  renderQuiz();
  $("#quizResult").className = "result-text";
  $("#quizResult").textContent = "Javoblar «Tekshirish» bosilgandan keyin ko‘rsatiladi.";
  $("#quizCheck").className = "btn btn-primary";
  $("#quizCheck").innerHTML = '<i data-lucide="check-check"></i> Tekshirish';
  icons();
}

/* ---------- Bo‘sh joy ---------- */
function renderBlanks() {
  let i = 0;
  const parts = esc(BLANKS.text).replace(/\[\[(.+?)\]\]/g, (_, ans) =>
    `<input class="blank-input" data-answer="${ans}" aria-label="${++i}-bo‘sh joy" autocomplete="off" spellcheck="false">`);
  $("#blankText").innerHTML = parts;
}
const norm = s => s.trim().toLowerCase();

function checkBlanks() {
  requireAuth(() => {
    const inputs = $$(".blank-input");
    let ok = 0;
    inputs.forEach(inp => {
      const good = norm(inp.value) === norm(inp.dataset.answer);
      inp.classList.toggle("correct", good);
      inp.classList.toggle("wrong", !good);
      if (good) ok++;
    });
    const r = $("#blankResult");
    if (ok === inputs.length) {
      r.className = "result-text ok";
      r.innerHTML = '<i data-lucide="circle-check"></i> Barcha javoblar to‘g‘ri!';
      setLessonState(LESSON_ID, { blank: true });
      refreshCompletion();
    } else {
      r.className = "result-text bad";
      r.innerHTML = `<i data-lucide="circle-alert"></i> ${inputs.length} tadan ${ok} tasi to‘g‘ri. Qizil maydonlarni qayta ko‘rib chiqing.`;
    }
    icons();
  });
}
document.addEventListener("input", e => {
  if (e.target.classList?.contains("blank-input")) e.target.classList.remove("correct", "wrong");
});

/* ---------- C++ muharriri ---------- */
const TOKEN_RE = /(\/\/.*$)|("(?:[^"\\\n]|\\.)*"?)|('(?:[^'\\\n]|\\.)*'?)|(#\s*\w+(?:\s*<[^>\n]*>)?)|\b(\d+(?:\.\d+)?)\b|\b(int|float|double|char|bool|void|string|long|short|auto|unsigned)\b|\b(return|if|else|for|while|do|using|namespace|const|true|false|class|struct|break|continue|switch|case|new|delete|std|cout|cin|endl)\b/gm;

function highlight(code) {
  let out = "", last = 0, m;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code))) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? "com" : (m[2] || m[3]) ? "str" : m[4] ? "pre" : m[5] ? "num" : m[6] ? "type" : "kw";
    out += `<span class="tok-${cls}">${esc(m[0])}</span>`;
    last = m.index + m[0].length;
    if (m[0].length === 0) TOKEN_RE.lastIndex++;
  }
  return out + esc(code.slice(last)) + "\n";
}

function syncEditor() {
  const ta = $("#code");
  $("#codeHl").innerHTML = highlight(ta.value);
  const lines = ta.value.split("\n").length;
  $("#gutter").innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join("<br>");
  ta.style.height = "auto";
  ta.style.height = Math.max(260, ta.scrollHeight) + "px";
}

function setupEditor() {
  const ta = $("#code");
  ta.value = store.get("yh-code-" + LESSON_ID, STARTER);
  syncEditor();
  ta.addEventListener("input", () => { syncEditor(); store.set("yh-code-" + LESSON_ID, ta.value); });
  ta.addEventListener("scroll", () => { $("#codeHl").scrollLeft = ta.scrollLeft; });
  ta.addEventListener("keydown", e => {
    if (e.key === "Tab") {
      e.preventDefault();
      document.execCommand("insertText", false, "    ");
    } else if (e.key === "Enter") {
      const before = ta.value.slice(0, ta.selectionStart);
      const lineStart = before.lastIndexOf("\n") + 1;
      let indent = before.slice(lineStart).match(/^\s*/)[0];
      if (/\{\s*$/.test(before)) indent += "    ";
      e.preventDefault();
      document.execCommand("insertText", false, "\n" + indent);
    }
  });
  $("#resetBtn").onclick = () => {
    ta.value = STARTER; syncEditor(); store.set("yh-code-" + LESSON_ID, STARTER);
    hideConsole();
    toast("Kod asl holatiga qaytarildi.");
  };
  $("#runBtn").onclick = () => requireAuth(runCode);
}

/** Demo: haqiqiy platformada kod serverdagi Piston API orqali kompilyatsiya qilinadi.
 *  Bu yerda esa dizaynni ko‘rsatish uchun oddiy tekshiruvlar bajariladi. */
function analyze(code) {
  const lines = code.split("\n");
  const clean = l => l.replace(/\/\/.*$/, "").trim();

  if (!/\bint\s+main\s*\(/.test(code)) {
    return { error: { line: 1, uz: "Dasturda <b>main()</b> funksiyasi topilmadi. Har bir C++ dasturi <b>int main()</b> dan boshlanishi kerak.",
      raw: "/usr/bin/ld: undefined reference to `main'", kind: "main" } };
  }
  for (let i = 0; i < lines.length; i++) {
    const l = clean(lines[i]);
    if ((l.match(/"/g) || []).length % 2 === 1) {
      return { error: { line: i + 1, uz: `${i + 1}-qatorda xatolik: qo‘shtirnoq <b>"</b> yopilmagan.`,
        raw: `<stdin>:${i + 1}:13: error: missing terminating " character`, kind: "quote" } };
    }
  }
  if (/\bcout\b/.test(code) && !/using\s+namespace\s+std\s*;/.test(code) && !/std::cout/.test(code)) {
    const li = lines.findIndex(l => /\bcout\b/.test(l));
    return { error: { line: li + 1, uz: `${li + 1}-qatorda xatolik: <b>cout</b> e’lon qilinmagan. <b>using namespace std;</b> qatorini qo‘shing yoki <b>std::cout</b> deb yozing.`,
      raw: `<stdin>:${li + 1}:5: error: 'cout' was not declared in this scope`, kind: "scope" } };
  }
  for (let i = 0; i < lines.length; i++) {
    const l = clean(lines[i]);
    if (!l || l.startsWith("#") || /[;{}]$/.test(l) || /^(int|void)\s+main/.test(l) || /^(if|else|for|while)\b/.test(l)) continue;
    if (/^(cout|cin|return|using|int|double|float|char|string|bool)\b/.test(l) || /=/.test(l)) {
      const nextLine = lines.slice(i + 1).findIndex(x => clean(x)) + i + 2;
      return { error: { line: i + 1, uz: `${i + 1}-qatorda xatolik: <b>';'</b> belgisi qolib ketgan yoki o‘zgaruvchi e’lon qilinmagan.`,
        raw: `<stdin>:${nextLine}:5: error: expected ';' before '${(clean(lines[nextLine - 1] || "}").match(/^[A-Za-z_]\w*|^\S/) || ["}"])[0]}' token`, kind: "semicolon" } };
    }
  }
  // Natijani yig‘ish
  let out = "";
  const stmts = code.replace(/\/\/.*$/gm, "").match(/cout\s*((?:<<\s*(?:"(?:[^"\\]|\\.)*"|[^;<]+)\s*)+);/g) || [];
  stmts.forEach(s => {
    const parts = s.replace(/^cout\s*/, "").replace(/;$/, "").split(/<<(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(p => p.trim()).filter(Boolean);
    parts.forEach(p => {
      if (/^".*"$/.test(p)) out += p.slice(1, -1).replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\"/g, '"');
      else if (p === "endl") out += "\n";
      else if (/^-?\d+(\.\d+)?$/.test(p)) out += p;
      else out += `[${p}]`;
    });
  });
  return { output: out };
}

function hideConsole() { $("#console").classList.add("hidden"); $("#aiBox").classList.add("hidden"); $("#aiBtn").classList.add("hidden"); }
let lastError = null;

function runCode() {
  const code = $("#code").value;
  const con = $("#console");
  hideConsole();
  con.className = "console";
  $("#consoleHead").innerHTML = '<i data-lucide="loader"></i> Kompilyatsiya qilinmoqda...';
  $("#consoleBody").textContent = "Kod serverga yuborildi, iltimos kuting...";
  $("#runBtn").disabled = true;
  icons();

  setTimeout(() => {
    $("#runBtn").disabled = false;
    const res = analyze(code);
    if (res.error) {
      lastError = res.error;
      con.className = "console err";
      $("#consoleHead").innerHTML = '<i data-lucide="circle-x"></i> Kompilyatsiya xatosi';
      $("#consoleBody").innerHTML = `${res.error.uz}<span class="raw">${esc(res.error.raw)}</span>`;
      $("#aiBtn").classList.remove("hidden");
    } else {
      const got = res.output.trim();
      if (got === EXPECTED) {
        con.className = "console ok";
        $("#consoleHead").innerHTML = '<i data-lucide="circle-check"></i> Muvaffaqiyatli · natija to‘g‘ri';
        $("#consoleBody").textContent = res.output;
        setLessonState(LESSON_ID, { cpp: true });
        toast("Topshiriq bajarildi!", "success");
        refreshCompletion();
      } else {
        lastError = { kind: "output", got };
        con.className = "console err";
        $("#consoleHead").innerHTML = '<i data-lucide="circle-alert"></i> Dastur ishladi, lekin natija mos kelmadi';
        $("#consoleBody").innerHTML = `Sizning natijangiz: <b>${esc(got) || "(bo‘sh)"}</b><br>Kutilgan natija: <b>${esc(EXPECTED)}</b>`;
        $("#aiBtn").classList.remove("hidden");
      }
    }
    icons();
  }, 900);
}

const AI_TEXT = {
  semicolon: e => `<p>Kompilyator ${e.line}-qatordagi buyruq qayerda tugashini aniqlay olmadi. C++ da har bir buyruq <b>nuqtali vergul</b> bilan tugashi kerak.</p>
    <ol><li>${e.line}-qatorni toping.</li><li>Qator oxiriga <code>;</code> belgisini qo‘ying.</li><li>Kodni qayta ishga tushiring.</li></ol>`,
  quote: e => `<p>${e.line}-qatordagi matn qo‘shtirnoq bilan boshlangan, lekin yopilmagan. Kompilyator matn qayerda tugashini bilmayapti.</p>
    <ol><li>Matn oxiriga <code>"</code> belgisini qo‘shing.</li><li>Masalan: <code>cout &lt;&lt; "Salom";</code></li></ol>`,
  scope: e => `<p><code>cout</code> — <code>std</code> nomlar fazosiga tegishli. Kompilyator uni topa olmadi.</p>
    <ol><li>Fayl boshiga <code>using namespace std;</code> qatorini qo‘shing,</li><li>yoki <code>std::cout</code> deb yozing.</li></ol>`,
  main: () => `<p>Har bir C++ dasturi <code>int main()</code> funksiyasidan boshlanadi. Uni o‘chirib yuborgan bo‘lishingiz mumkin.</p>
    <ol><li>«Asl holatga qaytarish» tugmasi bilan shablonni tiklang.</li><li>Kodingizni <code>main</code> ichiga yozing.</li></ol>`,
  output: e => `<p>Dastur xatosiz ishladi, lekin ekranga chiqqan matn topshiriqdagidan farq qilmoqda. Har bir belgi — katta harf, vergul, undov belgisi — muhim.</p>
    <ol><li>Natijangiz: <code>${esc(e.got) || "(bo‘sh)"}</code></li><li>Kerakli natija: <code>${esc(EXPECTED)}</code></li><li><code>cout &lt;&lt; "${esc(EXPECTED)}";</code> qatorini <code>return 0;</code> dan oldin yozing.</li></ol>`
};

function explainWithAI() {
  if (!lastError) return;
  const box = $("#aiBox");
  box.classList.remove("hidden");
  box.innerHTML = `<div class="ai-box-head"><i data-lucide="bot"></i> AI yordamchi</div><span class="typing"><i></i><i></i><i></i></span>`;
  icons();
  setTimeout(() => {
    box.innerHTML = `<div class="ai-box-head"><i data-lucide="bot"></i> AI yordamchi tushuntirishi</div>
      ${AI_TEXT[lastError.kind](lastError)}
      <p class="ai-note">AI faqat tushuntiradi. Kodingiz to‘g‘riligini faqat kompilyator natijasi tasdiqlaydi.</p>`;
    icons();
  }, 1100);
}

/* ---------- Yakunlash ---------- */
function refreshCompletion() {
  const s = lessonState(LESSON_ID);
  const items = [
    ["video", "Video ko‘rildi", "circle-play"],
    ["quiz", "Test yechildi", "list-checks"],
    ["blank", "Bo‘sh joylar", "text-cursor-input"],
    ["cpp", "C++ topshiriq", "code"]
  ];
  const doneN = items.filter(([k]) => s[k]).length;
  $("#checkList").innerHTML = items.map(([k, label]) =>
    `<div class="check-item ${s[k] ? "ok" : ""}"><span class="ci"><i data-lucide="check"></i></span>${label}</div>`).join("");
  $("#compBar").style.width = (doneN / items.length * 100) + "%";
  const comp = $("#completion");
  const wasDone = comp.classList.contains("done");
  comp.classList.toggle("done", !!s.done);
  const st = $("#lessonStatus");
  if (s.done) {
    $("#compTitle").textContent = "Dars ko‘rildi!";
    $("#compSub").textContent = "Ajoyib! Barcha qadamlar bajarildi. Keyingi darsga o‘tishingiz mumkin.";
    $("#compIcon").innerHTML = '<i data-lucide="circle-check"></i>';
    $("#compIcon").style.cssText = "background:var(--success);color:#fff";
    st.className = "badge badge-success";
    st.innerHTML = '<i data-lucide="circle-check"></i> Dars ko‘rildi';
    if (!wasDone && doneN === 4 && document.readyState === "complete") toast("Tabriklaymiz! Dars yakunlandi.", "success");
  } else {
    st.className = "badge";
    st.innerHTML = getUser() ? `<i data-lucide="clock"></i> ${doneN}/4 bajarildi` : '<i data-lucide="eye"></i> Mehmon rejimi';
  }
  renderSidebar();
  icons();
}

/* ---------- Ishga tushirish ---------- */
document.addEventListener("DOMContentLoaded", () => {
  renderHead();
  renderQuiz();
  renderBlanks();
  setupEditor();
  refreshCompletion();

  $("#quizCheck").onclick = checkQuiz;
  $("#blankCheck").onclick = checkBlanks;
  $("#aiBtn").onclick = explainWithAI;
  $("#videoFrame").onclick = watchVideo;
  $("#videoFrame").onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); watchVideo(); } };
  $("#sidebarToggle").onclick = () => $("#lessonSidebar").classList.toggle("open");
  document.addEventListener("click", e => {
    if (e.target.closest("[data-demo-download]")) { e.preventDefault(); toast("Demo: fayl yuklab olish haqiqiy platformada ishlaydi."); }
    const sb = $("#lessonSidebar");
    if (sb.classList.contains("open") && !e.target.closest("#lessonSidebar") && !e.target.closest("#sidebarToggle")) sb.classList.remove("open");
  });
});
document.addEventListener("auth-change", refreshCompletion);
