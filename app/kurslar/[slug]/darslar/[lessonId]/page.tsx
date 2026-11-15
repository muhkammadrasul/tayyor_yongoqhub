import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, ListTree, VideoOff } from "lucide-react";
import { FillBlankExercises } from "@/components/course/fill-blank-exercises";
import { MarkWatched } from "@/components/course/mark-watched";
import { QuizExercises } from "@/components/course/quiz-exercises";
import { Syllabus } from "@/components/course/syllabus";
import { Markdown } from "@/components/markdown";
import { PageShell } from "@/components/page-shell";
import { flattenLessons, getCourse, getLesson } from "@/lib/course";
import { btn } from "@/lib/ui";
import { parseYouTubeId, youTubeEmbedUrl } from "@/lib/youtube";

type Params = Promise<{ slug: string; lessonId: string }>;

export async function generateMetadata({ params }: PageProps<"/kurslar/[slug]/darslar/[lessonId]">): Promise<Metadata> {
  const { slug, lessonId } = await params;
  const lesson = await getLesson(slug, lessonId);
  return { title: lesson?.title ?? "Dars topilmadi", description: lesson?.description ?? undefined };
}

export default function LessonPage({ params }: PageProps<"/kurslar/[slug]/darslar/[lessonId]">) {
  return (
    <PageShell>
      <Suspense fallback={<LessonSkeleton />}>
        <LessonContent params={params} />
      </Suspense>
    </PageShell>
  );
}

async function LessonContent({ params }: { params: Params }) {
  const { slug, lessonId } = await params;
  const [course, lesson] = await Promise.all([getCourse(slug), getLesson(slug, lessonId)]);
  if (!course || !lesson) notFound();

  const flat = flattenLessons(course);
  const index = flat.findIndex((l) => l.id === lesson.id);
  const prev = index > 0 ? flat[index - 1] : null;
  const next = index >= 0 && index < flat.length - 1 ? flat[index + 1] : null;
  const videoId = lesson.mediaType === "youtube" ? parseYouTubeId(lesson.youtubeUrl) : null;

  return (
    <div className="mx-auto grid w-[min(1280px,100%-40px)] items-start gap-8 py-8 lg:grid-cols-[320px_1fr]">
      {/* Kurs dasturi: kompyuterda chap tomonda, telefonda yig'iladigan blok */}
      <aside className="lg:sticky lg:top-[96px] lg:max-h-[calc(100vh-116px)] lg:overflow-y-auto">
        <Link href={`/kurslar/${course.slug}`} className="mb-1 inline-flex items-center gap-1.5 py-2 text-[13px] font-bold text-muted hover:text-primary-ink">
          <ArrowLeft className="size-3.5" /> Kurs sahifasi
        </Link>
        <h2 className="mb-3.5 text-base font-bold">{course.title}</h2>
        <details className="group lg:hidden" open={false}>
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-bold [&::-webkit-details-marker]:hidden">
            <ListTree className="size-4 text-primary-ink" /> Kurs dasturi
            <ChevronRight className="ml-auto size-4 transition-transform group-open:rotate-90" />
          </summary>
          <div className="mt-3">
            <Syllabus courseSlug={course.slug} modules={course.modules} current={lesson.id} compact />
          </div>
        </details>
        <div className="hidden lg:block">
          <Syllabus courseSlug={course.slug} modules={course.modules} current={lesson.id} compact />
        </div>
      </aside>

      <article className="min-w-0">
        <nav aria-label="Yo‘l" className="mb-3 flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-muted">
          <Link href={`/kurslar/${course.slug}`} className="py-1.5 hover:text-primary-ink">{course.title}</Link>
          <ChevronRight className="size-3.5" />
          <span>{lesson.moduleTitle}</span>
        </nav>
        <h1 className="mb-5 text-[clamp(26px,3.4vw,36px)] font-extrabold leading-tight tracking-[-0.03em]">{lesson.title}</h1>
        {lesson.description && <p className="mb-5 max-w-[760px] text-[16.5px] text-fg-2">{lesson.description}</p>}

        {/* Video */}
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-navy shadow-card">
          {videoId ? (
            <iframe
              src={youTubeEmbedUrl(videoId)}
              title={lesson.title}
              className="absolute inset-0 size-full border-0"
              allow="accelerometer; encrypted-media; picture-in-picture"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : lesson.mediaType === "mp4" && lesson.videoUrl ? (
            <video src={lesson.videoUrl} controls preload="metadata" className="absolute inset-0 size-full bg-black" />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-center text-white/80">
              <div>
                <VideoOff className="mx-auto mb-2 size-9" />
                <p>Bu dars uchun video hali qo‘shilmagan.</p>
              </div>
            </div>
          )}
        </div>

        <MarkWatched lessonId={lesson.id} />

        {/* Nazariya */}
        <section className="mt-8 rounded-2xl border border-line bg-surface p-6 sm:p-7">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary-ink"><BookOpen className="size-5" /></span>
            <div>
              <h2 className="text-[19px] font-bold">Nazariya</h2>
              <small className="text-[13px] text-muted">Darsning qisqacha mazmuni</small>
            </div>
          </div>
          {lesson.theory?.trim() ? <Markdown>{lesson.theory}</Markdown> : <p className="text-muted">Bu dars uchun nazariya hali qo‘shilmagan.</p>}
        </section>

        {/* Mashqlar: nazariyadan keyin, sahifadan chiqmasdan bajariladi (avval test, keyin bo'sh joy) */}
        {(lesson.quizzes ?? []).length > 0 && <QuizExercises lessonId={lesson.id} questions={lesson.quizzes} />}

        {/* `?? []`: dastur yangilangan paytda keshda eski (mashqsiz) dars yozuvi turgan bo'lishi mumkin */}
        {(lesson.fillBlanks ?? []).length > 0 && <FillBlankExercises lessonId={lesson.id} sets={lesson.fillBlanks} />}

        {/* Oldingi / keyingi dars */}
        <div className="mt-8 flex flex-wrap justify-between gap-3">
          {prev ? (
            <Link href={`/kurslar/${course.slug}/darslar/${prev.id}`} className={btn("secondary", "md")}>
              <ArrowLeft className="size-4" /> <span className="max-w-[180px] truncate">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/kurslar/${course.slug}/darslar/${next.id}`} className={btn("primary", "md")}>
              <span className="max-w-[180px] truncate">{next.title}</span> <ArrowRight className="size-4" />
            </Link>
          ) : (
            <Link href={`/kurslar/${course.slug}`} className={btn("primary", "md")}>Kursga qaytish</Link>
          )}
        </div>
      </article>
    </div>
  );
}

function LessonSkeleton() {
  return (
    <div className="mx-auto grid w-[min(1280px,100%-40px)] animate-pulse gap-8 py-8 lg:grid-cols-[320px_1fr]" aria-busy="true">
      <div className="hidden h-[420px] rounded-2xl bg-surface-2 lg:block" />
      <div>
        <div className="mb-4 h-9 w-2/3 rounded-lg bg-surface-3" />
        <div className="aspect-video rounded-2xl bg-surface-2" />
      </div>
    </div>
  );
}
