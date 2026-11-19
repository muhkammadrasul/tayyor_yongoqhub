"use server";

import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/dal";
import { PASS_PERCENT, displayVariant, gradeSet, percentOf, readAnswers } from "@/lib/exercises/fill-blank";
import { readCorrect } from "@/lib/exercises/quiz";
import { recordBlankResult, recordQuizResult, recordReset, recordVideoWatched } from "@/lib/progress";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type WatchResult = { ok: true; completed: boolean } | { ok: false; error: string };

/**
 * "Videoni ko'rdim" belgisini qo'yadi yoki olib tashlaydi.
 * Serverda: foydalanuvchi tizimga kirganini va dars shu foydalanuvchiga ko'rinishini (nashr qilinganini) tekshiradi.
 */
export async function setVideoWatched(input: unknown): Promise<WatchResult> {
  const p = z.object({ lessonId: z.string().uuid(), watched: z.boolean() }).safeParse(input);
  if (!p.success) return { ok: false, error: "Noto‘g‘ri so‘rov." };

  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Natijani saqlash uchun tizimga kiring." };

  // RLS: faqat nashr qilingan dars qaytadi. Qoralama darsga progress yozib bo'lmaydi.
  const db = await createClient();
  const { data: lesson } = await db.from("lessons").select("id").eq("id", p.data.lessonId).maybeSingle();
  if (!lesson) return { ok: false, error: "Dars topilmadi." };

  try {
    const { completed } = await recordVideoWatched(user.id, p.data.lessonId, p.data.watched);
    return { ok: true, completed };
  } catch {
    return { ok: false, error: "Saqlab bo‘lmadi. Qayta urinib ko‘ring." };
  }
}

/* ===================== BO'SH JOYNI TO'LDIRISH: TEKSHIRISH ===================== */

export type BlankSubmitResult =
  | {
      ok: true;
      /** mashq id → gap → bo'sh joy → to'g'rimi (to'g'ri javoblarning o'zi YUBORILMAYDI) */
      results: Record<string, boolean[][]>;
      correct: number;
      total: number;
      percent: number;
      passed: boolean;
      completed: boolean;
    }
  | { ok: false; error: string };

const submitSchema = z.object({
  lessonId: z.string().uuid(),
  // mashq id → gap → bo'sh joy → talaba yozgan matn
  answers: z.record(z.string().uuid(), z.array(z.array(z.string().max(200)).max(20)).max(100)),
});

/**
 * Talaba yozgan javoblarni SERVERDA tekshiradi. To'g'ri javoblar bazada talabaga yopiq saqlanadi
 * va brauzerga hech qachon yuborilmaydi; qaytadigan narsa faqat «to'g'ri / noto'g'ri» belgilari va foiz.
 */
export async function submitFillBlanks(input: unknown): Promise<BlankSubmitResult> {
  const p = submitSchema.safeParse(input);
  if (!p.success) return { ok: false, error: "Noto‘g‘ri so‘rov." };

  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Natijani saqlash uchun tizimga kiring." };

  // RLS: dars shu foydalanuvchiga ko'rinishi (nashr qilinganligi) tekshiriladi
  const userDb = await createClient();
  const { data: lesson } = await userDb.from("lessons").select("id").eq("id", p.data.lessonId).maybeSingle();
  if (!lesson) return { ok: false, error: "Dars topilmadi." };

  try {
    const db = createAdminClient();
    const { data: rows, error } = await db
      .from("exercises")
      .select("id,correct_answer")
      .eq("lesson_id", p.data.lessonId)
      .eq("exercise_type", "fill_blank")
      .order("order_index")
      .order("created_at");
    if (error) throw error;
    if (!rows || rows.length === 0) return { ok: false, error: "Bu darsda mashq topilmadi." };

    const results: Record<string, boolean[][]> = {};
    const attempts: { user_id: string; exercise_id: string; lesson_id: string; is_correct: boolean; answer_text: string; created_at: string }[] = [];
    const batch = new Date().toISOString(); // bir topshirishdagi barcha qatorlar bir xil vaqt bilan yoziladi
    let correct = 0;
    let total = 0;

    for (const row of rows) {
      const graded = gradeSet(readAnswers(row.correct_answer), p.data.answers[row.id]);
      results[row.id] = graded.results;
      correct += graded.correct;
      total += graded.total;
      attempts.push({
        user_id: user.id,
        exercise_id: row.id,
        lesson_id: p.data.lessonId,
        is_correct: graded.total > 0 && graded.correct === graded.total,
        answer_text: JSON.stringify({ a: p.data.answers[row.id] ?? [], r: graded.results }),
        created_at: batch,
      });
    }

    const percent = percentOf(correct, total);
    const passed = percent >= PASS_PERCENT;

    const ins = await db.from("exercise_attempts").insert(attempts);
    if (ins.error) throw ins.error;
    const { completed } = await recordBlankResult(user.id, p.data.lessonId, passed);

    return { ok: true, results, correct, total, percent, passed, completed };
  } catch {
    return { ok: false, error: "Tekshirib bo‘lmadi. Qayta urinib ko‘ring." };
  }
}

