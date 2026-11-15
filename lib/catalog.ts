import { cacheLife, cacheTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import { publicStorageUrl } from "@/lib/storage";
import { sampleCatalog } from "./sample-data";
import type { Catalog, CourseSummary } from "./types";

const empty: Catalog = { categories: [], courses: [], studentCount: 0 };

/** Katalog keshining belgisi. Admin kontentni o'zgartirganda shu belgi bilan kesh yangilanadi. */
export const CATALOG_TAG = "catalog";

/**
 * Bosh sahifa va header uchun kurslar katalogi (faqat NASHR QILINGAN kurslar).
 * DEMO_SAMPLE_DATA=1 bo'lsa, dizaynni ko'rish uchun namuna ma'lumotlar qaytadi.
 */
export async function getCatalog(): Promise<Catalog> {
  if (process.env.DEMO_SAMPLE_DATA === "1") return sampleCatalog;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return empty;
  try {
    return await loadCatalog();
  } catch {
    // Baza vaqtincha javob bermasa, sayt ochilaveradi
    return empty;
  }
}

type CourseRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_path: string | null;
  categories: { slug: string } | { slug: string }[] | null;
  modules: { id: string; lessons: { id: string }[] }[] | null;
};

async function loadCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");

  const supabase = createPublicClient();

  const [catsRes, coursesRes] = await Promise.all([
    supabase.from("categories").select("id,slug,title,icon").order("order_index").order("created_at"),
    supabase
      .from("courses")
      // RLS mehmonga faqat nashr qilingan kurs, modul va darslarni ko'rsatadi
      .select("id,slug,title,description,cover_path,categories(slug),modules(id,lessons(id))")
      .order("order_index")
      .order("created_at"),
  ]);

  const courses: CourseSummary[] = ((coursesRes.data ?? []) as unknown as CourseRow[]).map((c) => {
    const cat = Array.isArray(c.categories) ? c.categories[0] : c.categories;
    const modules = c.modules ?? [];
    return {
      id: c.id,
      slug: c.slug,
      title: c.title,
      description: c.description,
      categorySlug: cat?.slug ?? null,
      coverUrl: publicStorageUrl("course-covers", c.cover_path),
      moduleCount: modules.length,
      lessonCount: modules.reduce((n, m) => n + (m.lessons?.length ?? 0), 0),
    };
  });

  // Faqat nashr qilingan kursi bor yo'nalishlar bosh sahifada ko'rsatiladi
  const used = new Set(courses.map((c) => c.categorySlug));
  const categories = (catsRes.data ?? []).filter((c) => used.has(c.slug));

  // Talabalar soni: faqat umumiy son (shaxsiy ma'lumot emas). Server tomonida o'qiladi.
  let studentCount = 0;
  try {
    const { count } = await createAdminClient()
      .from("users")
      .select("id", { count: "exact", head: true })
      .eq("role", "student");
    studentCount = count ?? 0;
  } catch {
    studentCount = 0;
  }

  return { categories, courses, studentCount };
}
