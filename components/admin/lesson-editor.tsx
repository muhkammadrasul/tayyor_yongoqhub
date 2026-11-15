"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Eye, EyeOff, FileText, LoaderCircle, Lock, Save, Trash2, Video } from "lucide-react";
import { deleteLesson, setLessonStatus, updateLesson } from "@/app/admin-panel/actions";
import { ExerciseManager, type ExerciseItem } from "@/components/admin/exercise-manager";
import { Flash, useFlash } from "@/components/admin/flash";
import { QuizManager, type QuizAdminItem } from "@/components/admin/quiz-manager";
import { Card, Field, StatusBadge, adminInput, adminTextarea } from "@/components/admin/ui";
import { Markdown } from "@/components/markdown";
import { parseYouTubeId, youTubeEmbedUrl } from "@/lib/youtube";
import { btn } from "@/lib/ui";

type Lesson = {
  id: string;
  title: string;
  description: string;
  youtubeUrl: string;
  theory: string;
  status: "draft" | "published";
};

export function LessonEditor({
  lesson,
  courseId,
  exercises,
  quizzes,
}: {
  lesson: Lesson;
  courseId: string | null;
  exercises: ExerciseItem[];
  quizzes: QuizAdminItem[];
}) {
  const router = useRouter();
  const { flash, show, clear } = useFlash();
  const [pending, start] = useTransition();

  const [title, setTitle] = useState(lesson.title);
  const [description, setDescription] = useState(lesson.description);
  const [youtubeUrl, setYoutubeUrl] = useState(lesson.youtubeUrl);
  const [theory, setTheory] = useState(lesson.theory);
  const [tab, setTab] = useState<"write" | "preview">("write");

  const videoId = parseYouTubeId(youtubeUrl);
  const urlInvalid = youtubeUrl.trim() !== "" && !videoId;

  const payload = () => ({
    id: lesson.id,
    title,
    description: description.trim() || null,
    youtubeUrl: youtubeUrl.trim() || null,
    theory: theory.trim() || null,
  });

  function save() {
    clear();
    start(async () => {
      const r = await updateLesson(payload());
      if (!r.ok) return show(false, r.error);
      show(true, "Dars saqlandi.");
      router.refresh();
    });
  }

  /** Nashr qilishdan oldin o'zgarishlar avtomatik saqlanadi */
  function toggleStatus() {
    clear();
    start(async () => {
      const saved = await updateLesson(payload());
      if (!saved.ok) return show(false, saved.error);
      const next = lesson.status === "published" ? "draft" : "published";
      const r = await setLessonStatus({ id: lesson.id, status: next });
      if (!r.ok) return show(false, r.error);
      show(true, next === "published" ? "Dars saqlandi va nashr qilindi." : "Dars qoralamaga qaytarildi.");
      router.refresh();
    });
  }

  function remove() {
    if (!window.confirm(`«${lesson.title}» darsini o‘chirasizmi? Bu amalni ortga qaytarib bo‘lmaydi.`)) return;
    clear();
    start(async () => {
      const r = await deleteLesson(lesson.id);
      if (!r.ok) return show(false, r.error);
      router.push(courseId ? `/admin-panel/kurslar/${courseId}` : "/admin-panel/kurslar");
    });
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[24px] font-extrabold leading-tight">Darsni tahrirlash</h1>
          <StatusBadge status={lesson.status} />
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={remove} disabled={pending} className={btn("ghost", "md", "text-danger hover:bg-danger-soft")}>
            <Trash2 className="size-4" /> O‘chirish
          </button>
          <button type="button" onClick={toggleStatus} disabled={pending || urlInvalid} className={btn(lesson.status === "published" ? "secondary" : "primary", "md")}>
            {lesson.status === "published" ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            {lesson.status === "published" ? "Nashrdan olish" : "Saqlash va nashr qilish"}
          </button>
        </div>
      </div>

      <Flash flash={flash} onClose={clear} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="grid grid-cols-1 gap-5"
      >
        <Card className="grid gap-4">
          <Field label="Dars nomi">
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={adminInput} maxLength={150} />
          </Field>
          <Field label="Qisqacha tavsif" hint="Ixtiyoriy. Dars sahifasining tepasida ko‘rinadi.">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} maxLength={1000} className={adminTextarea} />
          </Field>
        </Card>

        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-[17px] font-bold"><Video className="size-[18px] text-primary-ink" /> Video</h2>
            <div className="inline-flex rounded-xl border border-line bg-surface-2 p-1 text-[13px] font-bold">
              <span className="rounded-lg bg-surface px-3 py-1.5 shadow-sm">YouTube havola</span>
              <span className="inline-flex cursor-not-allowed items-center gap-1.5 px-3 py-1.5 text-muted" title="Keyingi qismda qo‘shiladi">
                <Lock className="size-3.5" /> MP4 yuklash
              </span>
            </div>
          </div>
          <Field label="YouTube havolasi" hint="Videoning to‘liq manzilini qo‘ying. MP4 yuklash keyingi qismda qo‘shiladi.">
            <input value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} className={adminInput} placeholder="https://www.youtube.com/watch?v=..." inputMode="url" maxLength={300} />
          </Field>
          {urlInvalid && <p role="alert" className="mt-3 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">YouTube havolasi noto‘g‘ri. Videoning to‘liq manzilini kiriting.</p>}
          <div className="mt-4 grid aspect-video max-w-[640px] place-items-center overflow-hidden rounded-xl border border-line bg-bg">
            {videoId ? (
              <iframe src={youTubeEmbedUrl(videoId)} title="Video ko‘rinishi" className="size-full border-0" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
            ) : (
              <span className="px-4 text-center text-sm text-muted">Havola kiritilgach, video shu yerda ko‘rinadi</span>
            )}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-[17px] font-bold"><FileText className="size-[18px] text-primary-ink" /> Nazariya</h2>
            <div className="inline-flex rounded-xl border border-line bg-surface-2 p-1 text-[13px] font-bold" role="tablist">
              {(["write", "preview"] as const).map((t) => (
                <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                  className={`rounded-lg px-3 py-1.5 ${tab === t ? "bg-surface shadow-sm" : "text-muted hover:text-fg"}`}>
                  {t === "write" ? "Yozish" : "Ko‘rish"}
                </button>
              ))}
            </div>
          </div>
          {tab === "write" ? (
            <>
              <textarea
                value={theory}
                onChange={(e) => setTheory(e.target.value)}
                rows={16}
                maxLength={100000}
                className={`${adminTextarea} font-mono text-[14px]`}
                placeholder={"## Sarlavha\n\nOddiy matn, **qalin** va `kod`.\n\n- Ro‘yxat bandi\n\n```\nint main() { return 0; }\n```"}
                aria-label="Nazariya matni (Markdown)"
              />
              <small className="mt-2 block text-xs text-muted">Markdown: <code>## Sarlavha</code>, <code>**qalin**</code>, <code>`kod`</code>, <code>- ro‘yxat</code>, kod bloki uchun uchta teskari tirnoq.</small>
            </>
          ) : (
            <div className="min-h-[300px] rounded-xl border border-line bg-bg p-5">
              {theory.trim() ? <Markdown>{theory}</Markdown> : <p className="text-muted">Hali matn yozilmagan.</p>}
            </div>
          )}
        </Card>

        <Card className="flex items-center gap-3.5 border-dashed opacity-80">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-3 text-muted"><FileText className="size-5" /></span>
          <div>
            <b className="block text-[15px]">Yuklab olinadigan fayllar</b>
            <small className="text-[13px] text-muted">PDF konspekt va .cpp shablonlar — keyingi qismda qo‘shiladi</small>
          </div>
        </Card>

        <div className="sticky bottom-4 z-10 flex justify-end">
          <button type="submit" disabled={pending || urlInvalid} className={btn("primary", "lg", "shadow-pop")}>
            {pending ? <LoaderCircle className="size-[18px] animate-spin" /> : <Save className="size-[18px]" />} Saqlash
          </button>
        </div>
      </form>

      {/* Mashqlar o'z amallariga ega (alohida saqlanadi), shuning uchun dars shaklidan tashqarida */}
      <QuizManager lessonId={lesson.id} items={quizzes} />
      <ExerciseManager lessonId={lesson.id} items={exercises} />
    </>
  );
}