export type ResetResult = { ok: true; completed: boolean } | { ok: false; error: string };

/**
 * Talabaning o'z natijasini o'chiradi: shu darsdagi tanlangan turdagi mashqlar bo'yicha barcha urinishlari
 * o'chiriladi va progress qayta hisoblanadi (dars «ko'rildi» holatidan chiqishi mumkin).
 * Faqat tizimga kirgan foydalanuvchining O'Z ma'lumoti o'chadi.
 */
export async function resetExerciseResults(input: unknown): Promise<ResetResult> {
  const p = z.object({ lessonId: z.string().uuid(), type: z.enum(["fill_blank", "quiz"]) }).safeParse(input);
  if (!p.success) return { ok: false, error: "Noto‘g‘ri so‘rov." };

  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Tizimga kiring." };

  const userDb = await createClient();
  const { data: lesson } = await userDb.from("lessons").select("id").eq("id", p.data.lessonId).maybeSingle();
  if (!lesson) return { ok: false, error: "Dars topilmadi." };

  try {
    const db = createAdminClient();
    const { data: rows, error } = await db.from("exercises").select("id").eq("lesson_id", p.data.lessonId).eq("exercise_type", p.data.type);
    if (error) throw error;
    const ids = (rows ?? []).map((r) => r.id as string);
    if (ids.length > 0) {
      const del = await db.from("exercise_attempts").delete().eq("user_id", user.id).in("exercise_id", ids);
      if (del.error) throw del.error;
    }
    const { completed } = await recordReset(user.id, p.data.lessonId, p.data.type);
    return { ok: true, completed };
  } catch {
    return { ok: false, error: "O‘chirib bo‘lmadi. Qayta urinib ko‘ring." };
  }
}

export type RevealResult ={ ok: true; answer: string } | { ok: false; error: string };

/**
 * Xato topshirilgan bo'sh joyning to'g'ri javobini ko'rsatadi (talaba qizil «!» belgisini bosganda).
 * Faqat tizimga kirgan talaba, va faqat shu bo'sh joy ENG OXIRGI topshirishda xato bo'lgan bo'lsagina.
 * Ya'ni javob topshirishdan oldin yoki to'g'ri yozilgan javob uchun hech qachon berilmaydi.
 */
