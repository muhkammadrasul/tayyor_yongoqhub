"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";
import { resetExerciseResults } from "@/app/kurslar/actions";
import { btn } from "@/lib/ui";

/**
 * «Natijani o'chirish» tugmasi (qizil) va tasdiqlash so'rovi.
 * Bosilganda ogohlantirish chiqadi: «Ha» (qizil) o'chiradi, «Yo'q» (yashil) bekor qiladi.
 * O'chirish serverda bajariladi: shu darsdagi shu turdagi mashqlar bo'yicha talabaning urinishlari o'chadi.
 */
export function ResetResult({
  lessonId,
  type,
  what,
  onDone,
}: {
  lessonId: string;
  type: "fill_blank" | "quiz";
  /** Ogohlantirishda ko'rinadigan nom: «mashq» yoki «test» */
  what: string;
  onDone: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const noRef = useRef<HTMLButtonElement>(null);

  // Xavfsiz tanlov («Yo'q») oldindan belgilanadi; Esc bekor qiladi
  useEffect(() => {
    if (!confirming) return;
    noRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !pending && setConfirming(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [confirming, pending]);

  function confirm() {
    setError(null);
    start(async () => {
      const r = await resetExerciseResults({ lessonId, type });
      if (!r.ok) return setError(r.error);
      setConfirming(false);
      onDone();
    });
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={btn("secondary", "lg", "!border-danger !text-danger hover:!bg-danger-soft")}
      >
        <Trash2 className="size-[18px]" /> Natijani o‘chirish
      </button>
    );
  }

  return (
    <div role="alertdialog" aria-labelledby={`reset-${type}-t`} aria-describedby={`reset-${type}-d`} className="w-full rounded-2xl border border-danger bg-danger-soft p-4 sm:p-5">
      <b id={`reset-${type}-t`} className="block text-[17px] font-extrabold">Natijani o‘chirasizmi?</b>
      <p id={`reset-${type}-d`} className="mt-1 text-[15px] text-fg-2">
        Berilgan javoblar o‘chirib tashlanadi: {what} natijangiz, foizingiz va yozgan javoblaringiz yo‘qoladi. Bu amalni ortga qaytarib bo‘lmaydi.
      </p>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-danger">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={confirm} disabled={pending} className={btn("primary", "md", "!bg-danger !text-white !shadow-none hover:!bg-danger/90")}>
          {pending ? <LoaderCircle className="size-4 animate-spin" /> : null} Ha
        </button>
        <button ref={noRef} type="button" onClick={() => setConfirming(false)} disabled={pending} className={btn("primary", "md", "!bg-success !text-white !shadow-none hover:!bg-success/90")}>
          Yo‘q
        </button>
      </div>
    </div>
  );
}
