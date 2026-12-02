import {
  ArrowRight, Bot, ChartNoAxesColumnIncreasing, ChevronDown, CirclePlay, CodeXml, Gift,
  HeartHandshake, Languages, ListChecks, MapPin, MousePointerClick, PenLine, Phone, Smartphone,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { GuestOnly } from "@/components/auth/guest-only";
import { btn } from "@/lib/ui";

function Heading({ title, sub, id }: { title: React.ReactNode; sub?: string; id?: string }) {
  return (
    <div className="mb-10 text-center" id={id}>
      <h2 className="text-[clamp(30px,3.8vw,44px)] font-extrabold leading-[1.15] tracking-[-0.035em]">{title}</h2>
      {sub && <p className="mx-auto mt-[18px] max-w-[640px] text-[17px] text-fg-2">{sub}</p>}
    </div>
  );
}

const iconBox = "grid size-11 place-items-center rounded-[13px] bg-primary-soft text-primary-ink";
const wrap = "mx-auto w-[min(1200px,100%-40px)]";

/* ---------- Biz haqimizda ---------- */
export function AboutSection() {
  const values: [LucideIcon, string, string][] = [
    [Gift, "To‘liq bepul", "Hech qanday to‘lov yoki yashirin obuna yo‘q."],
    [Languages, "Ona tilida", "Darslar, xabarlar va xato izohlari o‘zbek tilida."],
    [MousePointerClick, "Amaliyotga yo‘naltirilgan", "Har bir darsdan keyin test va kod mashqlari."],
    [MapPin, "Istalgan joydan", "Telefon, planshet yoki kompyuterdan o‘rganing."],
  ];
  return (
    <section id="biz-haqimizda" className="border-y border-line bg-bg-soft py-[84px]">
      <div className={`${wrap} grid items-center gap-14 lg:grid-cols-2`}>
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1.5 text-sm font-semibold text-primary-ink">
            <HeartHandshake className="size-4" /> Biz haqimizda
          </span>
          <h2 className="mb-5 mt-[18px] text-[clamp(30px,3.8vw,44px)] font-extrabold leading-[1.15] tracking-[-0.035em]">
            Bilim hamma uchun <span className="squiggle">ochiq</span> bo‘lishi kerak
          </h2>
          <p className="mb-4 text-base text-fg-2">
            Yong‘oq Hub — O‘zbekiston bo‘ylab zamonaviy kasblar va xorijiy tillarni o‘rganmoqchi bo‘lgan har bir inson uchun
            yaratilgan bepul ta’lim platformasi.
          </p>
          <p className="mb-4 text-base text-fg-2">
            Har bir dars video, qisqa nazariya va amaliy mashqlardan iborat. Siz o‘rganganingizni darhol sinab ko‘rasiz,
            xatolaringizni esa tushunarli o‘zbek tilida tahlil qilib olasiz.
          </p>
          <div className="mt-6 rounded-2xl border border-line border-l-4 border-l-primary bg-surface px-6 py-[22px]">
            <small className="mb-2 block text-xs font-extrabold uppercase tracking-[.08em] text-primary-ink">Bizning maqsadimiz</small>
            <p className="text-base font-semibold leading-relaxed">
              Har bir insonga zamonaviy kasblar va xorijiy tillarni qiziqarli, sodda va interaktiv usulda masofadan o‘rgatish.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {values.map(([Icon, title, text], i) => (
            <div key={title} className={`rounded-2xl border border-line bg-surface p-[22px] ${i % 2 === 1 ? "sm:translate-y-7" : ""}`}>
              <div className={`${iconBox} mb-3.5 size-11`}><Icon className="size-[21px]" /></div>
              <h3 className="mb-1.5 text-base font-bold">{title}</h3>
              <p className="text-sm text-fg-2">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Qanday ishlaydi ---------- */
export function StepsSection() {
  const steps = [
    ["Kursni tanlang", "Katalogdan qiziqishingizga mos yo‘nalishni toping. Ko‘rish uchun ro‘yxatdan o‘tish shart emas."],
    ["Video va nazariya", "Video darsni tomosha qiling, qisqa nazariyani o‘qing va qo‘shimcha fayllarni yuklab oling."],
    ["Mashqlarni yeching", "Test, bo‘sh joyni to‘ldirish va brauzerning o‘zida C++ kod yozish mashqlari."],
    ["Natijani kuzating", "Progressingiz hisobingizda saqlanadi — istalgan qurilmadan davom ettiring."],
  ];
  return (
    <section id="qanday-ishlaydi" className="py-[84px]">
      <div className={wrap}>
        <Heading
          title={<>O‘rganish to‘rt oddiy <span className="squiggle">qadamda</span></>}
          sub="Murakkab jarayonlar yo‘q — kursni tanlang va bugunoq boshlang."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, text], i) => (
            <div key={title} className="rounded-2xl border border-line bg-surface px-[22px] py-[26px]">
              <div className="mb-[18px] grid size-10 place-items-center rounded-xl bg-primary text-[15px] font-extrabold text-on-primary shadow-glow">{i + 1}</div>
              <h3 className="mb-2 text-base font-bold">{title}</h3>
              <p className="text-sm text-fg-2">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Afzalliklar ---------- */
export function FeaturesSection() {
  const items: [LucideIcon, string, string][] = [
    [CirclePlay, "Video darslar", "Har bir mavzu bo‘yicha qisqa va tushunarli video darslar — istalgan vaqtda qayta ko‘ring."],
    [ListChecks, "Darhol tekshiruv", "Test javoblari bir bosishda tekshiriladi: to‘g‘ri javoblar yashil, xatolar qizil rangda ko‘rinadi."],
    [CodeXml, "Brauzerda C++", "Hech narsa o‘rnatmasdan kod yozing va ishga tushiring. Natija darhol ekranda."],
    [Bot, "AI yordamchi", "Kompilyator xatolarini sun’iy intellekt sodda o‘zbek tilida tushuntiradi va yo‘l ko‘rsatadi."],
    [ChartNoAxesColumnIncreasing, "Shaxsiy statistika", "Yakunlangan darslar, test aniqligi va mashqlar tarixi profilingizda."],
    [Smartphone, "Har qanday qurilmada", "Sayt telefon, planshet va kompyuter ekraniga to‘liq moslashadi."],
  ];
  return (
    <section id="afzalliklar" className="border-y border-line bg-bg-soft py-[84px]">
      <div className={wrap}>
        <Heading
          title={<>Platforma <span className="squiggle">afzalliklari</span></>}
          sub="O‘rganish uchun kerak bo‘lgan hamma narsa bir joyda."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(([Icon, title, text]) => (
            <div key={title} className="group rounded-2xl border border-line bg-surface p-[26px] transition-all duration-200 hover:-translate-y-1 hover:border-line-strong hover:shadow-pop">
              <div className={`${iconBox} mb-[18px] transition-colors group-hover:bg-primary group-hover:text-on-primary`}><Icon className="size-[21px]" /></div>
              <h3 className="mb-2 text-[17px] font-bold">{title}</h3>
              <p className="text-sm text-fg-2">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Savol-javob ---------- */
const faq: [string, string][] = [
  ["Platformadan foydalanish haqiqatan ham bepulmi?", "Ha. Barcha kurslar, video darslar va mashqlar to‘liq bepul. Hech qanday to‘lov yoki obuna talab qilinmaydi."],
  ["Darslarni ko‘rish uchun ro‘yxatdan o‘tishim kerakmi?", "Yo‘q. Kurslar, nazariya va videolarni mehmon sifatida ko‘rishingiz mumkin. Mashqlarni yechish, C++ kodini ishga tushirish va progressni saqlash uchun hisobga kirish kerak."],
  ["Kompyuterimga biror dastur o‘rnatishim kerakmi?", "Shart emas. C++ kodlari platformaning o‘zida yoziladi va server tomonida ishga tushiriladi. Faqat brauzer va internet kifoya."],
  ["Kodimda xato bo‘lsa, nima qilaman?", "Kompilyator xatosi qaysi qatorda ekanini o‘zbek tilida ko‘rsatadi. Qo‘shimcha ravishda AI yordamchi xatoning sababini va uni qanday tuzatishni tushuntirib beradi."],
  ["Google hisobi orqali kirsam bo‘ladimi?", "Ha. Google orqali yoki email va parol bilan kirishingiz mumkin. Bir xil email bilan kirsangiz, ikkalasi bitta hisobga bog‘lanadi."],
  ["Telefonda o‘qish qulaymi?", "Ha. Platforma telefon, planshet va kompyuterga moslashgan. Progressingiz barcha qurilmalarda bir xil saqlanadi."],
];

export function FaqSection() {
  return (
    <section id="savollar" className="py-[84px]">
      <div className={wrap}>
        <Heading title={<>Ko‘p beriladigan <span className="squiggle">savollar</span></>} />
        <div className="mx-auto grid max-w-[780px] gap-3">
          {faq.map(([q, a], i) => (
            <details key={q} open={i === 0} className="group rounded-[14px] border border-line bg-surface transition-colors open:border-line-strong">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-[18px] text-[15px] font-bold [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown className="size-[18px] shrink-0 text-fg-2 transition-transform group-open:rotate-180 group-open:text-primary-ink" />
              </summary>
              <p className="px-5 pb-[18px] text-[15px] text-fg-2">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Aloqa ---------- */
export function ContactSection() {
  return (
    <section id="aloqa" className="pb-[84px] pt-5">
      <div className={wrap}>
        <div className="relative grid items-center gap-8 overflow-hidden rounded-[26px] bg-gradient-to-br from-[#0a1737] via-[#12276a] to-[#1a3a8f] p-7 text-white sm:p-11 lg:grid-cols-[1.2fr_1fr]">
          <span className="absolute -right-20 -top-20 size-80 rounded-full border border-white/10 shadow-[0_0_0_40px_rgba(255,255,255,.03),0_0_0_80px_rgba(255,255,255,.02)]" aria-hidden="true" />
          <div className="relative">
            <h2 className="mb-3 text-[clamp(26px,3vw,36px)] font-extrabold tracking-[-0.03em]">Savolingiz bormi? Biz bilan bog‘laning</h2>
            <p className="text-base text-white/80">
              Platforma, kurslar yoki hamkorlik bo‘yicha savollaringiz bo‘lsa, rasmiy raqam orqali murojaat qiling.
            </p>
            <GuestOnly>
              <div className="mt-6">
                <Link href="/royxatdan-otish" className={btn("primary", "lg")}>
                  Bepul boshlash <ArrowRight className="size-[18px]" />
                </Link>
              </div>
            </GuestOnly>
          </div>
          <div className="relative grid gap-3">
            <a href="tel:+998505004425" className="flex items-center gap-3.5 rounded-[14px] border border-white/15 bg-white/10 px-[18px] py-4 transition-colors hover:bg-white/15">
              <span className="grid size-[42px] place-items-center rounded-xl bg-primary/20 text-[#ffd34d]"><Phone className="size-[19px]" /></span>
              <div>
                <small className="block text-xs font-medium text-white/70">Rasmiy aloqa</small>
                <b className="text-[17px]">+998 50 500 44 25</b>
              </div>
            </a>
            <div className="flex items-center gap-3.5 rounded-[14px] border border-white/15 bg-white/10 px-[18px] py-4">
              <span className="grid size-[42px] place-items-center rounded-xl bg-primary/20 text-[#ffd34d]"><PenLine className="size-[19px]" /></span>
              <div>
                <small className="block text-xs font-medium text-white/70">Muallif</small>
                <b className="text-[17px]">Botiroff</b>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
