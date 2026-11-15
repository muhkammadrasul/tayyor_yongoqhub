import { createClient } from "@/lib/supabase/client";
import { safeNext } from "@/lib/auth/paths";

/** Supabase xatolarini tushunarli o'zbek tiliga o'giradi */
export function authErrorMessage(message: string | undefined | null): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login credentials")) return "Email yoki parol noto‘g‘ri.";
  if (m.includes("email not confirmed")) return "Emailingiz hali tasdiqlanmagan. Pochtangizdagi havolani bosing.";
  if (m.includes("already registered") || m.includes("already been registered")) {
    return "Bu email bilan hisob mavjud. «Kirish» bo‘limidan kiring.";
  }
  if (m.includes("password should be at least") || m.includes("weak password")) {
    return "Parol juda oddiy. Kamida 8 ta belgi, harf va raqam ishlating.";
  }
  if (m.includes("rate limit") || m.includes("too many") || m.includes("security purposes")) {
    return "Juda ko‘p urinish bo‘ldi. Birozdan keyin qayta urinib ko‘ring.";
  }
  if (m.includes("provider is not enabled") || m.includes("unsupported provider")) {
    return "Google orqali kirish hali yoqilmagan. Hozircha email bilan kiring.";
  }
  if (m.includes("invalid email") || m.includes("unable to validate email")) return "Email manzili noto‘g‘ri.";
  if (m.includes("network") || m.includes("fetch")) return "Internet aloqasi yo‘q yoki server javob bermadi. Qayta urinib ko‘ring.";
  return "Xatolik yuz berdi. Qayta urinib ko‘ring.";
}

/** Sahifadagi `?xato=` kodini tushunarli matnga o'giradi */
export function callbackErrorMessage(code: string | null): string | null {
  if (!code) return null;
  if (code === "havola") return "Havola eskirgan yoki allaqachon ishlatilgan. Qaytadan kiring.";
  if (code === "provayder") return "Google orqali kirish bekor qilindi yoki amalga oshmadi. Qayta urinib ko‘ring.";
  return "Kirishda xatolik yuz berdi. Qayta urinib ko‘ring.";
}

/** Brauzerdan Google OAuth ni boshlaydi. Kirgandan keyin foydalanuvchi `next` ga qaytadi. */
export async function signInWithGoogle(next = "/profil") {
  // Google yoqilmagan bo'lsa, Supabase brauzerda xom JSON xato sahifasini ochadi.
  // Buning oldini olish uchun avval ochiq sozlamalar so'raladi.
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
    });
    if (res.ok) {
      const settings = (await res.json()) as { external?: { google?: boolean } };
      if (!settings.external?.google) return { error: authErrorMessage("provider is not enabled") };
    }
  } catch {
    return { error: authErrorMessage("network") };
  }

  const supabase = createClient();
  const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext(next, "/profil"))}`;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  return { error: error ? authErrorMessage(error.message) : null };
}
