/**
 * `next` (kirishdan keyin qaytiladigan manzil) faqat SAYT ICHIDAGI yo'l bo'lishi kerak.
 * Aks holda tashqi saytga yo'naltirish (open redirect) hujumi mumkin.
 */
export function safeNext(value: string | null | undefined, fallback = "/"): string {
  if (!value) return fallback;
  // "/" bilan boshlansin, lekin "//evil.com" yoki "/\evil.com" bo'lmasin
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (/[\r\n]/.test(value)) return fallback;
  return value;
}

/** Faqat tizimga kirgan foydalanuvchi ko'ra oladigan sahifalar */
export const PROTECTED_PATHS = ["/profil"];

/** Admin panel yo'li. Mehmonlar uchun yashirin: ular bosh sahifaga yo'naltiriladi. */
export const ADMIN_PATH = "/admin-panel";

/** Tizimga kirgan foydalanuvchiga ko'rsatilmaydigan sahifalar (ular profilga yo'naltiriladi) */
export const GUEST_ONLY_PATHS = ["/kirish", "/royxatdan-otish"];
