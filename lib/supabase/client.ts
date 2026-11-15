import { createBrowserClient } from "@supabase/ssr";

/**
 * Brauzer uchun Supabase mijozi. Faqat OCHIQ (publishable) kalitdan foydalanadi.
 * Haqiqiy himoyani bazadagi RLS qoidalari ta'minlaydi.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
