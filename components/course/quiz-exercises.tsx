"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { CircleAlert, CircleCheck, CircleX, ListChecks, LoaderCircle, RotateCcw } from "lucide-react";
import { submitQuiz } from "@/app/kurslar/actions";
import { useAuth } from "@/components/auth/auth-provider";
import { ResetResult } from "@/components/course/reset-result";
import { PROGRESS_EVENT } from "@/components/course/use-progress";
import type { QuizItem } from "@/lib/course";
import { PASS_PERCENT, percentOf } from "@/lib/exercises/fill-blank";
import { OPTION_LETTERS } from "@/lib/exercises/quiz";
import { createClient } from "@/lib/supabase/client";
import { btn } from "@/lib/ui";

type Mark = { chosen: number; correct: number; ok: boolean };
type Summary = { correct: number; total: number; percent: number; passed: boolean };

function summarize(marks: Record<string, Mark>, ids: string[]): Summary {
  const total = ids.length;
  const correct = ids.filter((id) => marks[id]?.ok).length;
  const percent = percentOf(correct, total);
  return { correct, total, percent, passed: percent >= PASS_PERCENT };
}

/**
 * Test (ABCD). Talaba variant tanlaydi (tanlov tekshirilguncha yashirin qoladi) va «Tekshirish» ni bosadi.
 * Tekshiruv serverda bajariladi. Natija: to'g'ri tanlov yashil, noto'g'ri tanlov qizil, to'g'ri variant yashil yoritiladi.
 */
