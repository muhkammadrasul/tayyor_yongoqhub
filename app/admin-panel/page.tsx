import Link from "next/link";
import { ArrowRight, BookOpen, CircleCheck, Layers, Tags, Users } from "lucide-react";
import { Card, PageHead } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import { btn } from "@/lib/ui";

// Admin sahifalari to'liq sessiyaga bog'liq: serverda tayyorlanib ochiladi (Next.js 16 "bloklanuvchi marshrut")
export const instant = false;

export default async function AdminHomePage() {
  const db = await createClient();
  const count = (table: string, filter?: [string, string]) => {
    let q = db.from(table).select("id", { count: "exact", head: true });
    if (filter) q = q.eq(filter[0], filter[1]);
    return q.then((r) => r.count ?? 0);
  };

  const [categories, courses, publishedCourses, lessons, publishedLessons, students] = await Promise.all([
    count("categories"),
    count("courses"),
    count("courses", ["status", "published"]),
    count("lessons"),
    count("lessons", ["status", "published"]),
    count("users", ["role", "student"]),
  ]);

  const steps = [
    { done: categories > 0, text: "Yo‘nalish yarating (masalan, «Dasturlash»)", href: "/admin-panel/yonalishlar" },
    { done: courses > 0, text: "Birinchi kursni yarating", href: "/admin-panel/kurslar" },
    { done: lessons > 0, text: "Kursga daraja va dars qo‘shing", href: "/admin-panel/kurslar" },
    { done: publishedCourses > 0 && publishedLessons > 0, text: "Kurs va darsni nashr qiling", href: "/admin-panel/kurslar" },
  ];

  // Darslar kurs ichida boshqariladi, shuning uchun "Darslar" kartasi kurslar ro'yxatiga olib boradi.
  const stats: { icon: typeof Tags; label: string; value: number; hint?: string; href?: string }[] = [
    { icon: Tags, label: "Yo‘nalishlar", value: categories, href: "/admin-panel/yonalishlar" },
    { icon: Layers, label: "Kurslar", value: courses, hint: `${publishedCourses} tasi nashrda`, href: "/admin-panel/kurslar" },
    { icon: BookOpen, label: "Darslar", value: lessons, hint: `${publishedLessons} tasi nashrda`, href: "/admin-panel/kurslar" },
    { icon: Users, label: "Talabalar", value: students, hint: "ro‘yxatdan o‘tganlar", href: "/admin-panel/talabalar" },
  ];

  return (
    <>
      <PageHead
        title="Xush kelibsiz!"
        subtitle="Platforma kontentini shu yerdan boshqarasiz."
        actions={
          <Link href="/admin-panel/kurslar" className={btn("primary", "md")}>
            Kurslarga o‘tish <ArrowRight className="size-4" />
          </Link>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ icon: Icon, label, value, hint, href }) => {
          const body = (
            <Card className={`!p-5 ${href ? "h-full transition-colors group-hover:border-primary group-focus-visible:border-primary" : ""}`}>
              <div className="mb-3 flex items-center justify-between text-[13px] font-semibold text-muted">
                {label}
                <span className="grid size-9 place-items-center rounded-[10px] bg-primary-soft text-primary-ink"><Icon className="size-[17px]" /></span>
              </div>
              <b className="block text-[30px] font-extrabold leading-tight">{value}</b>
              {hint && <small className="text-[13px] text-muted">{hint}</small>}
            </Card>
          );
          return href ? (
            <Link key={label} href={href} className="group block rounded-2xl outline-none">{body}</Link>
          ) : (
            <div key={label}>{body}</div>
          );
        })}
      </div>

      <Card>
        <h2 className="mb-1 text-lg font-bold">Boshlash uchun</h2>
        <p className="mb-5 text-sm text-muted">Kontentni shu tartibda qo‘shsangiz, talabalar uni saytda ko‘ra boshlaydi.</p>
        <ol className="grid gap-2.5">
          {steps.map((s, i) => (
            <li key={s.text}>
              <Link href={s.href} className="flex items-center gap-3.5 rounded-xl border border-line px-4 py-3 text-[15px] transition-colors hover:border-line-strong hover:bg-surface-2">
                <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-extrabold ${s.done ? "bg-success text-white" : "bg-surface-3 text-fg-2"}`}>
                  {s.done ? <CircleCheck className="size-4" /> : i + 1}
                </span>
                <span className={s.done ? "text-muted line-through" : "font-medium"}>{s.text}</span>
                <ArrowRight className="ml-auto size-4 text-muted" />
              </Link>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}
