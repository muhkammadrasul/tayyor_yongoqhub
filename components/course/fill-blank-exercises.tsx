"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ArrowDown, CircleAlert, CircleCheck, LoaderCircle, PenLine, RotateCcw, Send } from "lucide-react";
import { revealBlankAnswer, submitFillBlanks } from "@/app/kurslar/actions";
import { useAuth } from "@/components/auth/auth-provider";
import { ResetResult } from "@/components/course/reset-result";
import { PROGRESS_EVENT } from "@/components/course/use-progress";
import { BLANK, PASS_PERCENT, displayVariant, lineKind, parseSetTitle, percentOf } from "@/lib/exercises/fill-blank";
import type { FillBlankSet } from "@/lib/course";
import { createClient } from "@/lib/supabase/client";
import { btn } from "@/lib/ui";

type Values = Record<string, string[][]>; // mashq → gap → bo'sh joy → matn
type Marks = Record<string, (boolean | null)[][]>; // true = to'g'ri, false = xato, null = hali tekshirilmagan
type Summary = { correct: number; total: number; percent: number; passed: boolean };

const blanksIn = (sentence: string) => sentence.split(BLANK).length - 1;

function emptyValues(sets: FillBlankSet[]): Values {
  return Object.fromEntries(sets.map((s) => [s.id, s.sentences.map((t) => Array<string>(blanksIn(t)).fill(""))]));
}

function summarize(sets: FillBlankSet[], marks: Marks): Summary {
  let correct = 0;
  let total = 0;
  for (const s of sets) {
    for (const row of marks[s.id] ?? []) {
      for (const m of row) {
        total++;
        if (m === true) correct++;
      }
    }
  }
  const percent = percentOf(correct, total);
  return { correct, total, percent, passed: percent >= PASS_PERCENT };
}

/**
 * «Bo'sh joyni to'ldirish» mashqlari. Talaba hamma bo'sh joyni to'ldiradi va BIR MARTA topshiradi.
 * Tekshiruv serverda bajariladi (to'g'ri javoblar brauzerga yuborilmaydi). Natija: to'g'ri — yashil, xato — qizil.
 * Mehmon topshirmoqchi bo'lsa, tizimga kirish oynasi chiqadi.
 */
