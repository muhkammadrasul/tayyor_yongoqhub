"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { CATEGORY_ICON_NAMES } from "@/components/ui/category-icon";
import { ATTACHMENT_MAX_BYTES } from "@/lib/attachments";
import { requireAdmin } from "@/lib/auth/dal";
import { CATALOG_TAG } from "@/lib/catalog";
import { composeSetTitle, parseAuthoring } from "@/lib/exercises/fill-blank";
import { parseQuizBulk, validateQuestion } from "@/lib/exercises/quiz";
import { slugify } from "@/lib/slug";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { parseYouTubeId } from "@/lib/youtube";

/**
 * ADMIN AMALLARI. Har bir amal:
 *  1) serverda administrator ekanini QAYTA tekshiradi (brauzerdagi yashirin tugmaga ishonilmaydi);
 *  2) kiritilgan ma'lumotni zod bilan tekshiradi;
 *  3) bazaga foydalanuvchi nomidan yozadi, shuning uchun RLS ham ikkinchi himoya bo'lib ishlaydi.
 */

export type Result = { ok: true; id?: string } | { ok: false; error: string };

const ok = (id?: string): Result => ({ ok: true, id });
const fail = (error: string): Result => ({ ok: false, error });

async function guard() {
  await requireAdmin();
  return createClient();
}
type Db = Awaited<ReturnType<typeof guard>>;

function dbError(e: { code?: string; message?: string } | null): Result {
  const code = e?.code;
  const msg = e?.message ?? "";
  if (code === "23505") return fail("Bunday nom yoki havola (slug) allaqachon band. Boshqasini tanlang.");
  if (code === "23514" || msg.includes("lessons_published_needs_video")) {
    return fail("Nashr qilish uchun avval dars videosini (YouTube havolasi) kiriting.");
  }
  if (code === "42501") return fail("Bu amalga ruxsat yo‘q.");
  return fail("Saqlab bo‘lmadi. Qayta urinib ko‘ring.");
}

function firstIssue(err: z.ZodError): Result {
  return fail(err.issues[0]?.message ?? "Kiritilgan ma’lumot noto‘g‘ri.");
}

const uuid = z.string().uuid("Noto‘g‘ri identifikator.");
const title = (label: string) =>
  z.string().trim().min(2, `${label} kamida 2 ta belgidan iborat bo‘lsin.`).max(150, `${label} juda uzun.`);
const status = z.enum(["draft", "published"]);

async function nextOrder(db: Db, table: "categories" | "courses" | "modules" | "lessons" | "exercises", col?: string, val?: string) {
  let q = db.from(table).select("order_index").order("order_index", { ascending: false }).limit(1);
  if (col && val) q = q.eq(col, val);
  const { data } = await q;
  return (data?.[0]?.order_index ?? -1) + 1;
}

/** Noyob havola (slug): band bo'lsa oxiriga tasodifiy belgi qo'shib qayta urinadi */
async function insertWithSlug<T extends Record<string, unknown>>(
  db: Db,
  table: "categories" | "courses",
  base: string,
  row: T,
) {
  const slug0 = slugify(base) || (table === "courses" ? "kurs" : "yonalish");
  for (let attempt = 0; attempt < 3; attempt++) {
    const slug = attempt === 0 ? slug0 : `${slug0}-${Math.random().toString(36).slice(2, 6)}`;
    const res = await db.from(table).insert({ ...row, slug }).select("id").single();
    if (!res.error) return res;
    if (res.error.code !== "23505") return res;
  }
  return await db.from(table).insert({ ...row, slug: `${slug0}-${Date.now().toString(36)}` }).select("id").single();
}

const refresh = () => updateTag(CATALOG_TAG);

/* ===================== YO'NALISHLAR ===================== */

const categorySchema = z.object({
  title: title("Yo‘nalish nomi"),
  icon: z.string().refine((v) => CATEGORY_ICON_NAMES.includes(v), "Ikonkani ro‘yxatdan tanlang."),
});

export async function createCategory(input: unknown): Promise<Result> {
  const db = await guard();
  const p = categorySchema.safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const order_index = await nextOrder(db, "categories");
  const { data, error } = await insertWithSlug(db, "categories", p.data.title, { title: p.data.title, icon: p.data.icon, order_index });
  if (error) return dbError(error);
  refresh();
  return ok(data?.id);
}

