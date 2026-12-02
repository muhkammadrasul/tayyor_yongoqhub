import { cacheLife } from "next/cache";
import Link from "next/link";
import { PenLine, Phone } from "lucide-react";
import { Logo } from "@/components/ui/logo";

// py-2: barmoq bilan bosish uchun qulay balandlik (≈36px)
const link = "inline-flex items-center gap-2 py-2 text-sm text-[#c9d2ee] transition-colors hover:text-[#ffd34d]";

/** Joriy yil. Next.js 16 da `new Date()` to'g'ridan-to'g'ri ishlatilmaydi, shuning uchun keshlanadi. */
async function getYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await getYear();
  return (
    <footer className="mt-auto bg-[#081231] text-[#d5dcf2]">
      <div className="mx-auto grid w-[min(1200px,100%-40px)] gap-10 py-14 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <Logo onDark />
          <p className="mt-3.5 max-w-[340px] text-sm text-[#9aa7cc]">
            Zamonaviy kasblar va xorijiy tillarni qiziqarli, sodda va interaktiv usulda o‘rganish uchun bepul ta’lim platformasi.
          </p>
        </div>
        <div>
          <h4 className="mb-3.5 text-sm font-bold text-white">Platforma</h4>
          <div className="grid gap-2.5">
            <Link href="/#kurslar" className={link}>Kurslar</Link>
            <Link href="/#biz-haqimizda" className={link}>Biz haqimizda</Link>
            <Link href="/#qanday-ishlaydi" className={link}>Qanday ishlaydi</Link>
            <Link href="/#savollar" className={link}>Savol-javob</Link>
          </div>
        </div>
        <div>
          <h4 className="mb-3.5 text-sm font-bold text-white">Aloqa</h4>
          <div className="grid gap-2.5">
            <a href="tel:+998505004425" className={link}>
              <Phone className="size-4" /> +998 50 500 44 25
            </a>
            <span className={link}>
              <PenLine className="size-4" /> Muallif: Botiroff
            </span>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex w-[min(1200px,100%-40px)] flex-wrap justify-between gap-3 py-[18px] text-[13px] text-[#8e9bc4]">
          <span>© {year} Yong‘oq Hub. Barcha huquqlar himoyalangan.</span>
          <span>Bilim — kelajak poydevori.</span>
        </div>
      </div>
    </footer>
  );
}
