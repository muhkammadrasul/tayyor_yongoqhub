import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

/**
 * Server komponentlari, server amallari va route handler'lar uchun Supabase mijozi.
 * Foydalanuvchi sessiyasi cookie'lardan o'qiladi, shuning uchun RLS shu foydalanuvchi nomidan ishlaydi.
 * Har bir so'rov uchun YANGI mijoz yaratiladi (umumiy o'zgaruvchida saqlamang).
 */
export async function createClient() {
  // Supabase sessiya tokeni muddatini joriy vaqt bilan solishtiradi (Date.now). Next.js 16 buni sahifani
  // oldindan tayyorlash paytida ishlatishga ruxsat bermaydi, shuning uchun uni haqiqiy so'rov vaqtiga kechiktiramiz.
  await connection();
  const cookieStore = await cookies();

  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server komponentidan chaqirilsa cookie yozib bo'lmaydi.
          // Sessiyani proxy.ts yangilaydi, shuning uchun bu xato xavfsiz.
        }
      },
    },
  });
}