export async function updateCategory(input: unknown): Promise<Result> {
  const db = await guard();
  const p = categorySchema.extend({ id: uuid }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const { error } = await db.from("categories").update({ title: p.data.title, icon: p.data.icon }).eq("id", p.data.id);
  if (error) return dbError(error);
  refresh();
  return ok();
}

export async function deleteCategory(id: string): Promise<Result> {
  const db = await guard();
  if (!uuid.safeParse(id).success) return fail("Noto‘g‘ri identifikator.");
  // Kurslar o'chmaydi: ularning yo'nalishi bo'sh qoladi
  const { error } = await db.from("categories").delete().eq("id", id);
  if (error) return dbError(error);
  refresh();
  return ok();
}

/* ===================== KURSLAR ===================== */

export async function createCourse(input: unknown): Promise<Result> {
  const db = await guard();
  const p = z.object({ title: title("Kurs nomi"), categoryId: uuid.nullable() }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const order_index = await nextOrder(db, "courses");
  const { data, error } = await insertWithSlug(db, "courses", p.data.title, {
    title: p.data.title,
    category_id: p.data.categoryId,
    status: "draft",
    order_index,
  });
  if (error) return dbError(error);
  refresh();
  return ok(data?.id);
}

export async function updateCourse(input: unknown): Promise<Result> {
  const db = await guard();
  const p = z
    .object({
      id: uuid,
      title: title("Kurs nomi"),
      slug: z.string().trim().min(2, "Havola (slug) juda qisqa.").max(80),
      description: z.string().trim().max(2000, "Tavsif juda uzun.").nullable(),
      categoryId: uuid.nullable(),
      level: z.string().trim().min(1).max(50),
      coverPath: z.string().max(300).nullable(),
    })
    .safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const slug = slugify(p.data.slug);
  if (slug.length < 2) return fail("Havola (slug) faqat lotin harflari va raqamlardan iborat bo‘lsin.");
  const { error } = await db
    .from("courses")
    .update({
      title: p.data.title,
      slug,
      description: p.data.description || null,
      category_id: p.data.categoryId,
      level: p.data.level,
      cover_path: p.data.coverPath,
    })
    .eq("id", p.data.id);
  if (error) return dbError(error);
  refresh();
  return ok();
}

export async function setCourseStatus(input: unknown): Promise<Result> {
  const db = await guard();
  const p = z.object({ id: uuid, status }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const { error } = await db
    .from("courses")
    .update({ status: p.data.status, published_at: p.data.status === "published" ? new Date().toISOString() : null })
    .eq("id", p.data.id);
  if (error) return dbError(error);
  refresh();
  return ok();
}

export async function deleteCourse(id: string): Promise<Result> {
  const db = await guard();
  if (!uuid.safeParse(id).success) return fail("Noto‘g‘ri identifikator.");
  const { data: course } = await db.from("courses").select("cover_path").eq("id", id).maybeSingle();
  const files = await attachmentPaths(db, "modules.course_id", id);
  const { error } = await db.from("courses").delete().eq("id", id);
  if (error) return dbError(error);
  await removeStoredFiles(files);
  // Kurs o'chsa, uning muqova rasmi ombor'da ortib qolmasin (huquq yuqorida tekshirilgan)
  if (course?.cover_path) {
    await createAdminClient().storage.from("course-covers").remove([course.cover_path]);
  }
  refresh();
  return ok();
}

/* ===================== DARAJALAR (bazada "modules") ===================== */

export async function createModule(input: unknown): Promise<Result> {
  const db = await guard();
  const p = z.object({ courseId: uuid, title: title("Daraja nomi") }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const order_index = await nextOrder(db, "modules", "course_id", p.data.courseId);
  const { data, error } = await db
    .from("modules")
    .insert({ course_id: p.data.courseId, title: p.data.title, status: "draft", order_index })
    .select("id")
    .single();
  if (error) return dbError(error);
  refresh();
  return ok(data.id);
}

export async function updateModule(input: unknown): Promise<Result> {
  const db = await guard();
  const p = z.object({ id: uuid, title: title("Daraja nomi") }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const { error } = await db.from("modules").update({ title: p.data.title }).eq("id", p.data.id);
  if (error) return dbError(error);
  refresh();
  return ok();
}

export async function setModuleStatus(input: unknown): Promise<Result> {
  const db = await guard();
  const p = z.object({ id: uuid, status }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const { error } = await db.from("modules").update({ status: p.data.status }).eq("id", p.data.id);
  if (error) return dbError(error);
  refresh();
  return ok();
}

export async function deleteModule(id: string): Promise<Result> {
  const db = await guard();
  if (!uuid.safeParse(id).success) return fail("Noto‘g‘ri identifikator.");
  const files = await attachmentPaths(db, "module_id", id);
  const { error } = await db.from("modules").delete().eq("id", id);
  if (error) return dbError(error);
  await removeStoredFiles(files);
  refresh();
  return ok();
}

/* ===================== DARSLAR ===================== */

export async function createLesson(input: unknown): Promise<Result> {
  const db = await guard();
  const p = z.object({ moduleId: uuid, title: title("Dars nomi") }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const order_index = await nextOrder(db, "lessons", "module_id", p.data.moduleId);
  const { data, error } = await db
    .from("lessons")
    .insert({ module_id: p.data.moduleId, title: p.data.title, media_type: "youtube", status: "draft", order_index })
    .select("id")
    .single();
  if (error) return dbError(error);
  refresh();
  return ok(data.id);
}

export async function updateLesson(input: unknown): Promise<Result> {
  const db = await guard();
  const p = z
    .object({
      id: uuid,
      title: title("Dars nomi"),
      description: z.string().trim().max(1000, "Tavsif juda uzun.").nullable(),
      youtubeUrl: z.string().trim().max(300).nullable(),
      // Nazariya bo'limi olib tashlangan; maydon yuborilmasa, bazadagi eski matn o'zgarmaydi
      theory: z.string().max(100_000, "Nazariya matni juda uzun.").nullable().optional(),
    })
    .safeParse(input);
  if (!p.success) return firstIssue(p.error);
  if (p.data.youtubeUrl && !parseYouTubeId(p.data.youtubeUrl)) {
    return fail("YouTube havolasi noto‘g‘ri. Videoning to‘liq manzilini kiriting.");
  }
  const { error } = await db
    .from("lessons")
    .update({
      title: p.data.title,
      description: p.data.description || null,
      media_type: "youtube",
      youtube_url: p.data.youtubeUrl || null,
      ...(p.data.theory !== undefined ? { theory_content: p.data.theory || null } : {}),
    })
    .eq("id", p.data.id);
  if (error) return dbError(error);
  refresh();
  return ok();
}

export async function setLessonStatus(input: unknown): Promise<Result> {
  const db = await guard();
  const p = z.object({ id: uuid, status }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const { error } = await db.from("lessons").update({ status: p.data.status }).eq("id", p.data.id);
  if (error) return dbError(error);
  refresh();
  return ok();
}

export async function deleteLesson(id: string): Promise<Result> {
  const db = await guard();
  if (!uuid.safeParse(id).success) return fail("Noto‘g‘ri identifikator.");
  const files = await attachmentPaths(db, "id", id);
  const { error } = await db.from("lessons").delete().eq("id", id);
  if (error) return dbError(error);
  await removeStoredFiles(files);
  refresh();
  return ok();
}

/* ===================== DARS FAYLLARI (PDF, PowerPoint) ===================== */

/** Dars/daraja/kurs o'chirilishidan OLDIN, unga tegishli fayllarning ombordagi manzillarini yig'adi */
async function attachmentPaths(db: Db, by: "id" | "module_id" | "modules.course_id", value: string): Promise<string[]> {
  let q = db.from("lessons").select("lesson_attachments(file_path),modules!inner(course_id)");
  q = q.eq(by, value);
  const { data } = await q;
  return ((data ?? []) as unknown as { lesson_attachments: { file_path: string }[] | null }[]).flatMap((l) => (l.lesson_attachments ?? []).map((a) => a.file_path));
}

/** Bazadagi yozuvlar o'chgach, fayllar omborda ortib qolmasin (huquq yuqorida tekshirilgan) */
async function removeStoredFiles(paths: string[]) {
  if (paths.length > 0) await createAdminClient().storage.from("lesson-files").remove(paths);
}

const attachmentSchema = z.object({
  lessonId: uuid,
  path: z.string().max(200),
  title: z.string().trim().min(1, "Fayl nomi bo‘sh.").max(250, "Fayl nomi juda uzun."),
  type: z.enum(["pdf", "ppt", "pptx"]),
  size: z.number().int().positive().max(ATTACHMENT_MAX_BYTES, "Fayl juda katta."),
});

/**
 * Brauzer faylni omborga yuklagach, uni darsga bog'lab yozadi.
 * Manzil shu darsning papkasida ekani tekshiriladi, shunda boshqa faylni darsga bog'lab bo'lmaydi.
 */
export async function addAttachment(input: unknown): Promise<Result> {
  const db = await guard();
  const p = attachmentSchema.safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const expected = new RegExp(`^${p.data.lessonId}/[0-9a-f-]{36}\\.${p.data.type}$`);
  if (!expected.test(p.data.path)) return fail("Fayl manzili noto‘g‘ri.");

  const { data, error } = await db
    .from("lesson_attachments")
    .insert({ lesson_id: p.data.lessonId, file_title: p.data.title, file_path: p.data.path, file_type: p.data.type, file_size_bytes: p.data.size })
    .select("id")
    .single();
  if (error) {
    // 23514: bazadagi fayl turi cheklovi (PPT uchun SQL hali ishga tushirilmagan)
    if (error.code === "23514") return fail("PowerPoint fayllari uchun bazani yangilash kerak: supabase/migrations/20261126000000_lesson_attachments_ppt.sql faylini Supabase SQL Editor'da ishga tushiring.");
    return dbError(error);
  }
  refresh();
  return ok(data?.id);
}

export async function deleteAttachment(id: string): Promise<Result> {
  const db = await guard();
  if (!uuid.safeParse(id).success) return fail("Noto‘g‘ri identifikator.");
  const { data: row } = await db.from("lesson_attachments").select("file_path").eq("id", id).maybeSingle();
  if (!row) return fail("Fayl topilmadi.");
  const { error } = await db.from("lesson_attachments").delete().eq("id", id);
  if (error) return dbError(error);
  await removeStoredFiles([row.file_path as string]);
  refresh();
  return ok();
}

/* ===================== MASHQLAR: BO'SH JOYNI TO'LDIRISH ===================== */

const fillSchema = z.object({
  title: title("Mashq nomi"),
  // Kitobdagidek mashq ko'rsatmasi (masalan «Write the short form...») va savollar ustunlari soni
  instruction: z.string().trim().max(300, "Ko‘rsatma juda uzun.").default(""),
  columns: z.number().int().min(1).max(3).default(1),
  text: z.string().max(30000, "Matn juda uzun."),
});

const setTitleOf = (d: { title: string; instruction: string; columns: number }) =>
  composeSetTitle({ head: d.title, instruction: d.instruction, columns: d.columns as 1 | 2 | 3 });

/**
 * Mashq to'plamini yaratadi. `text` — har qatorda bitta gap, to'g'ri javob [[...]] ichida.
 * Gaplar (to'g'ri javobsiz) `options_json` ga, to'g'ri javoblar `correct_answer` ga yoziladi.
 * `correct_answer` ustuni talabaga bazaning o'zida yopiq.
 */
export async function createFillBlank(input: unknown): Promise<Result> {
  const db = await guard();
  const p = fillSchema.extend({ lessonId: uuid }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const parsed = parseAuthoring(p.data.text);
  if (!parsed.ok) return fail(parsed.error);

  const order_index = await nextOrder(db, "exercises", "lesson_id", p.data.lessonId);
  const { data, error } = await db
    .from("exercises")
    .insert({
      lesson_id: p.data.lessonId,
      exercise_type: "fill_blank",
      prompt_uz: setTitleOf(p.data),
      options_json: parsed.sentences,
      correct_answer: JSON.stringify(parsed.answers),
      order_index,
    })
    .select("id")
    .single();
  if (error) return dbError(error);
  refresh();
  return ok(data?.id);
}

export async function updateFillBlank(input: unknown): Promise<Result> {
  const db = await guard();
  const p = fillSchema.extend({ id: uuid }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const parsed = parseAuthoring(p.data.text);
  if (!parsed.ok) return fail(parsed.error);

  const { error } = await db
    .from("exercises")
    .update({ prompt_uz: setTitleOf(p.data), options_json: parsed.sentences, correct_answer: JSON.stringify(parsed.answers) })
    .eq("id", p.data.id)
    .eq("exercise_type", "fill_blank");
  if (error) return dbError(error);
  refresh();
  return ok();
}

/* ===================== MASHQLAR: TEST (ABCD) ===================== */

const quizSchema = z.object({
  question: z.string().trim().max(1000, "Savol matni juda uzun."),
  options: z.array(z.string().max(300, "Variant juda uzun.")).length(4, "Aniq 4 ta variant bo‘lishi kerak."),
  correct: z.number().int().min(0).max(3),
});

/** Bitta test savolini yaratadi: 4 ta variant va to'g'ri variant raqami (0 = A, 1 = B, 2 = C, 3 = D). */
export async function createQuiz(input: unknown): Promise<Result> {
  const db = await guard();
  const p = quizSchema.extend({ lessonId: uuid }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const bad = validateQuestion(p.data);
  if (bad) return fail(bad);

  const order_index = await nextOrder(db, "exercises", "lesson_id", p.data.lessonId);
  const { data, error } = await db
    .from("exercises")
    .insert({
      lesson_id: p.data.lessonId,
      exercise_type: "quiz",
      prompt_uz: p.data.question.trim(),
      options_json: p.data.options.map((o) => o.trim()),
      correct_answer: String(p.data.correct),
      order_index,
    })
    .select("id")
    .single();
  if (error) return dbError(error);
  refresh();
  return ok(data?.id);
}

export async function updateQuiz(input: unknown): Promise<Result> {
  const db = await guard();
  const p = quizSchema.extend({ id: uuid }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const bad = validateQuestion(p.data);
  if (bad) return fail(bad);

  const { error } = await db
    .from("exercises")
    .update({ prompt_uz: p.data.question.trim(), options_json: p.data.options.map((o) => o.trim()), correct_answer: String(p.data.correct) })
    .eq("id", p.data.id)
    .eq("exercise_type", "quiz");
  if (error) return dbError(error);
  refresh();
  return ok();
}

/** Ko'p savolni bitta matndan qo'shadi (bo'sh qator bilan ajratilgan, to'g'ri variant `*` bilan belgilangan). */
export async function createQuizBulk(input: unknown): Promise<Result & { count?: number }> {
  const db = await guard();
  const p = z.object({ lessonId: uuid, text: z.string().max(100000, "Matn juda uzun.") }).safeParse(input);
  if (!p.success) return firstIssue(p.error);
  const parsed = parseQuizBulk(p.data.text);
  if (!parsed.ok) return fail(parsed.error);

  const start = await nextOrder(db, "exercises", "lesson_id", p.data.lessonId);
  const { error } = await db.from("exercises").insert(
    parsed.questions.map((q, i) => ({
      lesson_id: p.data.lessonId,
      exercise_type: "quiz",
      prompt_uz: q.question,
      options_json: q.options,
      correct_answer: String(q.correct),
      order_index: start + i,
    })),
  );
  if (error) return dbError(error);
  refresh();
  return { ok: true, count: parsed.questions.length };
}

export async function deleteExercise(id: string): Promise<Result> {
  const db = await guard();
  if (!uuid.safeParse(id).success) return fail("Noto‘g‘ri identifikator.");
  const { error } = await db.from("exercises").delete().eq("id", id);
  if (error) return dbError(error);
  refresh();
  return ok();
}

/* ===================== TARTIB (sudrab o'zgartirish) ===================== */

export async function reorder(input: unknown): Promise<Result> {
  const db = await guard();
  const p = z
    .object({
      table: z.enum(["categories", "courses", "modules", "lessons", "exercises"]),
      ids: z.array(uuid).min(1).max(500),
    })
    .safeParse(input);
  if (!p.success) return firstIssue(p.error);
  // admin_reorder() bazada ham administrator ekanini tekshiradi va order_index ni qayta yozadi
  const { error } = await db.rpc("admin_reorder", { p_table: p.data.table, p_ids: p.data.ids });
  if (error) return dbError(error);
  refresh();
  return ok();
}
