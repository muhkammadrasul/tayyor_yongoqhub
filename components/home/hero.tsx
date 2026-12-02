import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Terminal, Zap } from "lucide-react";
import { GuestOnly } from "@/components/auth/guest-only";
import { btn } from "@/lib/ui";

const HERO_PHOTO =
  "https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=900&q=78";

export function Hero({ studentCount }: { studentCount: number }) {
  return (
    <section className="relative overflow-hidden pb-28 pt-10 md:pt-14 md:pb-32" style={{ background: "var(--hero-bg)" }}>
      {/* Pastdagi egri chiziq */}
      <div
        className="absolute -inset-x-[12%] -bottom-px h-24 bg-bg"
        style={{ borderRadius: "50% 50% 0 0 / 100% 100% 0 0" }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-[min(1200px,100%-40px)] items-center gap-8 lg:min-h-[520px] lg:grid-cols-[1.02fr_.98fr]">
        <div className="relative">
          <span
            className="absolute -left-7 top-48 hidden h-[120px] w-[92px] opacity-65 xl:block"
            style={{ background: "radial-gradient(circle, #ffb020 2.4px, transparent 3px) 0 0 / 15px 15px" }}
            aria-hidden="true"
          />
          <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1.5 text-sm font-semibold text-primary-ink dark:text-primary-ink">
            <Zap className="size-4 text-[#f5a300]" /> Bepul · O‘zbek tilida · Interaktiv
          </span>
          <h1 className="my-5 text-[clamp(40px,5.6vw,70px)] font-extrabold leading-[1.05] tracking-[-0.04em]">
            Zamonaviy kasblar va <span className="squiggle">xorijiy tillarni</span> biz bilan o‘rganing
          </h1>
          <p className="max-w-[540px] text-lg leading-relaxed text-fg-2">
            Yong‘oq Hub — har bir inson qiziqarli, sodda va interaktiv usulda masofadan bilim olishi uchun yaratilgan erkin
            maydon.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/#kurslar" className={btn("primary", "lg", "max-sm:flex-1")}>
              Kurslarni ko‘rish <ArrowRight className="size-[18px]" />
            </Link>
            <GuestOnly>
              <Link href="/royxatdan-otish" className={btn("outline", "lg", "max-sm:flex-1")}>
                Bepul ro‘yxatdan o‘tish
              </Link>
            </GuestOnly>
          </div>
          <p className="mt-5 text-[15px] text-muted">
            <b className="font-bold text-primary-ink">Ta’limni boshlang,</b> yorqin kelajak uchun — ro‘yxatdan o‘tmasdan ham ko‘rishingiz mumkin
          </p>
        </div>

        {/* O'ng tomon: surat va bezaklar */}
        <div className="relative mx-auto h-[420px] w-full max-w-[520px] sm:h-[480px] lg:mx-0 lg:h-[540px] lg:max-w-none" aria-hidden="true">
          <div className="absolute right-0 top-8 size-[320px] rounded-full bg-primary-soft sm:size-[380px] lg:right-[2%] lg:size-[440px]" />
          <div
            className="absolute right-0 top-8 size-[320px] rounded-full opacity-70 sm:size-[380px] lg:right-[2%] lg:size-[440px]"
            style={{
              background: "repeating-linear-gradient(135deg, var(--primary) 0 11px, transparent 11px 25px)",
              WebkitMaskImage: "linear-gradient(135deg, #000 0%, #000 24%, transparent 42%)",
              maskImage: "linear-gradient(135deg, #000 0%, #000 24%, transparent 42%)",
            }}
          />
          <span className="absolute left-[26%] top-0 z-20 size-[22px] rotate-[9deg] bg-[#ff2e5b] lg:left-[32%]" />
          <svg
            className="absolute right-0 top-1 z-20 w-16 text-[#6b78ff] lg:w-24"
            viewBox="0 0 92 22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
          >
            <path d="M2 12l8-8 8 14 8-14 8 14 8-14 8 14 8-14 8 14 8-6" />
            <path d="M2 20l8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-6" opacity=".55" />
          </svg>
          <span
            className="absolute -right-1.5 top-36 h-[120px] w-[110px] opacity-80"
            style={{ background: "radial-gradient(circle, #22b8a6 2.3px, transparent 3px) 0 0 / 15px 15px" }}
          />

          <div className="absolute bottom-6 right-[8%] z-10 h-[350px] w-[260px] overflow-hidden rounded-t-[130px] rounded-b-[22px] bg-gradient-to-br from-[#1b2f6b] to-navy shadow-pop sm:h-[410px] sm:w-[310px] sm:rounded-t-[160px] lg:h-[470px] lg:w-[360px] lg:rounded-t-[190px] lg:rounded-b-[26px]">
            <Image
              src={HERO_PHOTO}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 360px, 310px"
              className="object-cover [object-position:38%_30%]"
            />
          </div>

          <div className="absolute left-0 top-44 z-30 w-[168px] rounded-[18px] border border-line bg-surface p-3.5 text-center shadow-pop sm:top-48 sm:w-[190px] lg:left-[2%] lg:top-52 lg:w-[214px] lg:p-[18px]">
            {studentCount > 0 ? (
              <>
                <div className="mb-3 flex justify-center">
                  {["bg-[#5b6cff]", "bg-[#16a085]", "bg-[#e8590c]", "bg-[#8e44ad]"].map((bg, i) => (
                    <span key={bg} className={`${bg} ${i ? "-ml-2.5" : ""} grid size-[38px] place-items-center rounded-full border-[3px] border-surface text-[13px] font-bold text-white`}>
                      {"ADMJ"[i]}
                    </span>
                  ))}
                  <span className="-ml-2.5 grid size-[38px] place-items-center rounded-full border-[3px] border-surface bg-primary text-[13px] font-bold text-on-primary">+</span>
                </div>
                <b className="block text-2xl font-extrabold leading-tight tracking-tight lg:text-[28px]">{studentCount}+</b>
                <small className="mt-1 block text-sm text-muted">Ro‘yxatdan o‘tgan talabalar</small>
              </>
            ) : (
              <>
                <b className="block text-3xl font-extrabold leading-tight tracking-tight">100%</b>
                <small className="mt-1 block text-sm text-muted">Bepul ta’lim</small>
              </>
            )}
          </div>

          <div className="absolute bottom-16 right-0 z-30 hidden animate-[float_6s_ease-in-out_infinite] items-center gap-2.5 rounded-[14px] border border-line bg-surface px-4 py-3 text-sm font-semibold shadow-card md:flex">
            <span className="grid size-[34px] place-items-center rounded-[10px] bg-success-soft text-success">
              <Terminal className="size-[17px]" />
            </span>
            <div>
              Kod muvaffaqiyatli bajarildi
              <small className="block text-xs font-medium text-muted">Natija: Salom, Dunyo!</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
