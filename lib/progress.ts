import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Talabaning video ko'rganlik holatini yozadi va darsning "Dars ko'rildi" (yakunlangan) holatini qayta hisoblaydi.
 *
 * Qoida: dars yakunlanadi, agar video ko'rilgan bo'lsa VA darsda bor har bir mashq turi
 * (test, bo'sh joy, C++) bajarilgan bo'lsa. Darsda mashq yo'q bo'lsa, video ko'rilishining o'zi yetadi.
 *
 * Yozish faqat serverda (service_role) bajariladi, shuning uchun talaba brauzer orqali o'ziga
 * "yakunlandi" yozib qo'ya olmaydi. Chaqiruvchi foydalanuvchini va dars mavjudligini AVVAL tekshirgan bo'lishi shart.
 */
export async function recordVideoWatched(userId: string, lessonId: string, watched: boolean) {
  const db = createAdminClient();

  const [{ data: exercises }, { data: prev }] = await Promise.all([
    db.from("exercises").select("exercise_type").eq("lesson_id", lessonId),
    db.from("user_progress").select("quiz_done,blank_passed,cpp_passed,completed_at").eq("user_id", userId).eq("lesson_id", lessonId).maybeSingle(),
  ]);

  const types = new Set((exercises ?? []).map((e) => e.exercise_type as string));
  const exercisesDone =
    (!types.has("quiz") || !!prev?.quiz_done) &&
    (!types.has("fill_blank") || !!prev?.blank_passed) &&
    (!types.has("cpp_code") || !!prev?.cpp_passed);

  const completed = watched && exercisesDone;

  const { error } = await db.from("user_progress").upsert(
    {
      user_id: userId,
      lesson_id: lessonId,
      video_watched: watched,
      is_completed: completed,
      completed_at: completed ? (prev?.completed_at ?? new Date().toISOString()) : null,
    },
    { onConflict: "user_id,lesson_id" },
  );
  if (error) throw new Error(error.message);
  return { completed };
}
