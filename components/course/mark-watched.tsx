"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CircleCheck, LoaderCircle, Undo2 } from "lucide-react";
import { setVideoWatched } from "@/app/kurslar/actions";
import { useAuth } from "@/components/auth/auth-provider";
import { PROGRESS_EVENT, useProgress } from "@/components/course/use-progress";
import { btn } from "@/lib/ui";

/** «Videoni ko'rdim» tugmasi. Mehmon bosganda tizimga kirish oynasi chiqadi. */
export function MarkWatched({ lessonId }: { lessonId: string }) {
  const router = useRouter();
  const { requireAuth } = useAuth();
  const progress = useProgress([lessonId]);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const watched = !!progress[lessonId]?.video;
  const done = !!progress[lessonId]?.done;

  function toggle() {
    requireAuth(() => {
      setError(null);
      start(async () => {
        const r = await setVideoWatched({ lessonId, watched: !watched });
        if (!r.ok) return setError(r.error);
        window.dispatchEvent(new Event(PROGRESS_EVENT));
        router.refresh();
      });
    }, "Natijangizni saqlash uchun tizimga kiring");
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <button type="button" onClick={toggle} disabled={pending} className={btn(watched ? "secondary" : "primary", "md")}>
        {pending ? <LoaderCircle className="size-4 animate-spin" /> : watched ? <Undo2 className="size-4" /> : <CircleCheck className="size-4" />}
        {watched ? "Belgini olib tashlash" : "Videoni ko‘rdim"}
      </button>
      {done && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1.5 text-sm font-bold text-success">
          <CircleCheck className="size-4" /> Dars ko‘rildi
        </span>
      )}
      {watched && !done && <span className="text-sm text-muted">Video ko‘rildi. Dars mashqlar muvaffaqiyatli bajarilgach yakunlanadi.</span>}
      {error && <p role="alert" className="w-full rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">{error}</p>}
    </div>
  );
}
