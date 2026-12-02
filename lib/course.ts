import { cacheLife, cacheTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog";
import { readSentences } from "@/lib/exercises/fill-blank";
import { readOptions } from "@/lib/exercises/quiz";
import { publicStorageUrl } from "@/lib/storage";
import { createPublicClient } from "@/lib/supabase/public";

export type LessonLite = { id: string; title: string; mediaType: "youtube" | "mp4" };
export type ModuleLite = { id: string; title: string; lessons: LessonLite[] };

export type CourseDetail = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  level: string;
  coverUrl: string | null;
  categoryTitle: string | null;
  categorySlug: string | null;
  modules: ModuleLite[];
  /** Kursda haqiqatda bor narsalar (kurs kartasidagi ro'yxat) */
  features: string[];
};

/** Talabaga ko'rinadigan «bo'sh joyni to'ldirish» to'plami (to'g'ri javoblarsiz) */
export type FillBlankSet = { id: string; title: string; sentences: string[] };

/** Talabaga ko'rinadigan test savoli: 4 ta variant, to'g'ri variant YO'Q */
export type QuizItem = { id: string; question: string; options: string[] };

/** Darsga biriktirilgan yuklab olinadigan fayl */
export type LessonFile = { id: string; title: string; type: string; size: number | null; url: string };

export type LessonDetail = {
  id: string;
  title: string;
  description: string | null;
  mediaType: "youtube" | "mp4";
  youtubeUrl: string | null;
  videoUrl: string | null;
  moduleTitle: string;
  files: LessonFile[];
  quizzes: QuizItem[];
  fillBlanks: FillBlankSet[];
};

type CourseRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  level: string;
  cover_path: string | null;
  categories: { title: string; slug: string } | { title: string; slug: string }[] | null;
  modules:
    | {
        id: string;
        title: string;
        order_index: number;
        lessons:
          | {
              id: string;
              title: string;
              media_type: "youtube" | "mp4";
              order_index: number;
              exercises: { exercise_type: string }[] | null;
              lesson_attachments: { id: string }[] | null;
            }[]
          | null;
      }[]
    | null;
};

/**
 * Kurs va uning dasturi (faqat NASHR QILINGAN qismlar: RLS mehmonga qoralamani ko'rsatmaydi).
 * Admin kontentni o'zgartirganda kesh `catalog` belgisi bilan yangilanadi.
 */
export async function getCourse(slug: string): Promise<CourseDetail | null> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");

  const { data } = await createPublicClient()
    .from("courses")
    .select(
      "id,slug,title,description,level,cover_path,categories(title,slug),modules(id,title,order_index,lessons(id,title,media_type,order_index,exercises(exercise_type),lesson_attachments(id)))",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return null;

  const c = data as unknown as CourseRow;
  const cat = Array.isArray(c.categories) ? c.categories[0] : c.categories;
  const modules = [...(c.modules ?? [])]
    .sort((a, b) => a.order_index - b.order_index)
    .map((m) => ({
      id: m.id,
      title: m.title,
      lessons: [...(m.lessons ?? [])]
        .sort((a, b) => a.order_index - b.order_index)
        .map((l) => ({ id: l.id, title: l.title, mediaType: l.media_type })),
    }));

  const allLessons = (c.modules ?? []).flatMap((m) => m.lessons ?? []);
  const types = new Set(allLessons.flatMap((l) => (l.exercises ?? []).map((e) => e.exercise_type)));
  const features = [
    allLessons.length > 0 && "Video darslar",
    types.has("quiz") && "Test mashqlari",
    types.has("fill_blank") && "Bo‘sh joyni to‘ldirish mashqlari",
    types.has("cpp_code") && "Brauzerda C++ amaliyoti",
    allLessons.some((l) => l.lesson_attachments?.length) && "Yuklab olinadigan fayllar",
  ].filter((f): f is string => !!f);

  return {
    features,
    id: c.id,
    slug: c.slug,
    title: c.title,
    description: c.description,
    level: c.level,
    coverUrl: publicStorageUrl("course-covers", c.cover_path),
    categoryTitle: cat?.title ?? null,
    categorySlug: cat?.slug ?? null,
    modules,
  };
}

type LessonRow = {
  id: string;
  title: string;
  description: string | null;
  media_type: "youtube" | "mp4";
  youtube_url: string | null;
  video_path: string | null;
  modules: { title: string; courses: { slug: string } | { slug: string }[] } | { title: string; courses: { slug: string } | { slug: string }[] }[];
  exercises:
    | { id: string; exercise_type: string; prompt_uz: string; options_json: unknown; order_index: number; created_at: string }[]
    | null;
  lesson_attachments:
    | { id: string; file_title: string; file_path: string; file_type: string; file_size_bytes: number | null; created_at: string }[]
    | null;
};

/** Bitta dars. Dars shu kursga tegishli va nashr qilingan bo'lsagina qaytadi. */
export async function getLesson(courseSlug: string, lessonId: string): Promise<LessonDetail | null> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");

  const { data } = await createPublicClient()
    .from("lessons")
    // Mashqlarning faqat ochiq ustunlari olinadi (to'g'ri javob ustuni talabaga yopiq)
    .select(
      "id,title,description,media_type,youtube_url,video_path,modules!inner(title,courses!inner(slug)),exercises(id,exercise_type,prompt_uz,options_json,order_index,created_at),lesson_attachments(id,file_title,file_path,file_type,file_size_bytes,created_at)",
    )
    .eq("id", lessonId)
    .eq("modules.courses.slug", courseSlug)
    .maybeSingle();
  if (!data) return null;

  const l = data as unknown as LessonRow;
  const mod = Array.isArray(l.modules) ? l.modules[0] : l.modules;
  return {
    id: l.id,
    title: l.title,
    description: l.description,
    mediaType: l.media_type,
    youtubeUrl: l.youtube_url,
    videoUrl: publicStorageUrl("lesson-videos", l.video_path),
    moduleTitle: mod?.title ?? "",
    files: [...(l.lesson_attachments ?? [])]
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .flatMap((f) => {
        const url = publicStorageUrl("lesson-files", f.file_path);
        return url ? [{ id: f.id, title: f.file_title, type: f.file_type, size: f.file_size_bytes, url }] : [];
      }),
    quizzes: [...(l.exercises ?? [])]
      .filter((e) => e.exercise_type === "quiz")
      .sort((a, b) => a.order_index - b.order_index || a.created_at.localeCompare(b.created_at))
      .map((e) => ({ id: e.id, question: e.prompt_uz, options: readOptions(e.options_json) }))
      .filter((q) => q.options.length === 4),
    fillBlanks: [...(l.exercises ?? [])]
      .filter((e) => e.exercise_type === "fill_blank")
      .sort((a, b) => a.order_index - b.order_index || a.created_at.localeCompare(b.created_at))
      .map((e) => ({ id: e.id, title: e.prompt_uz, sentences: readSentences(e.options_json) })),
  };
}

/** Kurs darslarini bitta tekis ro'yxatga yig'adi (oldingi/keyingi dars uchun) */
export function flattenLessons(course: CourseDetail) {
  return course.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleTitle: m.title })));
}
