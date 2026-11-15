import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

type Admin = ReturnType<typeof createAdminClient>;

/**
 * Darsning "Dars ko'rildi" (yakunlangan) holatini hisoblaydi.
 *
 * Qoida:
 *  - darsda mashq bo'lsa: dars mashqlar muvaffaqiyatli bajarilganda yakunlanadi
 *    (bo'sh joy mashqlari uchun kamida PASS_PERCENT foiz to'g'ri). Video belgisi hisobga olinmaydi;
 *  - darsda mashq bo'lmasa: «Videoni ko'rdim» belgisi yetarli.
 */
async function writeProgress(
  db: Admin,
  userId: string,
  lessonId: string,
  change: { videoWatched?: boolean; blankPassed?: boolean; quiz?: { passed: boolean; score: number } },
) {
  const [{ data: exercises }, { data: prev }] = await Promise.all([
    db.from("exercises").select("exercise_type").eq("lesson_id", lessonId),
    db
      .from("user_progress")
      .select("video_watched,quiz_done,blank_passed,cpp_passed,completed_at")
      .eq("user_id", userId)
      .eq("lesson_id", lessonId)
      .maybeSingle(),
  ]);

  const types = new Set((exercises ?? []).map((e) => e.exercise_type as string));
  const watched = change.videoWatched ?? !!prev?.video_watched;
  // Bir marta muvaffaqiyatli topshirilgan mashq keyingi (pastroq) urinish bilan bekor bo'lmaydi
  const blankPassed = change.blankPassed === undefined ? !!prev?.blank_passed : !!prev?.blank_passed || change.blankPassed;

  const quizDone = change.quiz ? !!prev?.quiz_done || change.quiz.passed : !!prev?.quiz_done;

  const exercisesDone =
    (!types.has("quiz") || quizDone) && (!types.has("fill_blank") || blankPassed) && (!types.has("cpp_code") || !!prev?.cpp_passed);
  const completed = types.size > 0 ? exercisesDone : watched;

  const { error } = await db.from("user_progress").upsert(
    {
      user_id: userId,
      lesson_id: lessonId,
      video_watched: watched,
      blank_passed: blankPassed,
      quiz_done: quizDone,
      ...(change.quiz ? { quiz_score: change.quiz.score } : {}),
      is_completed: completed,
      completed_at: completed ? (prev?.completed_at ?? new Date().toISOString()) : null,
    },
    { onConflict: "user_id,lesson_id" },
  );
  if (error) throw new Error(error.message);
  return { completed };
}

/**
 * Talabaning video ko'rganlik holatini yozadi.
 * Yozish faqat serverda (service_role) bajariladi, shuning uchun talaba brauzer orqali o'ziga
 * "yakunlandi" yozib qo'ya olmaydi. Chaqiruvchi foydalanuvchini va dars mavjudligini AVVAL tekshirgan bo'lishi shart.
 */
export function recordVideoWatched(userId: string, lessonId: string, watched: boolean) {
  return writeProgress(createAdminClient(), userId, lessonId, { videoWatched: watched });
}

/** Bo'sh joy mashqlari natijasini yozadi (serverda hisoblangan `passed` bilan). */
export function recordBlankResult(userId: string, lessonId: string, passed: boolean) {
  return writeProgress(createAdminClient(), userId, lessonId, { blankPassed: passed });
}

/** Test (ABCD) natijasini yozadi: serverda hisoblangan o'tgan/o'tmaganligi va foiz (0-100). */
export function recordQuizResult(userId: string, lessonId: string, passed: boolean, score: number) {
  return writeProgress(createAdminClient(), userId, lessonId, { quiz: { passed, score } });
}
