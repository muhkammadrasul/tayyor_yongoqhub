import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { LessonEditor } from "@/components/admin/lesson-editor";
import type { AttachmentItem } from "@/components/admin/attachment-manager";
import type { ExerciseItem } from "@/components/admin/exercise-manager";
import type { QuizAdminItem } from "@/components/admin/quiz-manager";
import { requireAdmin } from "@/lib/auth/dal";
import { lineKind, parseSetTitle, readAnswers, readSentences, toAuthoring } from "@/lib/exercises/fill-blank";
import { readCorrect, readOptions } from "@/lib/exercises/quiz";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Darsni tahrirlash" };
export const instant = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Row = {
  id: string;
  title: string;
  description: string | null;
  youtube_url: string | null;
  status: "draft" | "published";
  modules: { title: string; courses: { id: string; title: string } | { id: string; title: string }[] | null } | null;
};

export default async function EditLessonPage({ params }: PageProps<"/admin-panel/darslar/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const db = await createClient();
  const { data } = await db
    .from("lessons")
    .select("id,title,description,youtube_url,status,modules(title,courses(id,title))")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();

  const lesson = data as unknown as Row;
  const course = Array.isArray(lesson.modules?.courses) ? lesson.modules?.courses[0] : lesson.modules?.courses;

  const { data: fileRows } = await db
    .from("lesson_attachments")
    .select("id,file_title,file_path,file_type,file_size_bytes")
    .eq("lesson_id", id)
    .order("created_at");
  const attachments: AttachmentItem[] = (fileRows ?? []).map((f) => ({
    id: f.id as string,
    title: f.file_title as string,
    path: f.file_path as string,
    type: f.file_type as string,
    size: (f.file_size_bytes as number | null) ?? null,
  }));

  // To'g'ri javoblar talabaga yopiq ustunda turadi; admin tahrirlashi uchun serverda (administrator tekshirilgach) o'qiladi
  await requireAdmin();
  const { data: allRows } = await createAdminClient()
    .from("exercises")
    .select("id,exercise_type,prompt_uz,options_json,correct_answer")
    .eq("lesson_id", id)
    .in("exercise_type", ["fill_blank", "quiz"])
    .order("order_index")
    .order("created_at");
  const exRows = (allRows ?? []).filter((e) => e.exercise_type === "fill_blank");
  const quizzes: QuizAdminItem[] = (allRows ?? [])
    .filter((e) => e.exercise_type === "quiz")
    .map((e) => ({ id: e.id as string, question: e.prompt_uz as string, options: readOptions(e.options_json), correct: readCorrect(e.correct_answer) }));
  const exercises: ExerciseItem[] = exRows.map((e) => {
    const sentences = readSentences(e.options_json);
    const answers = readAnswers(e.correct_answer);
    const t = parseSetTitle(e.prompt_uz as string);
    return {
      id: e.id as string,
      title: t.head,
      instruction: t.instruction,
      columns: t.columns,
      text: toAuthoring(sentences, answers),
      sentences: sentences.filter((s) => lineKind(s) !== "heading").length,
      blanks: answers.reduce((n, line) => n + line.length, 0),
    };
  });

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
        exercises={exercises}
        quizzes={quizzes}
        attachments={attachments}
        lesson={{
          id: lesson.id,
          title: lesson.title,
          description: lesson.description ?? "",
          youtubeUrl: lesson.youtube_url ?? "",
          status: lesson.status,
        }}
      />
    </>
  );
}
