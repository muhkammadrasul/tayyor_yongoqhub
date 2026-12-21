"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, Eye, EyeOff, FolderPlus, LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  createLesson, createModule, deleteLesson, deleteModule, reorder, setLessonStatus, setModuleStatus, updateModule,
} from "@/app/admin-panel/actions";
import { Flash, useFlash } from "@/components/admin/flash";
import { SortableList } from "@/components/admin/sortable";
import { Card, StatusBadge, adminInput } from "@/components/admin/ui";
import { btn } from "@/lib/ui";

type Status = "draft" | "published";
type Lesson = { id: string; title: string; status: Status };
type Module = { id: string; title: string; status: Status; lessons: Lesson[] };

const iconBtn = "grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-fg";

export function Curriculum({ courseId, modules }: { courseId: string; modules: Module[] }) {
  const router = useRouter();
  const { flash, show, clear } = useFlash();
  const [pending, start] = useTransition();
  const [newModule, setNewModule] = useState("");
  const [editingModule, setEditingModule] = useState<string | null>(null);
  const [moduleTitle, setModuleTitle] = useState("");
  const [lessonDrafts, setLessonDrafts] = useState<Record<string, string>>({});

  /** Umumiy amal bajaruvchi: natijani xabar qiladi va sahifani yangilaydi */
  function run(fn: () => Promise<{ ok: true } | { ok: false; error: string }>, success: string, after?: () => void) {
    clear();
    start(async () => {
      const r = await fn();
      if (!r.ok) return show(false, r.error);
      after?.();
      show(true, success);
      router.refresh();
    });
  }

  async function onReorder(table: "modules" | "lessons", ids: string[]) {
    clear();
    const r = await reorder({ table, ids });
    if (!r.ok) {
      show(false, r.error);
      return false;
    }
    show(true, "Tartib saqlandi.");
    router.refresh();
    return true;
  }

  const addModule = () =>
    run(() => createModule({ courseId, title: newModule }), "Daraja qo‘shildi.", () => setNewModule(""));

  const addLesson = (moduleId: string) =>
    run(() => createLesson({ moduleId, title: lessonDrafts[moduleId] ?? "" }), "Dars qoralama sifatida qo‘shildi.", () =>
      setLessonDrafts((d) => ({ ...d, [moduleId]: "" })),
    );

  const confirmDeleteModule = (m: Module) => {
    const warn = m.lessons.length ? ` Undagi ${m.lessons.length} ta dars ham o‘chadi.` : "";
    if (window.confirm(`«${m.title}» darajasini o‘chirasizmi?${warn} Bu amalni ortga qaytarib bo‘lmaydi.`)) {
      run(() => deleteModule(m.id), "Daraja o‘chirildi.");
    }
  };

  const confirmDeleteLesson = (l: Lesson) => {
    if (window.confirm(`«${l.title}» darsini o‘chirasizmi? Bu amalni ortga qaytarib bo‘lmaydi.`)) {
      run(() => deleteLesson(l.id), "Dars o‘chirildi.");
    }
  };

  return (
    <section aria-labelledby="curriculum-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="curriculum-title" className="text-[20px] font-extrabold">Kurs dasturi</h2>
          <p className="text-sm text-muted">Daraja va darslarni ⋮⋮ belgisidan ushlab sudrab tartiblang. Darsni tahrirlash uchun nomini bosing.</p>
        </div>
      </div>

      <Flash flash={flash} onClose={clear} />

      {modules.length === 0 ? (
        <Card className="mb-4 text-center text-muted">Hali daraja yo‘q. Pastdan birinchi darajani qo‘shing (masalan, «Beginner (A1)»).</Card>
      ) : (
        <SortableList
          key={modules.map((m) => `${m.id}:${m.title}:${m.status}:${m.lessons.map((l) => l.id).join(",")}`).join("|")}
          items={modules}
          onReorder={(ids) => onReorder("modules", ids)}
          className="grid grid-cols-1 gap-4"
          renderItem={(m, handle) => (
            <div className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="flex flex-wrap items-center gap-2.5 bg-surface-2 px-3 py-2.5">
                {handle}
                {editingModule === m.id ? (
                  <>
                    <input value={moduleTitle} onChange={(e) => setModuleTitle(e.target.value)} className={`${adminInput} h-9 min-w-0 flex-1`} maxLength={150} aria-label="Modul nomi" autoFocus />
                    <button type="button" className={iconBtn} aria-label="Saqlash" disabled={pending}
                      onClick={() => run(() => updateModule({ id: m.id, title: moduleTitle }), "Daraja nomi saqlandi.", () => setEditingModule(null))}>
                      <Check className="size-4" />
                    </button>
                    <button type="button" className={iconBtn} aria-label="Bekor qilish" onClick={() => setEditingModule(null)}><X className="size-4" /></button>
                  </>
                ) : (
                  <>
                    <b className="min-w-0 flex-1 truncate text-[15.5px]">{m.title}</b>
                    <span className="hidden text-[13px] text-muted sm:inline">{m.lessons.length} dars</span>
                    <StatusBadge status={m.status} />
                    <button type="button" className={iconBtn} aria-label="Daraja nomini o‘zgartirish" title="Nomini o‘zgartirish"
                      onClick={() => { setEditingModule(m.id); setModuleTitle(m.title); }}>
                      <Pencil className="size-4" />
                    </button>
                    <button type="button" className={iconBtn} disabled={pending}
                      aria-label={m.status === "published" ? "Darajani nashrdan olish" : "Darajani nashr qilish"}
                      title={m.status === "published" ? "Nashrdan olish" : "Nashr qilish"}
                      onClick={() => run(() => setModuleStatus({ id: m.id, status: m.status === "published" ? "draft" : "published" }), m.status === "published" ? "Modul qoralamaga qaytarildi." : "Modul nashr qilindi.")}>
                      {m.status === "published" ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                    <button type="button" className={`${iconBtn} hover:!bg-danger-soft hover:!text-danger`} aria-label="Darajani o‘chirish" title="O‘chirish" onClick={() => confirmDeleteModule(m)}>
                      <Trash2 className="size-4" />
                    </button>
                  </>
                )}
              </div>

              <div className="p-3">
                {m.lessons.length > 0 && (
                  <SortableList
                    key={m.lessons.map((l) => `${l.id}:${l.title}:${l.status}`).join("|")}
                    items={m.lessons}
                    onReorder={(ids) => onReorder("lessons", ids)}
                    className="mb-3 grid grid-cols-1 gap-2"
                    renderItem={(l, lessonHandle) => (
                      // flex-wrap: tor ekranda tugmalar keyingi qatorga tushadi, dars nomi qisilib ketmaydi
                      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-line bg-bg px-2.5 py-2">
                        {lessonHandle}
                        <Link href={`/admin-panel/darslar/${l.id}`} className="min-w-[9rem] flex-1 truncate py-1 text-[15px] font-semibold hover:text-primary-ink">{l.title}</Link>
                        <StatusBadge status={l.status} />
                        <button type="button" className={iconBtn} disabled={pending}
                          aria-label={l.status === "published" ? "Darsni nashrdan olish" : "Darsni nashr qilish"}
                          title={l.status === "published" ? "Nashrdan olish" : "Nashr qilish"}
                          onClick={() => run(() => setLessonStatus({ id: l.id, status: l.status === "published" ? "draft" : "published" }), l.status === "published" ? "Dars qoralamaga qaytarildi." : "Dars nashr qilindi.")}>
                          {l.status === "published" ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                        <Link href={`/admin-panel/darslar/${l.id}`} className={iconBtn} aria-label="Darsni tahrirlash" title="Tahrirlash"><Pencil className="size-4" /></Link>
                        <button type="button" className={`${iconBtn} hover:!bg-danger-soft hover:!text-danger`} aria-label="Darsni o‘chirish" title="O‘chirish" onClick={() => confirmDeleteLesson(l)}>
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    )}
                  />
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addLesson(m.id);
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={lessonDrafts[m.id] ?? ""}
                    onChange={(e) => setLessonDrafts((d) => ({ ...d, [m.id]: e.target.value }))}
                    className={`${adminInput} h-10`}
                    placeholder="Yangi dars nomi..."
                    maxLength={150}
                    aria-label={`${m.title} darajasiga yangi dars`}
                  />
                  <button type="submit" disabled={pending || (lessonDrafts[m.id] ?? "").trim().length < 2} className={btn("secondary", "md", "shrink-0")}>
                    <Plus className="size-4" /> Dars
                  </button>
                </form>
              </div>
            </div>
          )}
        />
      )}

      <Card className="mt-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addModule();
          }}
          className="flex flex-wrap gap-2.5"
        >
          <input value={newModule} onChange={(e) => setNewModule(e.target.value)} className={`${adminInput} min-w-[200px] flex-1`} placeholder="Yangi daraja nomi (masalan: Beginner (A1))" maxLength={150} aria-label="Yangi daraja nomi" />
          <button type="submit" disabled={pending || newModule.trim().length < 2} className={btn("primary", "md")}>
            {pending ? <LoaderCircle className="size-4 animate-spin" /> : <FolderPlus className="size-4" />} Daraja qo‘shish
          </button>
        </form>
      </Card>
    </section>
  );
}
