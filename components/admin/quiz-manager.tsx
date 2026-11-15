"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { CircleAlert, CircleCheck, FileText, ListChecks, LoaderCircle, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { createQuiz, createQuizBulk, deleteExercise, reorder, updateQuiz } from "@/app/admin-panel/actions";
import { Flash, useFlash } from "@/components/admin/flash";
import { SortableList } from "@/components/admin/sortable";
import { Card, Field, adminInput, adminTextarea } from "@/components/admin/ui";
import { PASS_PERCENT } from "@/lib/exercises/fill-blank";
import { OPTION_LETTERS, parseQuizBulk, validateQuestion } from "@/lib/exercises/quiz";
import { btn } from "@/lib/ui";

export type QuizAdminItem = { id: string; question: string; options: string[]; correct: number };

const BULK_EXAMPLE = `1. Present Perfect qaysi zamon?
A) Hozirgi tugallangan zamon
*B) O'tgan oddiy zamon
C) Kelasi oddiy zamon
D) Hozirgi davomiy zamon

2. "I ___ finished" gapiga qaysi so'z mos keladi?
A) has
B) had
C) have
D) having
Javob: C`;

type Mode = null | "new" | "bulk" | string; // string = tahrirlanayotgan savol id si

/** Darsning test (ABCD) savollarini yaratish, tahrirlash, tartiblash va o'chirish */
export function QuizManager({ lessonId, items }: { lessonId: string; items: QuizAdminItem[] }) {
  const router = useRouter();
  const { flash, show, clear } = useFlash();
  const [pending, start] = useTransition();

  const [mode, setMode] = useState<Mode>(null);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<string[]>(["", "", "", ""]);
  const [correct, setCorrect] = useState(-1);
  const [bulk, setBulk] = useState("");

  const formError = useMemo(() => (question || options.some(Boolean) || correct >= 0 ? validateQuestion({ question, options, correct }) : null), [question, options, correct]);
  const bulkParsed = useMemo(() => (bulk.trim() ? parseQuizBulk(bulk) : null), [bulk]);

  function openSingle(item: QuizAdminItem | "new") {
    clear();
    if (item === "new") {
      setMode("new");
      setQuestion("");
      setOptions(["", "", "", ""]);
      setCorrect(-1);
    } else {
      setMode(item.id);
      setQuestion(item.question);
      setOptions([...item.options, "", "", "", ""].slice(0, 4));
      setCorrect(item.correct);
    }
  }

  function saveSingle() {
    clear();
    start(async () => {
      const payload = { question, options, correct };
      const r = mode === "new" ? await createQuiz({ lessonId, ...payload }) : await updateQuiz({ id: mode, ...payload });
      if (!r.ok) return show(false, r.error);
      show(true, mode === "new" ? "Savol qo‘shildi." : "Savol saqlandi.");
      setMode(null);
      router.refresh();
    });
  }

  function saveBulk() {
    clear();
    start(async () => {
      const r = await createQuizBulk({ lessonId, text: bulk });
      if (!r.ok) return show(false, r.error);
      show(true, `${r.count ?? 0} ta savol qo‘shildi.`);
      setBulk("");
      setMode(null);
      router.refresh();
    });
  }

  function remove(item: QuizAdminItem) {
    if (!window.confirm(`Savolni o‘chirasizmi?\n\n«${item.question.slice(0, 80)}»\n\nTalabalarning shu savol bo‘yicha urinishlari ham o‘chadi.`)) return;
    clear();
    start(async () => {
      const r = await deleteExercise(item.id);
      if (!r.ok) return show(false, r.error);
      show(true, "Savol o‘chirildi.");
      if (mode === item.id) setMode(null);
      router.refresh();
    });
  }

  async function onReorder(ids: string[]) {
    clear();
    const r = await reorder({ table: "exercises", ids });
    if (!r.ok) {
      show(false, r.error);
      return false;
    }
    router.refresh();
    return true;
  }

  const canSaveSingle = !pending && validateQuestion({ question, options, correct }) === null;
  const editing = mode !== null && mode !== "bulk" && mode !== "new";

  return (
    <Card className="mt-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2.5 text-[17px] font-bold"><ListChecks className="size-[18px] text-primary-ink" /> Mashqlar: test (ABCD)</h2>
          <p className="mt-1 text-sm text-muted">
            {items.length > 0 ? `${items.length} ta savol. ` : ""}
            Talaba «Tekshirish» ni bosgach natija ko‘rinadi: to‘g‘ri variant yashil, xato tanlov qizil. Kamida {PASS_PERCENT}% to‘g‘ri bo‘lsa, test o‘tilgan hisoblanadi.
          </p>
        </div>
        {mode === null && (
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={() => { clear(); setMode("bulk"); }} className={btn("secondary", "md")}>
              <FileText className="size-4" /> Matndan qo‘shish
            </button>
            <button type="button" onClick={() => openSingle("new")} className={btn("primary", "md")}>
              <Plus className="size-4" /> Yangi savol
            </button>
          </div>
        )}
      </div>

      <Flash flash={flash} onClose={clear} />

      {items.length > 0 && (
        <SortableList
          // Tartib, savol yoki variantlar o'zgarganda ro'yxat qayta yaratiladi
          key={items.map((i) => `${i.id}:${i.question}:${i.options.join("¦")}:${i.correct}`).join("|")}
          items={items}
          onReorder={onReorder}
          renderItem={(item, handle) => (
            <div className={`flex items-center gap-3 rounded-xl border bg-bg px-3 py-2.5 ${mode === item.id ? "border-primary" : "border-line"}`}>
              {handle}
              <div className="min-w-0 flex-1">
                <b className="block truncate text-[15px]">{items.findIndex((i) => i.id === item.id) + 1}. {item.question}</b>
                <small className="text-[13px] text-muted">
                  To‘g‘ri javob: {item.correct >= 0 ? `${OPTION_LETTERS[item.correct]}) ${item.options[item.correct] ?? ""}` : "belgilanmagan"}
                </small>
              </div>
              <button type="button" onClick={() => openSingle(item)} disabled={pending} aria-label="Savolni tahrirlash" className="grid size-9 place-items-center rounded-lg text-fg-2 hover:bg-surface-2 hover:text-fg">
                <Pencil className="size-4" />
              </button>
              <button type="button" onClick={() => remove(item)} disabled={pending} aria-label="Savolni o‘chirish" className="grid size-9 place-items-center rounded-lg text-danger hover:bg-danger-soft">
                <Trash2 className="size-4" />
              </button>
            </div>
          )}
        />
      )}

      {items.length === 0 && mode === null && (
        <p className="rounded-xl border border-dashed border-line-strong px-4 py-8 text-center text-sm text-muted">
          Bu darsda hali test savoli yo‘q. «Yangi savol» yoki «Matndan qo‘shish» bilan boshlang.
        </p>
      )}

      {(mode === "new" || editing) && (
        <div className="mt-4 grid gap-4 rounded-2xl border border-primary bg-surface-2 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <b className="text-[16px]">{mode === "new" ? "Yangi savol" : "Savolni tahrirlash"}</b>
            <button type="button" onClick={() => setMode(null)} aria-label="Yopish" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-fg">
              <X className="size-[18px]" />
            </button>
          </div>

          <Field label="Savol matni">
            <textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={3} maxLength={1000} className={adminTextarea} />
          </Field>

          <fieldset className="grid gap-2.5">
            <legend className="mb-1 text-[13px] font-bold text-fg-2">Variantlar (to‘g‘ri variantni belgilang)</legend>
            {options.map((opt, i) => (
              <div key={i} className="flex items-center gap-3">
                <input
                  type="radio"
                  name="correct-option"
                  checked={correct === i}
                  onChange={() => setCorrect(i)}
                  aria-label={`${OPTION_LETTERS[i]} to‘g‘ri javob`}
                  className="size-5 shrink-0 accent-[var(--primary)]"
                />
                <span className={`grid size-8 shrink-0 place-items-center rounded-lg text-[13px] font-extrabold ${correct === i ? "bg-success text-white" : "bg-surface-3 text-fg-2"}`}>{OPTION_LETTERS[i]}</span>
                <input
                  value={opt}
                  onChange={(e) => setOptions((prev) => prev.map((o, k) => (k === i ? e.target.value : o)))}
                  maxLength={300}
                  placeholder={`${OPTION_LETTERS[i]} variant`}
                  aria-label={`${OPTION_LETTERS[i]} variant matni`}
                  className={adminInput}
                />
              </div>
            ))}
          </fieldset>

          {formError && (
            <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">
              <CircleAlert className="mt-0.5 size-4 shrink-0" /> {formError}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2.5">
            <button type="button" onClick={() => setMode(null)} className={btn("secondary", "md")}>Bekor qilish</button>
            <button type="button" onClick={saveSingle} disabled={!canSaveSingle} className={btn("primary", "md")}>
              {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />} Savolni saqlash
            </button>
          </div>
        </div>
      )}

      {mode === "bulk" && (
        <div className="mt-4 grid gap-4 rounded-2xl border border-primary bg-surface-2 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <b className="text-[16px]">Ko‘p savolni matndan qo‘shish</b>
            <button type="button" onClick={() => setMode(null)} aria-label="Yopish" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-fg">
              <X className="size-[18px]" />
            </button>
          </div>

          <Field label="Savollar" hint="Savollar bo‘sh qator bilan ajratiladi. To‘g‘ri variant oldiga * qo‘ying yoki oxirida «Javob: C» yozing.">
            <textarea
              value={bulk}
              onChange={(e) => setBulk(e.target.value)}
              rows={14}
              maxLength={100000}
              spellCheck={false}
              placeholder={BULK_EXAMPLE}
              aria-label="Test savollari matni"
              className={`${adminTextarea} font-mono text-[14px]`}
            />
          </Field>

          <details className="rounded-xl border border-line bg-bg px-4 py-3 text-sm text-fg-2">
            <summary className="cursor-pointer font-bold text-fg">Qanday yoziladi?</summary>
            <div className="mt-3 grid gap-2.5">
              <pre className="overflow-x-auto rounded-lg bg-surface-2 p-3 text-[13px]">{BULK_EXAMPLE}</pre>
              <ul className="list-disc pl-5">
                <li>Har bir savol aniq 4 ta variantdan iborat: <code>A)</code>, <code>B)</code>, <code>C)</code>, <code>D)</code>.</li>
                <li>To‘g‘ri variant: oldiga <code>*</code> qo‘ying (<code>*B) ...</code>) yoki savol oxirida <code>Javob: C</code> yozing.</li>
                <li>Savollar orasida bitta bo‘sh qator qoldiring. Savol raqami (<code>1.</code>) ixtiyoriy.</li>
              </ul>
            </div>
          </details>

          {bulkParsed && (
            <p
              role={bulkParsed.ok ? "status" : "alert"}
              className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium ${bulkParsed.ok ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}
            >
              {bulkParsed.ok ? <CircleCheck className="mt-0.5 size-4 shrink-0" /> : <CircleAlert className="mt-0.5 size-4 shrink-0" />}
              {bulkParsed.ok ? `Tayyor: ${bulkParsed.questions.length} ta savol qo‘shiladi.` : bulkParsed.error}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2.5">
            <button type="button" onClick={() => setMode(null)} className={btn("secondary", "md")}>Bekor qilish</button>
            <button type="button" onClick={saveBulk} disabled={pending || bulkParsed?.ok !== true} className={btn("primary", "md")}>
              {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />} Hammasini qo‘shish
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
