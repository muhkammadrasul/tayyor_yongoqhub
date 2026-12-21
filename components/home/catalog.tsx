"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, CircleCheck, CircleDashed, Heart, Layers, SearchX, X } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { CategoryIcon } from "@/components/ui/category-icon";
import { createClient } from "@/lib/supabase/client";
import { btn } from "@/lib/ui";
import type { Catalog } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * "Mashhur yo'nalishlar" tugmalari va "Mashhur kurslar" kartalari.
 * Tanlangan yo'nalish URL dagi ?cat=... orqali saqlanadi.
 */
export function CatalogSections({
  categories,
  courses,
  promo,
}: Pick<Catalog, "categories" | "courses"> & { promo?: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const active = categories.some((c) => c.slug === sp.get("cat")) ? sp.get("cat") : null;

  // ---- Sevimli kurslar (faqat tizimga kirganlar uchun) ----
  const { user, requireAuth } = useAuth();
  const [favs, setFavs] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return;
    let on = true;
    createClient()
      .from("course_favorites")
      .select("course_id")
      .then(({ data }) => on && setFavs(new Set((data ?? []).map((r) => r.course_id as string))));
    return () => {
      on = false;
    };
  }, [user]);

  function toggleFav(courseId: string) {
    requireAuth(async () => {
      if (!user) return;
      const wasFav = favs.has(courseId);
      setFavs((prev) => {
        const next = new Set(prev);
        if (wasFav) next.delete(courseId);
        else next.add(courseId);
        return next;
      });
      // Namuna kurslarning id si UUID emas, ular bazaga yozilmaydi. Haqiqiy kurslar yoziladi.
      if (!UUID.test(courseId)) return;
      const supabase = createClient();
      const { error } = wasFav
        ? await supabase.from("course_favorites").delete().eq("user_id", user.id).eq("course_id", courseId)
        : await supabase.from("course_favorites").insert({ user_id: user.id, course_id: courseId });
      if (error) {
        // Saqlanmadi: ko'rinishni oldingi holatga qaytaramiz
        setFavs((prev) => {
          const next = new Set(prev);
          if (wasFav) next.add(courseId);
          else next.delete(courseId);
          return next;
        });
      }
    }, "Kursni sevimlilarga qo‘shish uchun tizimga kiring");
  }

  function setCat(slug: string | null) {
    router.replace(slug ? `${pathname}?cat=${slug}` : pathname, { scroll: false });
    if (slug) document.getElementById("kurslar")?.scrollIntoView({ behavior: "smooth" });
  }

  const shown = active ? courses.filter((c) => c.categorySlug === active) : courses;
  const activeTitle = categories.find((c) => c.slug === active)?.title;
  const catTitle = (slug: string | null) => categories.find((c) => c.slug === slug)?.title ?? "Kurs";

  return (
    <>
      {/* ---------- Yo'nalishlar ---------- */}
      <section id="yonalishlar" className="mx-auto w-[min(1200px,100%-40px)] pb-14 pt-10">
        <div className="mb-10 text-center">
          <h2 className="text-[clamp(30px,3.8vw,44px)] font-extrabold leading-[1.15] tracking-[-0.035em]">
            Mashhur <span className="squiggle">yo‘nalishlar</span>
          </h2>
        </div>
        {categories.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(active === c.slug ? null : c.slug)}
                aria-pressed={active === c.slug}
                className={`cat-pill flex min-w-0 items-center gap-3.5 rounded-full border-2 py-2.5 pl-2.5 pr-5 text-left text-base font-semibold transition-all duration-200 hover:-translate-y-[3px] hover:shadow-card ${
                  active === c.slug ? "border-primary" : "border-transparent"
                }`}
              >
                <span className="cat-ic grid size-12 shrink-0 place-items-center rounded-full bg-surface shadow-sm">
                  <CategoryIcon name={c.icon} className="size-[22px]" />
                </span>
                <span className="truncate">{c.title}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted">Yo‘nalishlar administrator tomonidan qo‘shiladi.</p>
        )}
      </section>

      {promo}

      {/* ---------- Mashhur kurslar ---------- */}
      <section id="kurslar" className="mx-auto w-[min(1200px,100%-40px)] pb-20 pt-5">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 className="text-[clamp(30px,3.8vw,44px)] font-extrabold leading-[1.15] tracking-[-0.035em]">
              Mashhur <span className="squiggle">kurslar</span>
            </h2>
            {activeTitle && (
              <span className="mt-4 inline-flex h-[34px] items-center gap-2 rounded-full bg-primary-soft pl-3.5 pr-2 text-sm font-semibold">
                Yo‘nalish: {activeTitle}
                <button
                  type="button"
                  onClick={() => setCat(null)}
                  className="grid size-[22px] place-items-center rounded-full bg-primary text-on-primary"
                  aria-label="Filtrni olib tashlash"
                >
                  <X className="size-3.5" />
                </button>
              </span>
            )}
          </div>
          {active && (
            <button type="button" onClick={() => setCat(null)} className={btn("outline", "md", "max-sm:w-full")}>
              Barcha kurslar
            </button>
          )}
        </div>

        {shown.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((c) => (
              <article
                key={c.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-pop"
              >
                <div className="relative grid h-[188px] place-items-center overflow-hidden bg-gradient-to-br from-[#12275c] to-[#2b4bb3]">
                  <Layers className="absolute size-12 text-white/80" aria-hidden="true" />
                  {c.coverUrl && (
                    <Image
                      src={c.coverUrl}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070e26]/10 from-40% to-[#070e26]/50" />
                  <span className="absolute left-3.5 top-3.5 z-10 rounded-md bg-primary px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-on-primary">
                    {catTitle(c.categorySlug)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFav(c.id)}
                    aria-pressed={!!user && favs.has(c.id)}
                    className={`absolute right-3 top-3 z-30 grid size-[38px] place-items-center rounded-full bg-white shadow-md transition-all hover:scale-110 ${
                      user && favs.has(c.id) ? "text-[#e5384f]" : "text-navy"
                    }`}
                    aria-label={user && favs.has(c.id) ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo‘shish"}
                  >
                    <Heart className={`size-[18px] ${user && favs.has(c.id) ? "fill-current" : ""}`} />
                  </button>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="mb-3.5 text-[19px] font-bold leading-snug">
                    <Link href={`/kurslar/${c.slug}`} className="after:absolute after:inset-0 after:z-20 after:content-['']">
                      {c.title}
                    </Link>
                  </h3>
                  <div className="mt-auto flex items-center gap-3.5 border-t border-line pt-3.5 text-sm font-medium text-muted">
                    {c.moduleCount > 1 && (
                      <span className="inline-flex items-center gap-1.5">
                        <Layers className="size-4 text-primary-ink" /> {c.moduleCount} daraja
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <CircleCheck className="size-4 text-primary-ink" /> {c.lessonCount} dars
                    </span>
                    <span className="ml-auto grid size-8 place-items-center rounded-full bg-primary-soft text-fg transition-colors group-hover:bg-primary group-hover:text-on-primary">
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-line-strong px-5 py-14 text-center text-muted">
            <div className="mx-auto mb-3.5 grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary-ink">
              {active ? <SearchX className="size-6" /> : <CircleDashed className="size-6" />}
            </div>
            <h3 className="mb-1.5 text-lg font-bold text-fg">
              {active ? "Bu yo‘nalishda hozircha kurs yo‘q" : "Hozircha kurslar qo‘shilmagan"}
            </h3>
            <p>Yangi kurslar administrator tomonidan qo‘shilganda shu yerda ko‘rinadi.</p>
          </div>
        )}
      </section>
    </>
  );
}
