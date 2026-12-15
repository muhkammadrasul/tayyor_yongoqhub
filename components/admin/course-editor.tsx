"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Eye, EyeOff, ImagePlus, LoaderCircle, Pencil, Save, Trash2, Upload } from "lucide-react";
import { setCourseStatus, updateCourse } from "@/app/admin-panel/actions";
import { Flash, useFlash } from "@/components/admin/flash";
import { Card, Field, StatusBadge, adminInput, adminTextarea } from "@/components/admin/ui";
import { slugify } from "@/lib/slug";
import { publicStorageUrl } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";
import { btn } from "@/lib/ui";

type Course = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category_id: string | null;
  level: string;
  cover_path: string | null;
  status: "draft" | "published";
};

const LEVELS = ["Boshlang‘ich", "O‘rta", "Yuqori"];
const COVER_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_COVER = 5 * 1024 * 1024; // 5 MB (bazadagi ombor chegarasi bilan bir xil)

export function CourseEditor({ course, categories }: { course: Course; categories: { id: string; title: string }[] }) {
  const router = useRouter();
  const { flash, show, clear } = useFlash();
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(course.title);
  const [slug, setSlug] = useState(course.slug);
  const [showSlug, setShowSlug] = useState(false); // havola katagi odatda yashirin, kerak bo'lsa ochiladi
  const [description, setDescription] = useState(course.description ?? "");
  const [categoryId, setCategoryId] = useState(course.category_id ?? "");
  const [level, setLevel] = useState(course.level);
  const [coverPath, setCoverPath] = useState<string | null>(course.cover_path);

  const coverUrl = publicStorageUrl("course-covers", coverPath);

  const payload = (cover: string | null) => ({
    id: course.id,
    title,
    slug,
    description: description.trim() || null,
    categoryId: categoryId || null,
    level,
    coverPath: cover,
  });

  function save() {
    clear();
    start(async () => {
      const r = await updateCourse(payload(coverPath));
      if (!r.ok) return show(false, r.error);
      show(true, "Kurs saqlandi.");
      router.refresh();
    });
  }

  function toggleStatus() {
    clear();
    start(async () => {
      const next = course.status === "published" ? "draft" : "published";
      const r = await setCourseStatus({ id: course.id, status: next });
      if (!r.ok) return show(false, r.error);
      show(true, next === "published" ? "Kurs nashr qilindi. Talabalarga ko‘rinadi." : "Kurs qoralamaga qaytarildi.");
      router.refresh();
    });
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    clear();
    const ext = COVER_TYPES[file.type];
    if (!ext) return show(false, "Faqat JPG, PNG yoki WebP rasm yuklash mumkin.");
    if (file.size > MAX_COVER) return show(false, "Rasm hajmi 5 MB dan oshmasin.");

    setUploading(true);
    const supabase = createClient();
    const path = `${course.id}/${crypto.randomUUID()}.${ext}`;
    // Yuklash brauzerdan to'g'ridan-to'g'ri ombor'ga ketadi. Ruxsatni bazadagi RLS (faqat admin) tekshiradi.
    const up = await supabase.storage.from("course-covers").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
    if (up.error) {
      setUploading(false);
      return show(false, "Rasmni yuklab bo‘lmadi. Qayta urinib ko‘ring.");
    }
    const r = await updateCourse(payload(path));
    if (!r.ok) {
      await supabase.storage.from("course-covers").remove([path]);
      setUploading(false);
      return show(false, r.error);
    }
    // Eski rasm ombor'da ortib qolmasin
    if (coverPath) await supabase.storage.from("course-covers").remove([coverPath]);
    setCoverPath(path);
    setUploading(false);
    show(true, "Muqova rasmi yuklandi.");
    router.refresh();
  }

  async function removeCover() {
    if (!coverPath || !window.confirm("Muqova rasmini olib tashlaysizmi?")) return;
    clear();
    const old = coverPath;
    const r = await updateCourse(payload(null));
    if (!r.ok) return show(false, r.error);
    await createClient().storage.from("course-covers").remove([old]);
    setCoverPath(null);
    show(true, "Muqova olib tashlandi.");
    router.refresh();
  }

  return (
    <Card className="mb-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-[22px] font-extrabold">Kurs ma’lumotlari</h1>
          <StatusBadge status={course.status} />
        </div>
        <button type="button" onClick={toggleStatus} disabled={pending} className={btn(course.status === "published" ? "secondary" : "primary", "md")}>
          {course.status === "published" ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          {course.status === "published" ? "Nashrdan olish" : "Nashr qilish"}
        </button>
      </div>

      <Flash flash={flash} onClose={clear} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="grid gap-5 lg:grid-cols-[1fr_300px]"
      >
        <div className="grid content-start gap-4">
          <Field label="Kurs nomi">
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={adminInput} maxLength={150} />
          </Field>
          {showSlug ? (
            <Field label="Havola (slug)" hint={`Sahifa manzili: /kurslar/${slugify(slug) || "..."}. O‘zgartirsangiz, eski havolalar ishlamay qoladi.`}>
              <input value={slug} onChange={(e) => setSlug(e.target.value)} className={adminInput} maxLength={80} />
            </Field>
          ) : null}
          <button
            type="button"
            onClick={() => setShowSlug((v) => !v)}
            className="inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-muted transition hover:text-fg"
          >
            <Pencil className="size-3.5" /> {showSlug ? "Havolani yashirish" : "Havolani ko‘rsatish / o‘zgartirish"}
          </button>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Yo‘nalish">
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={adminInput}>
                <option value="">Yo‘nalishsiz</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </Field>
            <Field label="Daraja">
              <select value={level} onChange={(e) => setLevel(e.target.value)} className={adminInput}>
                {[...new Set([...LEVELS, level])].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Qisqacha tavsif" hint="Kurs sahifasida ko‘rinadi.">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={2000} className={adminTextarea} placeholder="Kurs haqida qisqacha yozing..." />
          </Field>
        </div>

        <div className="grid content-start gap-3">
          <span className="text-[13px] font-bold text-fg-2">Muqova rasmi</span>
          <div className="relative grid aspect-[16/10] place-items-center overflow-hidden rounded-xl border border-dashed border-line-strong bg-bg">
            {coverUrl ? (
              <Image src={coverUrl} alt="Kurs muqovasi" fill sizes="300px" className="object-cover" />
            ) : (
              <div className="grid place-items-center gap-1.5 px-4 text-center text-[13px] text-muted">
                <ImagePlus className="size-7" /> Rasm yuklanmagan
              </div>
            )}
            {uploading && (
              <div className="absolute inset-0 grid place-items-center bg-bg/70"><LoaderCircle className="size-7 animate-spin text-primary-ink" /></div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} />
          <div className="flex gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className={btn("secondary", "sm", "flex-1")}>
              <Upload className="size-4" /> {coverUrl ? "Almashtirish" : "Yuklash"}
            </button>
            {coverUrl && (
              <button type="button" onClick={() => void removeCover()} disabled={uploading} className={btn("ghost", "sm", "text-danger hover:bg-danger-soft")} aria-label="Muqovani olib tashlash">
                <Trash2 className="size-4" />
              </button>
            )}
          </div>
          <small className="text-xs text-muted">JPG, PNG yoki WebP, 5 MB gacha. Tavsiya: 16:10 nisbat (masalan, 1280×800).</small>
        </div>

        <div className="flex justify-end lg:col-span-2">
          <button type="submit" disabled={pending || uploading} className={btn("primary", "md")}>
            {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />} Saqlash
          </button>
        </div>
      </form>
    </Card>
  );
}