export async function revealBlankAnswer(input: unknown): Promise<RevealResult> {
  const p = z
    .object({
      lessonId: z.string().uuid(),
      exerciseId: z.string().uuid(),
      sentence: z.number().int().min(0).max(200),
      blank: z.number().int().min(0).max(30),
    })
    .safeParse(input);
  if (!p.success) return { ok: false, error: "Noto‘g‘ri so‘rov." };

  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "To‘g‘ri javobni ko‘rish uchun tizimga kiring." };

  const userDb = await createClient();
  const { data: lesson } = await userDb.from("lessons").select("id").eq("id", p.data.lessonId).maybeSingle();
  if (!lesson) return { ok: false, error: "Dars topilmadi." };

  try {
    const db = createAdminClient();
    const [{ data: exercise }, { data: attempt }] = await Promise.all([
      db.from("exercises").select("correct_answer").eq("id", p.data.exerciseId).eq("lesson_id", p.data.lessonId).eq("exercise_type", "fill_blank").maybeSingle(),
      db
        .from("exercise_attempts")
        .select("answer_text")
        .eq("user_id", user.id)
        .eq("exercise_id", p.data.exerciseId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);
    if (!exercise) return { ok: false, error: "Mashq topilmadi." };

    let wrongInLastAttempt = false;
    try {
      const saved = JSON.parse(String(attempt?.answer_text ?? "null")) as { r?: boolean[][] } | null;
      wrongInLastAttempt = saved?.r?.[p.data.sentence]?.[p.data.blank] === false;
    } catch {
      wrongInLastAttempt = false;
    }
    if (!wrongInLastAttempt) return { ok: false, error: "Avval javobni topshiring. To‘g‘ri javob faqat xato bo‘lgan joy uchun ko‘rsatiladi." };

    const variants = readAnswers(exercise.correct_answer)[p.data.sentence]?.[p.data.blank];
    if (!variants || variants.length === 0) return { ok: false, error: "Javob topilmadi." };
    return { ok: true, answer: displayVariant(variants[0]) };
  } catch {
    return { ok: false, error: "Javobni ko‘rsatib bo‘lmadi. Qayta urinib ko‘ring." };
  }
}

/* ===================== TEST (ABCD): TEKSHIRISH ===================== */

export type QuizSubmitResult =
  | {
      ok: true;
      /** savol id → talaba tanlagan variant (-1 = javob berilmagan), to'g'ri variant va to'g'rimi */
      results: Record<string, { chosen: number; correct: number; ok: boolean }>;
      correct: number;
      total: number;
      percent: number;
      passed: boolean;
      completed: boolean;
    }
  | { ok: false; error: string };

const quizSubmitSchema = z.object({
  lessonId: z.string().uuid(),
  // savol id → tanlangan variant (0..3)
  answers: z.record(z.string().uuid(), z.number().int().min(0).max(3)),
});

/**
 * Test javoblarini SERVERDA tekshiradi. To'g'ri variantlar bazada talabaga yopiq saqlanadi.
 * Tekshirilgandan keyingina (promptdagidek) har bir savolning to'g'ri varianti qaytariladi,
 * shunda noto'g'ri tanlov qizil, to'g'ri variant yashil yoritiladi.
 */
export async function submitQuiz(input: unknown): Promise<QuizSubmitResult> {
  const p = quizSubmitSchema.safeParse(input);
  if (!p.success) return { ok: false, error: "Noto‘g‘ri so‘rov." };

  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Natijani saqlash uchun tizimga kiring." };

  const userDb = await createClient();
  const { data: lesson } = await userDb.from("lessons").select("id").eq("id", p.data.lessonId).maybeSingle();
  if (!lesson) return { ok: false, error: "Dars topilmadi." };

  try {
    const db = createAdminClient();
    const { data: rows, error } = await db
      .from("exercises")
      .select("id,correct_answer")
      .eq("lesson_id", p.data.lessonId)
      .eq("exercise_type", "quiz")
      .order("order_index")
      .order("created_at");
    if (error) throw error;
    if (!rows || rows.length === 0) return { ok: false, error: "Bu darsda test topilmadi." };

    const results: Record<string, { chosen: number; correct: number; ok: boolean }> = {};
    const attempts: { user_id: string; exercise_id: string; lesson_id: string; is_correct: boolean; answer_text: string; created_at: string }[] = [];
    const batch = new Date().toISOString();
    let correct = 0;

    for (const row of rows) {
      const k = readCorrect(row.correct_answer);
      const chosen = p.data.answers[row.id] ?? -1;
      const ok = k !== -1 && chosen === k;
      if (ok) correct++;
      results[row.id] = { chosen, correct: k, ok };
      attempts.push({
        user_id: user.id,
        exercise_id: row.id,
        lesson_id: p.data.lessonId,
        is_correct: ok,
        answer_text: JSON.stringify({ c: chosen, k }),
        created_at: batch,
      });
    }

    const total = rows.length;
    const percent = percentOf(correct, total);
    const passed = percent >= PASS_PERCENT;

    const ins = await db.from("exercise_attempts").insert(attempts);
    if (ins.error) throw ins.error;
    const { completed } = await recordQuizResult(user.id, p.data.lessonId, passed, percent);

    return { ok: true, results, correct, total, percent, passed, completed };
  } catch {
    return { ok: false, error: "Tekshirib bo‘lmadi. Qayta urinib ko‘ring." };
  }
}
