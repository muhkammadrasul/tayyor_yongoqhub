import Link from "next/link";
import { CircleCheckBig, CirclePlay, CodeXml, Play } from "lucide-react";
import { btn } from "@/lib/ui";

export function PromoCards() {
  return (
    <section className="mx-auto grid w-[min(1200px,100%-40px)] gap-6 pb-20 lg:grid-cols-2">
      {/* 1-karta: video darslar */}
      <article className="relative min-h-[300px] overflow-hidden rounded-2xl border border-line bg-[var(--promo-1)] px-6 pb-[230px] pt-8 sm:px-10 sm:pb-11 sm:pt-11">
        <span className="absolute -right-[70px] -top-[34px] size-[380px] rounded-full border-[1.6px] border-dashed border-primary opacity-75" aria-hidden="true" />
        <span className="absolute right-[54px] top-8 z-20 hidden size-[54px] place-items-center rounded-full bg-primary text-on-primary shadow-glow sm:grid" aria-hidden="true">
          <CirclePlay className="size-6" />
        </span>
        <div className="relative z-20 sm:max-w-[50%]">
          <small className="block text-[15px] font-semibold text-primary-ink">Ro‘yxatdan o‘tmasdan ham</small>
          <h3 className="my-2 text-[26px] font-extrabold leading-[1.12] sm:text-[32px]">Video darslar va nazariya</h3>
          <p className="mb-6 text-[15.5px] text-fg-2">
            Har bir mavzu bo‘yicha qisqa, tushunarli video va yozma nazariya — istalgan vaqtda qayta ko‘rish mumkin.
          </p>
          <Link href="/#kurslar" className={btn("primary", "md")}>Kurslarni ko‘rish</Link>
        </div>
        <div
          className="absolute bottom-[22px] right-1/2 z-10 w-[200px] translate-x-1/2 rotate-[4deg] rounded-[14px] bg-white p-2 shadow-[0_20px_44px_rgba(11,27,63,.25)] sm:bottom-7 sm:right-[22px] sm:translate-x-0 sm:rotate-[5deg]"
          aria-hidden="true"
        >
          <div className="relative grid aspect-[16/10] place-items-center overflow-hidden rounded-[9px] bg-gradient-to-br from-navy via-[#26408f] to-[#4f6cff]">
            <span className="grid size-[46px] place-items-center rounded-full bg-primary text-navy">
              <Play className="size-5" />
            </span>
            <span className="absolute inset-x-2.5 bottom-2 h-1 rounded bg-[linear-gradient(90deg,var(--primary)_55%,rgba(255,255,255,.25)_55%)]" />
          </div>
          <div className="mx-1 mb-0.5 mt-2.5 h-[7px] rounded bg-[#e3e7f2]" />
          <div className="mx-1 mt-2 h-[7px] w-3/5 rounded bg-[#e3e7f2]" />
        </div>
      </article>

      {/* 2-karta: amaliy mashqlar */}
      <article className="relative min-h-[300px] overflow-hidden rounded-2xl border border-line bg-[var(--promo-2)] px-6 pb-[230px] pt-8 sm:px-10 sm:pb-11 sm:pt-11">
        <span className="absolute -right-[70px] -top-[34px] size-[380px] rounded-full border-[1.6px] border-dashed border-primary opacity-75" aria-hidden="true" />
        <span className="absolute right-[54px] top-8 z-20 hidden size-[54px] place-items-center rounded-full bg-primary text-on-primary shadow-glow sm:grid" aria-hidden="true">
          <CodeXml className="size-6" />
        </span>
        <div className="relative z-20 sm:max-w-[50%]">
          <small className="block text-[15px] font-semibold text-primary-ink">Bilimingizni sinab ko‘ring</small>
          <h3 className="my-2 text-[26px] font-extrabold leading-[1.12] sm:text-[32px]">Amaliy mashqlar</h3>
          <p className="mb-6 text-[15.5px] text-fg-2">
            Test, bo‘sh joyni to‘ldirish va brauzerning o‘zida C++ kod yozish. Xatolar o‘zbek tilida tushuntiriladi.
          </p>
          <Link href="/#kurslar" className={btn("primary", "md")}>Mashq yechib ko‘rish</Link>
        </div>
        <div
          className="absolute bottom-[22px] right-1/2 z-10 w-[200px] translate-x-1/2 -rotate-[3deg] rounded-[14px] bg-white p-2 shadow-[0_20px_44px_rgba(11,27,63,.25)] sm:bottom-7 sm:right-[22px] sm:translate-x-0 sm:-rotate-[4deg]"
          aria-hidden="true"
        >
          <div className="rounded-[9px] bg-[#0b1733] px-3 pb-2.5 pt-3 font-mono text-[11.5px] font-semibold leading-[1.7] text-[#dbe7ff]">
            <span className="text-[#c792ea]">int</span> <span className="text-[#82aaff]">main</span>() {"{"}
            <br />
            &nbsp;&nbsp;cout &lt;&lt; <span className="text-[#a5e3a0]">&quot;Salom!&quot;</span>;
            <br />
            &nbsp;&nbsp;<span className="text-[#c792ea]">return</span> 0;
            <br />
            {"}"}
          </div>
          <div className="mx-1 mb-0.5 mt-2 flex items-center gap-1.5 text-[11.5px] font-bold text-[#15803d]">
            <CircleCheckBig className="size-3.5" /> Natija to‘g‘ri
          </div>
        </div>
      </article>
    </section>
  );
}
