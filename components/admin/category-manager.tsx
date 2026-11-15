"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";
import { createCategory, deleteCategory, reorder, updateCategory } from "@/app/admin-panel/actions";
import { Flash, useFlash } from "@/components/admin/flash";
import { SortableList } from "@/components/admin/sortable";
import { Card, Field, adminInput } from "@/components/admin/ui";
import { CATEGORY_ICONS, CategoryIcon } from "@/components/ui/category-icon";
import { btn } from "@/lib/ui";

type Cat = { id: string; title: string; slug: string; icon: string; courseCount: number };

function IconPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Ikonka" className="flex flex-wrap gap-1.5">
      {Object.keys(CATEGORY_ICONS).map((name) => (
        <button
          key={name}
          type="button"
          role="radio"
          aria-checked={value === name}
          aria-label={name}
          onClick={() => onChange(name)}
          className={`grid size-10 place-items-center rounded-[10px] border-[1.5px] transition ${
            value === name ? "border-primary bg-primary-soft text-primary-ink" : "border-line text-fg-2 hover:border-line-strong"
          }`}
        >
          <CategoryIcon name={name} className="size-[18px]" />
        </button>
      ))}
    </div>
  );
}

export function CategoryManager({ initial }: { initial: Cat[] }) {
  const router = useRouter();
  const { flash, show, clear } = useFlash();
  const [pending, start] = useTransition();
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState("code-xml");
  const [editing, setEditing] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editIcon, setEditIcon] = useState("code-xml");

  function create() {
    clear();
    start(async () => {
      const r = await createCategory({ title, icon });
      if (!r.ok) return show(false, r.error);
      setTitle("");
      show(true, "Yo‘nalish qo‘shildi.");
      router.refresh();
    });
  }

  function saveEdit(id: string) {
    clear();
    start(async () => {
      const r = await updateCategory({ id, title: editTitle, icon: editIcon });
      if (!r.ok) return show(false, r.error);
      setEditing(null);
      show(true, "Saqlandi.");
      router.refresh();
    });
  }

  function remove(c: Cat) {
    const warn = c.courseCount > 0 ? ` Unga bog‘langan ${c.courseCount} ta kurs o‘chmaydi, faqat yo‘nalishsiz qoladi.` : "";
    if (!window.confirm(`«${c.title}» yo‘nalishini o‘chirasizmi?${warn}`)) return;
    clear();
    start(async () => {
      const r = await deleteCategory(c.id);
      if (!r.ok) return show(false, r.error);
      show(true, "Yo‘nalish o‘chirildi.");
      router.refresh();
    });
  }

  async function onReorder(ids: string[]) {
    clear();
    const r = await reorder({ table: "categories", ids });
    if (!r.ok) {
      show(false, r.error);
      return false;
    }
    show(true, "Tartib saqlandi.");
    router.refresh();
    return true;
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
      <div>
        <Flash flash={flash} onClose={clear} />
        {initial.length === 0 ? (
          <Card className="text-center text-muted">Hali yo‘nalish yo‘q. O‘ng tomondan birinchisini qo‘shing.</Card>
        ) : (
          <SortableList
            key={initial.map((c) => `${c.id}:${c.title}:${c.icon}`).join("|")}
            items={initial}
            onReorder={onReorder}
            renderItem={(c, handle) => (
              <div className="rounded-2xl border border-line bg-surface p-3.5">
                {editing === c.id ? (
                  <div className="grid gap-3">
                    <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className={adminInput} maxLength={80} aria-label="Yo‘nalish nomi" autoFocus />
                    <IconPicker value={editIcon} onChange={setEditIcon} />
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setEditing(null)} className={btn("ghost", "sm")}><X className="size-4" /> Bekor</button>
                      <button type="button" onClick={() => saveEdit(c.id)} disabled={pending} className={btn("primary", "sm")}><Check className="size-4" /> Saqlash</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    {handle}
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-ink"><CategoryIcon name={c.icon} className="size-5" /></span>
                    <div className="min-w-0 flex-1">
                      <b className="block truncate">{c.title}</b>
                      <small className="text-[13px] text-muted">{c.courseCount} ta kurs · /{c.slug}</small>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(c.id);
                        setEditTitle(c.title);
                        setEditIcon(c.icon);
                      }}
                      className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-fg"
                      aria-label={`${c.title} ni tahrirlash`}
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button type="button" onClick={() => remove(c)} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger" aria-label={`${c.title} ni o‘chirish`}>
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
          />
        )}
      </div>

      <Card className="lg:sticky lg:top-6">
        <h2 className="mb-4 text-[17px] font-bold">Yangi yo‘nalish</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            create();
          }}
          className="grid gap-4"
        >
          <Field label="Nomi">
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={adminInput} placeholder="Masalan: Dasturlash" maxLength={80} />
          </Field>
          <div className="grid gap-1.5">
            <span className="text-[13px] font-bold text-fg-2">Ikonka</span>
            <IconPicker value={icon} onChange={setIcon} />
          </div>
          <button type="submit" disabled={pending || title.trim().length < 2} className={btn("primary", "md", "w-full")}>
            {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />} Qo‘shish
          </button>
        </form>
      </Card>
    </div>
  );
}
