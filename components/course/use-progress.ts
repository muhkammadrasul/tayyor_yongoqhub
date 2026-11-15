"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { createClient } from "@/lib/supabase/client";

export type LessonProgress = { video: boolean; done: boolean };

/** Boshqa komponent progressni o'zgartirganda shu hodisani yuboradi, ro'yxat yangilanadi */
export const PROGRESS_EVENT = "yh-progress";

/**
 * Tizimga kirgan talabaning shu darslar bo'yicha progressi (RLS: faqat o'zinikini o'qiydi).
 * Mehmon uchun bo'sh obyekt qaytadi.
 */
export function useProgress(lessonIds: string[]) {
  const { user } = useAuth();
  const [rows, setRows] = useState<Record<string, LessonProgress>>({});
  const [tick, setTick] = useState(0);
  const idsKey = lessonIds.join(",");

  useEffect(() => {
    const onChange = () => setTick((t) => t + 1);
    window.addEventListener(PROGRESS_EVENT, onChange);
    return () => window.removeEventListener(PROGRESS_EVENT, onChange);
  }, []);

  useEffect(() => {
    if (!user || !idsKey) return;
    let on = true;
    createClient()
      .from("user_progress")
      .select("lesson_id,video_watched,is_completed")
      // Administrator hamma talabalar progressini o'qiy oladi, shuning uchun faqat O'ZINIKI so'raladi
      .eq("user_id", user.id)
      .in("lesson_id", idsKey.split(","))
      .then(({ data }) => {
        if (!on) return;
        setRows(Object.fromEntries((data ?? []).map((r) => [r.lesson_id as string, { video: !!r.video_watched, done: !!r.is_completed }])));
      });
    return () => {
      on = false;
    };
  }, [user, idsKey, tick]);

  return user ? rows : {};
}
