"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Eye, EyeOff, ImageOff, Layers, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { createCourse, deleteCourse, reorder, setCourseStatus } from "@/app/admin-panel/actions";
import { Flash, useFlash } from "@/components/admin/flash";
import { SortableList } from "@/components/admin/sortable";
import { Card, Field, StatusBadge, adminInput } from "@/components/admin/ui";
import { btn } from "@/lib/ui";

type Course = {
  id: string;
  title: string;
  status: "draft" | "published";
  category: string | null;
  coverUrl: string | null;
  moduleCount: number;
  lessonCount: number;
};

export function CourseList({ courses, categories }: { courses: Course[]; categories: { id: string; title: string }[] }) {
  const router = useRouter();
  const { flash, show, clear } = useFlash();
  const [pending, start] = useTransition();
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");

  function create() {
    clear();
    start(async () => {
      const r = await createCourse({ title, categoryId: categoryId || null });
      if (!r.ok) return show(false, r.error);
      // Yangi kursning tahrirlash sahifasiga o'tamiz
      router.push(`/admin-panel/kurslar/${r.id}`);
    });
  }

  function toggle(c: Course) {
    clear();
    start(async () => {
      const next = c.status === "published" ? "draft" : "published";
      const r = await setCourseStatus({ id: c.id, status: next });
      if (!r.ok) return show(false, r.error);
      show(true, next === "published" ? "Kurs nashr qilindi. Talabalarga ko‘rinadi." : "Kurs qoralamaga qaytarildi.");
      router.refresh();
    });
  }

  function remove(c: Course) {
    if (!window.confirm(`«${c.title}» kursini o‘chirasizmi? Uning barcha daraja va darslari ham o‘chadi. Bu amalni ortga qaytarib bo‘lmaydi.`)) return;
    clear();
    start(async () => {
      const r = await deleteCourse(c.id);
      if (!r.ok) return show(false, r.error);
      show(true, "Kurs o‘chirildi.");
      router.refresh();
    });
  }

  async function onReorder(ids: string[]) {
    clear();
    const r = await reorder({ table: "courses", ids });
    if (!r.ok) {
      show(false, r.error);
      return false;
    }
    show(true, "Tartib saqlandi.");
    router.refresh();
    return true;
  }

  return (
    <div>
      <Flash flash={flash} onClose={clear} />

      {creating ? (
        <Card className="mb-5">
          <h2 className="mb-4 text-[17px] font-bold">Yangi kurs</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              create();
            }}
            className="grid gap-4 sm:grid-cols-[1fr_240px_auto] sm:items-end"
          >
            <Field label="Kurs nomi">
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={adminInput} placeholder="Masalan: C++ dasturlash asoslari" maxLength={150} autoFocus />
            </Field>
            <Field label="Yo‘nalish">
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={adminInput}>
                <option value="">Yo‘nalishsiz</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </Field>
            <div className="flex gap-2">
              <button type="button" onClick={() => setCreating(false)} className={btn("ghost", "md")}>Bekor</button>
              <button type="submit" disabled={pending || title.trim().length < 2} className={btn("primary", "md")}>
                {pending && <LoaderCircle className="size-4 animate-spin" />} Yaratish
              </button>
            </div>
          </form>
          {categories.length === 0 && (
            <p className="mt-3 text-[13px] text-muted">
              Hali yo‘nalish yo‘q. <Link href="/admin-panel/yonalishlar" className="font-bold text-primary-ink hover:underline">Yo‘nalish yarating</Link> yoki kursni yo‘nalishsiz yarating.
            </p>
          )}
        </Card>
      ) : (
        <div className="mb-5">
          <button type="button" onClick={() => setCreating(true)} className={btn("primary", "md")}>
            <Plus className="size-4" /> Yangi kurs
          </button>
        </div>
      )}

      {courses.length === 0 ? (
        <Card className="py-12 text-center">
          <div className="mx-auto mb-3.5 grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary-ink"><Layers className="size-6" /></div>
          <h2 className="mb-1.5 text-lg font-bold">Hali kurs yo‘q</h2>
          <p className="text-muted">«Yangi kurs» tugmasi bilan birinchi kursni yarating.</p>
        </Card>
      ) : (
        <SortableList
          key={courses.map((c) => `${c.id}:${c.status}:${c.title}`).join("|")}
          items={courses}
          onReorder={onReorder}
          renderItem={(c, handle) => (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-3 sm:flex-nowrap">
              {handle}
              <Link href={`/admin-panel/kurslar/${c.id}`} className="relative grid h-14 w-[84px] shrink-0 place-items-center overflow-hidden rounded-[10px] bg-gradient-to-br from-[#12275c] to-[#2b4bb3]">
                {c.coverUrl ? <Image src={c.coverUrl} alt="" fill sizes="84px" className="object-cover" /> : <ImageOff className="size-5 text-white/70" />}
              </Link>
              <div className="min-w-0 flex-1 basis-[180px]">
                <Link href={`/admin-panel/kurslar/${c.id}`} className="block truncate text-[16px] font-bold hover:text-primary-ink">{c.title}</Link>
                <small className="text-[13px] text-muted">
                  {c.category ?? "Yo‘nalishsiz"} · {c.moduleCount} daraja · {c.lessonCount} dars
                </small>
              </div>
              <StatusBadge status={c.status} />
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => toggle(c)}
                  disabled={pending}
                  className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-fg"
                  aria-label={c.status === "published" ? "Nashrdan olish" : "Nashr qilish"}
                  title={c.status === "published" ? "Nashrdan olish" : "Nashr qilish"}
                >
                  {c.status === "published" ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
                <Link href={`/admin-panel/kurslar/${c.id}`} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-fg" aria-label="Tahrirlash" title="Tahrirlash">
                  <Pencil className="size-4" />
                </Link>
                <button type="button" onClick={() => remove(c)} disabled={pending} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger" aria-label="O‘chirish" title="O‘chirish">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          )}
        />
      )}
    </div>
  );
}