export function QuizExercises({ lessonId, questions }: { lessonId: string; questions: QuizItem[] }) {
  const { user, requireAuth } = useAuth();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [summary, setSummary] = useState<Summary | null>(null);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  const ids = useMemo(() => questions.map((q) => q.id), [questions]);
  const answered = ids.filter((id) => answers[id] !== undefined).length;
  const unanswered = ids.length - answered;

  // Tizimga kirgan talabaning oxirgi topshirgan javoblarini qaytadan ko'rsatadi
  useEffect(() => {
    if (!user) return;
    let on = true;
    createClient()
      .from("exercise_attempts")
      .select("exercise_id,answer_text,created_at")
      .eq("lesson_id", lessonId)
      // Administrator hamma urinishlarni o'qiy oladi, shuning uchun faqat O'ZINING javoblari so'raladi
      .eq("user_id", user.id)
      .in("exercise_id", ids)
      .order("created_at", { ascending: false })
      .limit(500)
      .then(({ data }) => {
        if (!on || !data?.length) return;
        const latest = data[0].created_at as string;
        const nextAnswers: Record<string, number> = {};
        const nextMarks: Record<string, Mark> = {};
        for (const row of data) {
          if (row.created_at !== latest || typeof row.answer_text !== "string") continue;
          try {
            const saved = JSON.parse(row.answer_text) as { c?: number; k?: number };
            const chosen = Number(saved.c);
            const correct = Number(saved.k);
            if (!Number.isInteger(chosen) || !Number.isInteger(correct)) continue;
            if (chosen >= 0) nextAnswers[row.exercise_id as string] = chosen;
            nextMarks[row.exercise_id as string] = { chosen, correct, ok: chosen === correct };
          } catch {
            // buzilgan yozuv: o'tkazib yuboriladi
          }
        }
        if (Object.keys(nextMarks).length === 0) return;
        setAnswers(nextAnswers);
        setMarks(nextMarks);
        setSummary(summarize(nextMarks, ids));
      });
    return () => {
      on = false;
    };
  }, [user, lessonId, ids]);

  function choose(id: string, index: number) {
    setAnswers((prev) => ({ ...prev, [id]: index }));
    // Javob o'zgartirilsa, shu savolning eski natija rangi o'chadi
    setMarks((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (summary) setDirty(true);
    if (error) setError(null);
  }

  function submit() {
    requireAuth(
      () => {
        setError(null);
        start(async () => {
          const r = await submitQuiz({ lessonId, answers });
          if (!r.ok) return setError(r.error);
          setMarks(r.results);
          setSummary({ correct: r.correct, total: r.total, percent: r.percent, passed: r.passed });
          setDirty(false);
          window.dispatchEvent(new Event(PROGRESS_EVENT));
          requestAnimationFrame(() => summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
        });
      },
      "Mashqlarni yechish va natijangizni saqlash uchun tizimga kiring",
    );
  }

  const wrongCount = summary ? summary.total - summary.correct : 0;

  return (
    <section className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-7" aria-labelledby="test-sarlavha">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary-ink"><ListChecks className="size-5" /></span>
        <div className="min-w-0 flex-1 basis-[200px]">
          <h2 id="test-sarlavha" className="text-[19px] font-bold">Test: to‘g‘ri variantni tanlang</h2>
          <small className="text-[13px] text-muted">
            Har bir savolga bitta variant tanlang. Natija «Tekshirish» tugmasini bosgandan keyin ko‘rsatiladi.
          </small>
        </div>
        <span className="rounded-full bg-surface-2 px-3 py-1.5 text-[13px] font-bold text-fg-2" aria-live="polite">
          Javob berilgan: {answered} / {ids.length}
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="grid gap-5"
        noValidate
      >
        {questions.map((q, qi) => {
          const mark = marks[q.id];
          return (
            <fieldset key={q.id} className="min-w-0 rounded-xl border border-line bg-bg p-4 sm:p-5">
              <legend className="sr-only">{qi + 1}-savol</legend>
              <p className="mb-3 flex gap-3 text-[16.5px] font-semibold leading-snug">
                <span className="w-7 shrink-0 text-right text-[14px] font-bold text-muted">{qi + 1}.</span>
                <span className="min-w-0 whitespace-pre-line">{q.question}</span>
              </p>
              <div role="radiogroup" aria-label={`${qi + 1}-savol variantlari`} className="grid gap-2 sm:pl-10">
                {q.options.map((opt, oi) => {
                  const selected = answers[q.id] === oi;
                  const isCorrect = !!mark && mark.correct === oi;
                  const isWrongPick = !!mark && mark.chosen === oi && !mark.ok;
                  const style = isCorrect
                    ? "border-success bg-success-soft"
                    : isWrongPick
                      ? "border-danger bg-danger-soft"
                      : selected
                        ? "border-primary bg-primary-soft"
                        : "border-line-strong bg-surface hover:border-primary";
                  return (
                    <button
                      key={oi}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => choose(q.id, oi)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[15.5px] transition-colors ${style}`}
                    >
                      <span
                        className={`grid size-7 shrink-0 place-items-center rounded-lg text-[13px] font-extrabold ${
                          isCorrect ? "bg-success text-white" : isWrongPick ? "bg-danger text-white" : selected ? "bg-primary text-on-primary" : "bg-surface-3 text-fg-2"
                        }`}
                      >
                        {OPTION_LETTERS[oi]}
                      </span>
                      <span className="min-w-0 flex-1">{opt}</span>
                      {isCorrect && <CircleCheck aria-label="To‘g‘ri javob" className="size-5 shrink-0 text-success" />}
                      {isWrongPick && <CircleX aria-label="Noto‘g‘ri tanlov" className="size-5 shrink-0 text-danger" />}
                    </button>
                  );
                })}
              </div>
              {mark && mark.chosen < 0 && <p className="mt-2 text-sm font-semibold text-danger sm:pl-10">Javob berilmagan. To‘g‘ri variant yashil bilan ko‘rsatilgan.</p>}
            </fieldset>
          );
        })}

        <div ref={summaryRef} aria-live="polite" className="scroll-mt-24">
          {summary && (
            <div
              role="status"
              className={`mb-4 rounded-2xl border p-5 ${summary.passed ? "border-success bg-success-soft" : "border-danger bg-danger-soft"} ${dirty ? "opacity-70" : ""}`}
            >
              <div className="flex flex-wrap items-center gap-3">
                {summary.passed ? <CircleCheck className="size-7 text-success" /> : <CircleAlert className="size-7 text-danger" />}
                <div className="min-w-0 flex-1">
                  <b className="block text-[20px] font-extrabold">
                    Natija: {summary.correct} / {summary.total} ({summary.percent}%)
                  </b>
                  <span className="text-[15px] text-fg-2">
                    {summary.passed
                      ? wrongCount === 0
                        ? "Ajoyib! Hammasi to‘g‘ri. Test muvaffaqiyatli bajarildi."
                        : `Test muvaffaqiyatli bajarildi. Xato: ${wrongCount} ta. Noto‘g‘ri tanlov qizil, to‘g‘ri variant yashil bilan ko‘rsatilgan.`
                      : `Muvaffaqiyatli bo‘lish uchun kamida ${PASS_PERCENT}% to‘g‘ri bo‘lishi kerak. Xato: ${wrongCount} ta. Darsni qayta ko‘rib, testni yana topshiring.`}
                  </span>
                </div>
              </div>
              {dirty && <p className="mt-2 text-sm font-medium text-fg-2">Javoblarni o‘zgartirdingiz. Yangi natijani ko‘rish uchun qayta tekshiring.</p>}
            </div>
          )}

          {error && <p role="alert" className="mb-4 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">{error}</p>}

          <div className="flex flex-wrap items-center gap-3">
            {summary && (
              <ResetResult
                lessonId={lessonId}
                type="quiz"
                what="test"
                onDone={() => {
                  setAnswers({});
                  setMarks({});
                  setSummary(null);
                  setDirty(false);
                  setError(null);
                  window.dispatchEvent(new Event(PROGRESS_EVENT));
                }}
              />
            )}
            <button type="submit" disabled={pending} className={btn("primary", "lg")}>
              {pending ? <LoaderCircle className="size-[18px] animate-spin" /> : summary ? <RotateCcw className="size-[18px]" /> : <CircleCheck className="size-[18px]" />}
              {summary ? "Qayta tekshirish" : "Tekshirish"}
            </button>
            {unanswered > 0 && <span className="text-sm text-muted">{unanswered} ta savolga javob berilmagan. Ular xato hisoblanadi.</span>}
          </div>
        </div>
      </form>
    </section>
  );
}
