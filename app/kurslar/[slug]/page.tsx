import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight, CircleCheck, CirclePlay, Gift, Languages, Layers } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { StartCard } from "@/components/course/start-card";
import { Syllabus } from "@/components/course/syllabus";
import { getCourse } from "@/lib/course";

export async function generateMetadata({ params }: PageProps<"/kurslar/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);
  return {
    title: course?.title ?? "Kurs topilmadi",
    description: course?.description ?? undefined,
  };
}

export default function CoursePage({ params }: PageProps<"/kurslar/[slug]">) {
  return (
    <PageShell>
      {/* params so'rov vaqtida ma'lum bo'ladi, shuning uchun Suspense ichida */}
      <Suspense fallback={<CourseSkeleton />}>
        <CourseContent params={params} />
      </Suspense>
    </PageShell>
  );
}

async function CourseContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  const lessonCount = course.modules.reduce((n, m) => n + m.lessons.length, 0);

  return (
    <>
      <section className="border-b border-line bg-bg-soft pb-10 pt-10 md:pt-12">
        <div className="mx-auto grid w-[min(1200px,100%-40px)] items-start gap-10 lg:grid-cols-[1fr_360px]">
          <div>
            <nav aria-label="Yo‘l" className="mb-[18px] flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-muted">
              <Link href="/" className="hover:text-primary-ink">Bosh sahifa</Link>
              <ChevronRight className="size-3.5" />
              <Link href="/#kurslar" className="hover:text-primary-ink">Kurslar</Link>
              <ChevronRight className="size-3.5" />
              <span className="truncate text-fg-2">{course.title}</span>
            </nav>

            <div className="mb-3.5 flex flex-wrap gap-2">
              {course.categoryTitle && (
                <Link
                  href={`/?cat=${course.categorySlug}#kurslar`}
                  className="rounded-md bg-primary px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-on-primary"
                >
                  {course.categoryTitle}
                </Link>
              )}
              <span className="rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-fg-2">{course.level}</span>
            </div>

            <h1 className="mb-3.5 text-[clamp(30px,4.2vw,46px)] font-extrabold leading-[1.1] tracking-[-0.035em]">{course.title}</h1>
            {course.description && <p className="max-w-[640px] whitespace-pre-line text-[17px] leading-relaxed text-fg-2">{course.description}</p>}

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2.5 text-[15px] font-medium text-fg-2">
              <span className="inline-flex items-center gap-2"><Layers className="size-[18px] text-primary-ink" /> {course.modules.length} ta modul</span>
              <span className="inline-flex items-center gap-2"><CirclePlay className="size-[18px] text-primary-ink" /> {lessonCount} ta dars</span>
              <span className="inline-flex items-center gap-2"><Languages className="size-[18px] text-primary-ink" /> O‘zbek tilida</span>
              <span className="inline-flex items-center gap-2"><Gift className="size-[18px] text-primary-ink" /> Bepul</span>
            </div>
          </div>

          <StartCard course={course} />
        </div>
      </section>

      <section className="py-12 md:py-14">
        <div className="mx-auto w-[min(1200px,100%-40px)]">
          <div className="max-w-[820px]">
            <h2 className="mb-1.5 text-[26px] font-extrabold tracking-[-0.03em]">Kurs dasturi</h2>
            <p className="mb-6 text-muted">Darsni ochish uchun ustiga bosing. Ko‘rilgan darslar yashil belgi bilan ajratiladi.</p>
            {course.modules.length > 0 ? (
              <Syllabus courseSlug={course.slug} modules={course.modules} />
            ) : (
              <div className="rounded-2xl border border-dashed border-line-strong px-5 py-12 text-center text-muted">
                <CircleCheck className="mx-auto mb-3 size-7" />
                Bu kursga hali modullar qo‘shilmagan.
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function CourseSkeleton() {
  return (
    <div className="mx-auto w-[min(1200px,100%-40px)] animate-pulse py-12" aria-busy="true">
      <div className="mb-4 h-5 w-64 rounded bg-surface-3" />
      <div className="mb-4 h-12 w-3/4 max-w-[600px] rounded-lg bg-surface-3" />
      <div className="h-24 max-w-[640px] rounded-lg bg-surface-2" />
    </div>
  );
}