export function FillBlankExercises({ lessonId, sets }: { lessonId: string; sets: FillBlankSet[] }) {
  const { user, requireAuth } = useAuth();
  const [values, setValues] = useState<Values>(() => emptyValues(sets));
  const [marks, setMarks] = useState<Marks>({});
  const [summary, setSummary] = useState<Summary | null>(null);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  // Qizil «!» bosilganda ko'rsatilgan to'g'ri javoblar. Kalit: «mashq:gap:bo'sh joy»
  const [shown, setShown] = useState<Record<string, { text?: string; error?: string; loading?: boolean }>>({});
  const answerCache = useRef<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const totalBlanks = useMemo(() => sets.reduce((n, s) => n + s.sentences.reduce((m, t) => m + blanksIn(t), 0), 0), [sets]);
  const emptyCount = useMemo(
    () => sets.reduce((n, s) => n + (values[s.id] ?? []).reduce((m, row) => m + row.filter((v) => !v.trim()).length, 0), 0),
    [sets, values],
  );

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
      // Darsda test ham bo'lishi mumkin: faqat shu mashqlarning urinishlari olinadi
      .in("exercise_id", sets.map((s) => s.id))
      .order("created_at", { ascending: false })
      .limit(500)
      .then(({ data }) => {
        if (!on || !data?.length) return;
        const latest = data[0].created_at as string;
        const nextValues = emptyValues(sets);
        const nextMarks: Marks = {};
        let restored = 0;
        for (const row of data) {
          if (row.created_at !== latest) continue;
          const set = sets.find((s) => s.id === row.exercise_id);
          if (!set || typeof row.answer_text !== "string") continue;
          try {
            const saved = JSON.parse(row.answer_text) as { a?: string[][]; r?: boolean[][] };
            const shapeOk = set.sentences.every((t, i) => saved.a?.[i] && saved.r?.[i] && saved.r[i].length === blanksIn(t));
            if (!shapeOk) continue; // mashq o'zgargan: eski javobni ko'rsatmaymiz
            nextValues[set.id] = set.sentences.map((t, i) => Array.from({ length: blanksIn(t) }, (_, k) => String(saved.a?.[i]?.[k] ?? "")));
            nextMarks[set.id] = set.sentences.map((_, i) => saved.r![i].map((b) => !!b));
            restored++;
          } catch {
            // buzilgan yozuv: o'tkazib yuboriladi
          }
        }
        if (restored === 0) return;
        setValues(nextValues);
        setMarks(nextMarks);
        setSummary(summarize(sets, nextMarks));
      });
    return () => {
      on = false;
    };
  }, [user, lessonId, sets]);

  function setValue(setId: string, i: number, k: number, text: string) {
    setValues((prev) => {
      const next = { ...prev, [setId]: prev[setId].map((row) => [...row]) };
      next[setId][i][k] = text;
      return next;
    });
    // Javob o'zgartirilsa, shu bo'sh joyning eski natija rangi o'chadi
    setMarks((prev) => {
      if (!prev[setId]?.[i]?.[k] && prev[setId]?.[i]?.[k] !== false) return prev;
      const next = { ...prev, [setId]: prev[setId].map((row) => [...row]) };
      next[setId][i][k] = null;
      return next;
    });
    // Javob o'zgartirilsa, shu bo'sh joy uchun ko'rsatilgan to'g'ri javob yopiladi
    const key = `${setId}:${i}:${k}`;
    setShown((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (summary) setDirty(true);
    if (error) setError(null);
  }

  /** Xato bo'sh joydagi qizil «!» bosilganda to'g'ri javobni ko'rsatadi yoki yashiradi */
  function toggleReveal(setId: string, i: number, k: number) {
    const key = `${setId}:${i}:${k}`;
    if (shown[key] && !shown[key].loading) {
      setShown((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      return;
    }
    if (answerCache.current[key]) {
      setShown((prev) => ({ ...prev, [key]: { text: answerCache.current[key] } }));
      return;
    }
    setShown((prev) => ({ ...prev, [key]: { loading: true } }));
    void revealBlankAnswer({ lessonId, exerciseId: setId, sentence: i, blank: k }).then((r) => {
      if (r.ok) answerCache.current[key] = r.answer;
      setShown((prev) => ({ ...prev, [key]: r.ok ? { text: r.answer } : { error: r.error } }));
    });
  }

  function focusNext(from: HTMLInputElement) {
    const all = Array.from(formRef.current?.querySelectorAll<HTMLInputElement>("input[data-blank]") ?? []);
    const idx = all.indexOf(from);
    (all[idx + 1] ?? from).focus();
  }

  function submit() {
    requireAuth(
      () => {
        setError(null);
        start(async () => {
          const r = await submitFillBlanks({ lessonId, answers: values });
          if (!r.ok) return setError(r.error);
          setMarks(r.results);
          setShown({});
          setSummary({ correct: r.correct, total: r.total, percent: r.percent, passed: r.passed });
          setDirty(false);
          window.dispatchEvent(new Event(PROGRESS_EVENT));
          requestAnimationFrame(() => summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
        });
      },
      "Mashqlarni yechish va natijangizni saqlash uchun tizimga kiring",
    );
  }

  function jumpToFirstMistake() {
    const bad = formRef.current?.querySelector<HTMLInputElement>('input[data-state="wrong"]');
    bad?.scrollIntoView({ behavior: "smooth", block: "center" });
    bad?.focus({ preventScroll: true });
  }

  const wrongCount = summary ? summary.total - summary.correct : 0;
  const fresh = summary && !dirty; // natija hozirgi javoblarga mos

  return (
    <section className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-7" aria-labelledby="mashqlar-sarlavha">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary-ink"><PenLine className="size-5" /></span>
        <div className="min-w-0 flex-1 basis-[200px]">
          <h2 id="mashqlar-sarlavha" className="text-[19px] font-bold">Mashqlar: bo‘sh joyni to‘ldiring</h2>
          <small className="text-[13px] text-muted">
            Qavs ichidagi so‘z yoki fe’lni to‘g‘ri shaklga keltirib, bo‘sh joyga yozing. Hammasini to‘ldirib, pastdagi tugma bilan topshiring.
          </small>
        </div>
        <span className="rounded-full bg-surface-2 px-3 py-1.5 text-[13px] font-bold text-fg-2" aria-live="polite">
          To‘ldirilgan: {totalBlanks - emptyCount} / {totalBlanks}
        </span>
      </div>

      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="grid gap-8"
        noValidate
      >
        {sets.map((set) => {
          const t = parseSetTitle(set.title);
          // Qatorlar «#» ko'rsatma qatorlari bo'yicha bloklarga bo'linadi; raqamlar bloklar bo'ylab davom etadi
          const blocks: { heading: string | null; items: { i: number; n: number }[] }[] = [{ heading: null, items: [] }];
          let counter = 0;
          set.sentences.forEach((s, i) => {
            if (lineKind(s) === "heading") blocks.push({ heading: s.slice(2), items: [] });
            else blocks[blocks.length - 1].items.push({ i, n: ++counter });
          });
          const multi = t.columns > 1;
          // Ustunlar soni oynaga emas, mashq joylashgan JOY kengligiga qarab o'zgaradi (container query):
          // tor joyda bitta ustun, o'rtacha joyda 2, keng joyda kitobdagidek 3 ustun
          const listClass = multi
            ? `grid grid-cols-1 gap-2 @xl:block @xl:gap-x-4 ${t.columns === 3 ? "@xl:columns-2 @3xl:columns-3" : "@xl:columns-2"}`
            : "grid grid-cols-1 gap-2";
          const rowMarks = marks[set.id];
          const setScore = rowMarks ? rowMarks.flat().filter((m) => m === true).length : null;
          const setTotal = rowMarks ? rowMarks.flat().filter((m) => m !== undefined).length : 0;
          const showScore = rowMarks && rowMarks.flat().every((m) => m !== null);
          return (
            <fieldset key={set.id} className="min-w-0">
              <legend className="mb-3 flex w-full flex-wrap items-center justify-between gap-2 text-[17px] font-extrabold">
                <span>
                  <b>{t.head}</b>
                  {t.instruction && <span className="ml-2 text-[15.5px] font-semibold text-fg-2">{t.instruction}</span>}
                </span>
                {showScore && setScore !== null && (
                  <span className={`rounded-full px-3 py-1 text-[13px] font-bold ${setScore / setTotal >= PASS_PERCENT / 100 ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
                    {setScore} / {setTotal}
                  </span>
                )}
              </legend>
              {blocks.map((block, bi) => (
              <div key={bi} className={`@container ${block.heading ? "mt-5" : ""}`}>
              {block.heading && <p className="mb-2.5 text-[16.5px] font-extrabold">{block.heading}</p>}
              <ol className={listClass}>
                {block.items.map(({ i, n }) => {
                  const sentence = set.sentences[i];
                  const parts = sentence.split(BLANK);
                  const isExample = lineKind(sentence) === "example";
                  const reveals = parts.slice(0, -1).flatMap((_, k) => (shown[`${set.id}:${i}:${k}`] ? [{ k, v: shown[`${set.id}:${i}:${k}`] }] : []));
                  return (
                    <li key={i} className={`rounded-xl border border-line bg-bg px-3 py-2.5 text-[16px] sm:px-3.5 ${multi ? "@xl:mb-2 @xl:break-inside-avoid" : ""}`}>
                      <div className="flex gap-2.5 leading-[2.5] sm:gap-3">
                        <span className="w-6 shrink-0 text-right text-[14px] font-bold text-muted">{n}.</span>
                        <span className="min-w-0">
                          {isExample ? <ExampleLine text={sentence.slice(2)} /> : null}
                          {!isExample && parts.map((text, k) => (
                            <span key={k}>
                              {k === 0 ? text : <AfterBlank text={text} />}
                              {k < parts.length - 1 && (
                                <BlankInput
                                  compact={multi}
                                  label={`${t.head}, ${n}-gap${parts.length > 2 ? `, ${k + 1}-bo‘sh joy` : ""}`}
                                  value={values[set.id]?.[i]?.[k] ?? ""}
                                  mark={marks[set.id]?.[i]?.[k] ?? null}
                                  onChange={(v) => setValue(set.id, i, k, v)}
                                  onEnter={focusNext}
                                  onReveal={() => toggleReveal(set.id, i, k)}
                                  revealing={!!shown[`${set.id}:${i}:${k}`]?.loading}
                                  revealed={!!shown[`${set.id}:${i}:${k}`] && !shown[`${set.id}:${i}:${k}`].loading}
                                />
                              )}
                            </span>
                          ))}
                        </span>
                      </div>
                      {reveals.map(({ k, v }) => (
                        <p
                          key={k}
                          role="status"
                          className="ml-[34px] mt-1 flex flex-wrap items-center gap-x-2 rounded-lg border border-primary/50 bg-primary-soft px-3 py-2 text-[14.5px] leading-snug sm:ml-9"
                        >
                          {v.loading ? (
                            <span className="text-muted">Yuklanmoqda…</span>
                          ) : v.error ? (
                            <span className="font-medium text-danger">{v.error}</span>
                          ) : (
                            <>
                              <span className="text-fg-2">To‘g‘ri javob{parts.length > 2 ? ` (${k + 1}-bo‘sh joy)` : ""}:</span>
                              <b className="break-words font-extrabold">{v.text}</b>
                            </>
                          )}
                        </p>
                      ))}
                    </li>
                  );
                })}
              </ol>
              </div>
              ))}
            </fieldset>
          );
        })}

        {/* Natija */}
        <div ref={summaryRef} aria-live="polite" className="scroll-mt-24">
          {summary && (
            <div
              role="status"
              className={`mb-4 rounded-2xl border p-5 ${
                summary.passed ? "border-success bg-success-soft" : "border-danger bg-danger-soft"
              } ${dirty ? "opacity-70" : ""}`}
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
                        ? "Ajoyib! Hammasi to‘g‘ri. Mashq muvaffaqiyatli bajarildi."
                        : `Mashq muvaffaqiyatli bajarildi. Xato: ${wrongCount} ta (qizil bilan belgilangan).`
                      : `Muvaffaqiyatli bo‘lish uchun kamida ${PASS_PERCENT}% to‘g‘ri bo‘lishi kerak. Xato: ${wrongCount} ta. Qizil joylarni tuzatib, qayta topshiring.`}
                  </span>
                </div>
                {!summary.passed && wrongCount > 0 && fresh && (
                  <button type="button" onClick={jumpToFirstMistake} className={btn("secondary", "sm")}>
                    <ArrowDown className="size-4" /> Birinchi xatoga o‘tish
                  </button>
                )}
              </div>
              {dirty && <p className="mt-2 text-sm font-medium text-fg-2">Javoblarni o‘zgartirdingiz. Yangi natijani ko‘rish uchun qayta topshiring.</p>}
            </div>
          )}

          {error && <p role="alert" className="mb-4 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">{error}</p>}

          <div className="flex flex-wrap items-center gap-3">
            {summary && (
              <ResetResult
                lessonId={lessonId}
                type="fill_blank"
                what="mashq"
                onDone={() => {
                  setValues(emptyValues(sets));
                  setMarks({});
                  setShown({});
                  setSummary(null);
                  setDirty(false);
                  setError(null);
                  answerCache.current = {};
                  window.dispatchEvent(new Event(PROGRESS_EVENT));
                }}
              />
            )}
            <button type="submit" disabled={pending} className={btn("primary", "lg")}>
              {pending ? <LoaderCircle className="size-[18px] animate-spin" /> : summary ? <RotateCcw className="size-[18px]" /> : <Send className="size-[18px]" />}
              {summary ? "Qayta topshirish" : "Javoblarni topshirish"}
            </button>
            {emptyCount > 0 && <span className="text-sm text-muted">{emptyCount} ta bo‘sh joy to‘ldirilmagan. Ular xato hisoblanadi.</span>}
          </div>
        </div>
      </form>
    </section>
  );
}

/**
 * Bo'sh joydan keyingi matn. Boshidagi qavs ichidagi izoh («(to arrive)», «(she / to read)»)
 * telefonda ikki qatorga bo'linib ketmasligi uchun bo'linmas qilib beriladi.
 */
function AfterBlank({ text }: { text: string }) {
  const m = text.match(/^(\s*\([^)]*\))([\s\S]*)$/);
  if (!m) return <>{text}</>;
  return (
    <>
      <span className="whitespace-nowrap">{m[1]}</span>
      {m[2]}
    </>
  );
}

/**
 * Namuna qatori: kitobdagidek javobi tayyor yozilgan misol («@ gap [[javob]]»).
 * Talaba uni to'ldirmaydi va u ballga kirmaydi.
 */
function ExampleLine({ text }: { text: string }) {
  const parts = text.split(/\[\[([^\]]*)\]\]/); // toq indekslar — javoblar
  return (
    <>
      {parts.map((p, idx) =>
        idx % 2 === 1 ? (
          <span key={idx} className="mx-1.5 inline-block rounded-lg border border-primary/50 bg-primary-soft px-2.5 py-0.5 font-bold text-fg">
            {displayVariant(p.split("|")[0].trim())}
          </span>
        ) : (
          <span key={idx}>{p}</span>
        ),
      )}
      <span className="ml-2 align-middle text-[11px] font-bold uppercase tracking-wide text-muted">namuna</span>
    </>
  );
}

function BlankInput({
  compact = false,
  label,
  value,
  mark,
  onChange,
  onEnter,
  onReveal,
  revealing,
  revealed,
}: {
  compact?: boolean;
  label: string;
  value: string;
  mark: boolean | null;
  onChange: (v: string) => void;
  onEnter: (el: HTMLInputElement) => void;
  onReveal: () => void;
  revealing: boolean;
  revealed: boolean;
}) {
  const state = mark === true ? "correct" : mark === false ? "wrong" : "idle";
  const style =
    state === "correct"
      ? "border-success bg-success-soft font-semibold"
      : state === "wrong"
        ? "border-danger bg-danger-soft font-semibold"
        : "border-line-strong bg-surface focus:border-primary focus:ring-4 focus:ring-primary-soft";
  return (
    <span className="relative mx-1.5 inline-block max-w-[calc(100%-0.75rem)] align-middle">
      <input
        data-blank=""
        data-state={state}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onEnter(e.currentTarget);
          }
        }}
        aria-label={label}
        aria-invalid={state === "wrong" ? true : undefined}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        maxLength={200}
        // 16px: iPhone'da maydonga bosilganda sahifa o'zi kattalashib ketmasligi uchun. field-sizing: matn uzun bo'lsa maydon kengayadi.
        className={`field-sizing-content h-10 max-w-full rounded-lg border px-2.5 pr-10 text-[16px] text-fg outline-none transition ${
          compact ? "min-w-[7rem]" : "min-w-[10rem] sm:min-w-[13rem]"
        } ${style}`}
      />
      {state === "correct" && <CircleCheck aria-hidden="true" className="pointer-events-none absolute right-2.5 top-1/2 size-[18px] -translate-y-1/2 text-success" />}
      {state === "wrong" && (
        <button
          type="button"
          onClick={onReveal}
          aria-label="To‘g‘ri javobni ko‘rsatish"
          aria-expanded={revealed}
          title="To‘g‘ri javobni ko‘rsatish"
          className={`absolute right-0.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-danger transition-colors hover:bg-danger/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-danger ${revealed ? "bg-danger/15" : ""}`}
        >
          {revealing ? <LoaderCircle aria-hidden="true" className="size-[18px] animate-spin" /> : <CircleAlert aria-hidden="true" className="size-[18px]" />}
        </button>
      )}
    </span>
  );
}
