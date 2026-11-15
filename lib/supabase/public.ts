import { createClient } from "@supabase/supabase-js";

/**
 * Cookie'siz, faqat OCHIQ kalitli mijoz. Hamma uchun ochiq (nashr qilingan) ma'lumotni o'qiydi.
 * `use cache` ichida ishlatish mumkin, chunki so'rovga (cookie) bog'liq emas.
 */
export function createPublicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
