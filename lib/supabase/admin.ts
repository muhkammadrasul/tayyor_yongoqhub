import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * MAXFIY mijoz (service role). RLS qoidalarini aylanib o'tadi, shuning uchun:
 *  - faqat serverda ishlatiladi (`server-only` brauzerga chiqishiga yo'l qo'ymaydi);
 *  - ishlatishdan OLDIN har doim foydalanuvchining huquqi serverda tekshiriladi;
 *  - to'g'ri javoblarni tekshirish, progress yozish va admin amallari uchun.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY yoki NEXT_PUBLIC_SUPABASE_URL .env.local da topilmadi");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
