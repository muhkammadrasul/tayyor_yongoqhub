"use server";

import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/dal";
import { recordVideoWatched } from "@/lib/progress";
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
