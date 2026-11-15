import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { LessonEditor } from "@/components/admin/lesson-editor";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Darsni tahrirlash" };
export const instant = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Row = {
  id: string;
  title: string;
  description: string | null;
  youtube_url: string | null;
  theory_content: string | null;
  status: "draft" | "published";
  modules: { title: string; courses: { id: string; title: string } | { id: string; title: string }[] | null } | null;
};

export default async function EditLessonPage({ params }: PageProps<"/admin-panel/darslar/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const db = await createClient();
  const { data } = await db
    .from("lessons")
    .select("id,title,description,youtube_url,theory_content,status,modules(title,courses(id,title))")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();

  const lesson = data as unknown as Row;
  const course = Array.isArray(lesson.modules?.courses) ? lesson.modules?.courses[0] : lesson.modules?.courses;

  return (
    <>
      <nav aria-label="Yo‘l" className="mb-4 flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-muted">
        <Link href="/admin-panel/kurslar" className="hover:text-primary-ink">Kurslar</Link>
        <ChevronRight className="size-3.5" />
        {course ? (
          <Link href={`/admin-panel/kurslar/${course.id}`} className="hover:text-primary-ink">{course.title}</Link>
        ) : (
          <span>Kurs</span>
        )}
        <ChevronRight className="size-3.5" />
        <span className="text-fg-2">{lesson.modules?.title}</span>
      </nav>

      <LessonEditor
        courseId={course?.id ?? null}
        lesson={{
          id: lesson.id,
          title: lesson.title,
          description: lesson.description ?? "",
          youtubeUrl: lesson.youtube_url ?? "",
          theory: lesson.theory_content ?? "",
          status: lesson.status,
        }}
      />
    </>
  );
}
