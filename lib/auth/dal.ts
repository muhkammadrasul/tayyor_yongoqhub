import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string;
  role: "student" | "admin";
};

/**
 * Serverda joriy foydalanuvchini aniqlaydi.
 * getUser() Supabase serveriga so'rov yuboradi, shuning uchun cookie soxtalashtirilgan bo'lsa ham aldanmaydi.
 * Bu funksiya so'rovga bog'liq (cookie o'qiydi), shuning uchun <Suspense> ichida chaqirilishi kerak.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const { data: row } = await supabase.from("users").select("role").eq("id", data.user.id).maybeSingle();

  return {
    id: data.user.id,
    email: data.user.email ?? "",
    role: row?.role === "admin" ? "admin" : "student",
  };
}

/** Kirmagan bo'lsa /kirish ga yo'naltiradi (kirgandan keyin `next` ga qaytadi) */
export async function requireUser(next: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/kirish?next=${encodeURIComponent(next)}`);
  return user;
}

/** Faqat administrator uchun. Boshqalar bosh sahifaga yo'naltiriladi. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/");
  return user;
}
