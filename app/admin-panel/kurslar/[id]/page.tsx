import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { CourseEditor } from "@/components/admin/course-editor";
import { Curriculum } from "@/components/admin/curriculum";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Kursni tahrirlash" };
export const instant = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Lesson = { id: string; title: string; status: "draft" | "published"; order_index: number };
type Module = { id: string; title: string; status: "draft" | "published"; order_index: number; lessons: Lesson[] | null };

export default async function EditCoursePage({ params }: PageProps<"/admin-panel/kurslar/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const db = await createClient();
  const [{ data: course }, { data: cats }, { data: mods }] = await Promise.all([
    db.from("courses").select("id,title,slug,description,category_id,level,cover_path,status").eq("id", id).maybeSingle(),
    db.from("categories").select("id,title").order("order_index").order("created_at"),
    db
      .from("modules")
      .select("id,title,status,order_index,lessons(id,title,status,order_index)")
      .eq("course_id", id)
      .order("order_index")
      .order("order_index", { referencedTable: "lessons" }),
  ]);
  if (!course) notFound();

  const modules = ((mods ?? []) as unknown as Module[]).map((m) => ({
    id: m.id,
    title: m.title,
    status: m.status,
    lessons: (m.lessons ?? []).map((l) => ({ id: l.id, title: l.title, status: l.status })),
  }));

  return (
    <>
      <nav aria-label="Yo‘l" className="mb-4 flex items-center gap-1.5 text-[13px] font-semibold text-muted">
        <Link href="/admin-panel/kurslar" className="hover:text-primary-ink">Kurslar</Link>
        <ChevronRight className="size-3.5" />
        <span className="truncate text-fg-2">{course.title}</span>
      </nav>

      <CourseEditor course={course} categories={cats ?? []} />
      <Curriculum courseId={course.id} modules={modules} />
    </>
  );
}
