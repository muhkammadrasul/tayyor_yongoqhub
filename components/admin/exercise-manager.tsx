"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { CircleAlert, CircleCheck, ListChecks, LoaderCircle, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { createFillBlank, deleteExercise, reorder, updateFillBlank } from "@/app/admin-panel/actions";
import { Flash, useFlash } from "@/components/admin/flash";
import { SortableList } from "@/components/admin/sortable";
import { Card, Field, adminInput, adminTextarea } from "@/components/admin/ui";
import { PASS_PERCENT, parseAuthoring } from "@/lib/exercises/fill-blank";
import { btn } from "@/lib/ui";

export type ExerciseItem = { id: string; title: string; text: string; sentences: number; blanks: number };

const EXAMPLE = "Someone [[has broken]] (to break) the window of my car.\n[[Have you eaten]] (you / to eat) your breakfast?\nShe [[hasn't visited|has not visited]] (not / to visit) Paris yet.";

/** Darsning «bo'sh joyni to'ldirish» mashqlarini yaratish, tahrirlash, tartiblash va o'chirish */
export function ExerciseManager({ lessonId, items }: { lessonId: string; items: ExerciseItem[] }) {
  const router = useRouter();
  const { flash, show, clear } = useFlash();
  const [pending, start] = useTransition();

  const [editing, setEditing] = useState<null | "new" | string>(null);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");

  const parsed = useMemo(() => (text.trim() ? parseAuthoring(text) : null), [text]);
  const totalBlanks = items.reduce((n, i) => n + i.blanks, 0);

  function open(item: ExerciseItem | "new") {
    clear();
    if (item === "new") {
      setEditing("new");
      setTitle("");
      setText("");
    } else {
      setEditing(item.id);
      setTitle(item.title);
      setText(item.text);
    }
  }

  function save() {
    clear();
    start(async () => {
      const r = editing === "new" ? await createFillBlank({ lessonId, title, text }) : await updateFillBlank({ id: editing, title, text });
      if (!r.ok) return show(false, r.error);
      show(true, editing === "new" ? "Mashq qo‘shildi." : "Mashq saqlandi.");
      setEditing(null);
      router.refresh();
    });
  }

  function remove(item: ExerciseItem) {
    if (!window.confirm(`«${item.title}» mashqini o‘chirasizmi? Talabalarning bu mashq bo‘yicha urinishlari ham o‘chadi.`)) return;
    clear();
    start(async () => {
      const r = await deleteExercise(item.id);
      if (!r.ok) return show(false, r.error);
      show(true, "Mashq o‘chirildi.");
      if (editing === item.id) setEditing(null);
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

  const canSave = !pending && title.trim().length >= 2 && parsed?.ok === true;

  return (
    <Card className="mt-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2.5 text-[17px] font-bold"><ListChecks className="size-[18px] text-primary-ink" /> Mashqlar: bo‘sh joyni to‘ldirish</h2>
          <p className="mt-1 text-sm text-muted">
            {items.length > 0 ? `${items.length} ta to‘plam, jami ${totalBlanks} ta bo‘sh joy. ` : ""}
            Talaba hammasini to‘ldirib bir marta topshiradi, javoblar avtomatik tekshiriladi. Kamida {PASS_PERCENT}% to‘g‘ri bo‘lsa, dars yakunlanadi.
          </p>
        </div>
        {editing === null && (
          <button type="button" onClick={() => open("new")} className={btn("primary", "md")}>
            <Plus className="size-4" /> Yangi mashq
          </button>
        )}
      </div>

      <Flash flash={flash} onClose={clear} />

      {items.length > 0 && (
        <SortableList
          // Tartib, nom yoki mazmun o'zgarganda ro'yxat qayta yaratiladi (aks holda eski nom ko'rinib qoladi)
          key={items.map((i) => `${i.id}:${i.title}:${i.sentences}:${i.blanks}`).join("|")}
          items={items}
          onReorder={onReorder}
          renderItem={(item, handle) => (
            <div className={`flex items-center gap-3 rounded-xl border bg-bg px-3 py-2.5 ${editing === item.id ? "border-primary" : "border-line"}`}>
              {handle}
              <div className="min-w-0 flex-1">
                <b className="block truncate text-[15px]">{item.title}</b>
                <small className="text-[13px] text-muted">{item.sentences} ta gap · {item.blanks} ta bo‘sh joy</small>
              </div>
              <button type="button" onClick={() => open(item)} disabled={pending} aria-label={`«${item.title}» ni tahrirlash`} className="grid size-9 place-items-center rounded-lg text-fg-2 hover:bg-surface-2 hover:text-fg">
                <Pencil className="size-4" />
              </button>
              <button type="button" onClick={() => remove(item)} disabled={pending} aria-label={`«${item.title}» ni o‘chirish`} className="grid size-9 place-items-center rounded-lg text-danger hover:bg-danger-soft">
                <Trash2 className="size-4" />
              </button>
            </div>
          )}
        />
      )}

      {items.length === 0 && editing === null && (
        <p className="rounded-xl border border-dashed border-line-strong px-4 py-8 text-center text-sm text-muted">
          Bu darsda hali mashq yo‘q. «Yangi mashq» tugmasi bilan birinchisini qo‘shing.
        </p>
      )}

      {editing !== null && (
        <div className="mt-4 grid gap-4 rounded-2xl border border-primary bg-surface-2 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <b className="text-[16px]">{editing === "new" ? "Yangi mashq" : "Mashqni tahrirlash"}</b>
            <button type="button" onClick={() => setEditing(null)} aria-label="Yopish" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-fg">
              <X className="size-[18px]" />
            </button>
          </div>

          <Field label="Mashq nomi" hint="Talabaga sarlavha sifatida ko‘rinadi. Masalan: Present Perfect (Hozirgi tugallangan zamon)">
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} className={adminInput} />
          </Field>

          <Field label="Gaplar" hint="Har bir qatorda bitta gap. To‘g‘ri javobni [[ ]] ichiga yozing.">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={12}
              maxLength={30000}
              spellCheck={false}
              className={`${adminTextarea} font-mono text-[14px]`}
              placeholder={EXAMPLE}
              aria-label="Mashq gaplari"
            />
          </Field>

          <details className="rounded-xl border border-line bg-bg px-4 py-3 text-sm text-fg-2">
            <summary className="cursor-pointer font-bold text-fg">Qanday yoziladi?</summary>
            <div className="mt-3 grid gap-2.5">
              <p>Bo‘sh joy bo‘ladigan joyga to‘g‘ri javobni <code>[[ ]]</code> ichida yozing. Talaba bu yerda bo‘sh maydon ko‘radi:</p>
              <pre className="overflow-x-auto rounded-lg bg-surface-2 p-3 text-[13px]">{EXAMPLE}</pre>
              <ul className="list-disc pl-5">
                <li>Bir nechta to‘g‘ri variant: <code>[[has broken|has already broken]]</code> (<code>|</code> belgisi bilan ajrating).</li>
                <li>Katta-kichik harf, ortiqcha bo‘sh joy va tinish belgilari hisobga olinmaydi.</li>
                <li><code>haven’t</code> va <code>have not</code> (shuningdek <code>won’t</code> / <code>will not</code>) avtomatik bir xil hisoblanadi.</li>
                <li>Bitta gapda bir nechta bo‘sh joy bo‘lishi mumkin.</li>
                <li>Gaplarga tartib raqami yozmang, raqamlar avtomatik qo‘yiladi.</li>
              </ul>
            </div>
          </details>

          {parsed && (
            <p
              role={parsed.ok ? "status" : "alert"}
              className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium ${parsed.ok ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}
            >
              {parsed.ok ? <CircleCheck className="mt-0.5 size-4 shrink-0" /> : <CircleAlert className="mt-0.5 size-4 shrink-0" />}
              {parsed.ok ? `Tayyor: ${parsed.sentences.length} ta gap, ${parsed.blanks} ta bo‘sh joy.` : parsed.error}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2.5">
            <button type="button" onClick={() => setEditing(null)} className={btn("secondary", "md")}>Bekor qilish</button>
            <button type="button" onClick={save} disabled={!canSave} className={btn("primary", "md")}>
              {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />} Mashqni saqlash
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
