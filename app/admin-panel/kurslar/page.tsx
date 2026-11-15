import type { Metadata } from "next";
import { CourseList } from "@/components/admin/course-list";
import { PageHead } from "@/components/admin/ui";
import { publicStorageUrl } from "@/lib/storage";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Kurslar" };
export const instant = false;

type Row = {
  id: string;
  title: string;
  status: "draft" | "published";
  cover_path: string | null;
  categories: { title: string } | { title: string }[] | null;
  modules: { id: string; lessons: { id: string }[] }[] | null;
};

export default async function CoursesPage() {
  const db = await createClient();
  const [{ data }, { data: cats }] = await Promise.all([
    db
      .from("courses")
      .select("id,title,status,cover_path,categories(title),modules(id,lessons(id))")
      .order("order_index")
      .order("created_at"),
    db.from("categories").select("id,title").order("order_index").order("created_at"),
  ]);

  const courses = ((data ?? []) as unknown as Row[]).map((c) => {
    const cat = Array.isArray(c.categories) ? c.categories[0] : c.categories;
    const modules = c.modules ?? [];
    return {
      id: c.id,
      title: c.title,
      status: c.status,
      category: cat?.title ?? null,
      coverUrl: publicStorageUrl("course-covers", c.cover_path),
      moduleCount: modules.length,
      lessonCount: modules.reduce((n, m) => n + (m.lessons?.length ?? 0), 0),
    };
  });

  return (
    <>
      <PageHead title="Kurslar va darslar" subtitle="Tartibni o‘zgartirish uchun ⋮⋮ belgisidan ushlab suring. Qoralamalar talabalarga ko‘rinmaydi." />
      <CourseList courses={courses} categories={cats ?? []} />
    </>
  );
}
