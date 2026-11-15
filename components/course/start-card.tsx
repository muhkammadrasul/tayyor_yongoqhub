"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CircleCheck, Layers } from "lucide-react";
import { useProgress } from "@/components/course/use-progress";
import { useAuth } from "@/components/auth/auth-provider";
import type { CourseDetail } from "@/lib/course";
import { btn } from "@/lib/ui";

/** Kurs sahifasining o'ng tomonidagi karta: muqova, progress va «Boshlash / Davom ettirish» tugmasi */
export function StartCard({ course }: { course: CourseDetail }) {
  const { user } = useAuth();
  const lessons = course.modules.flatMap((m) => m.lessons);
  const progress = useProgress(lessons.map((l) => l.id));

  const doneCount = lessons.filter((l) => progress[l.id]?.done).length;
  const pct = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;
  const next = lessons.find((l) => !progress[l.id]?.done) ?? lessons[0];
  const started = !!user && (doneCount > 0 || Object.values(progress).some((p) => p.video));

  return (
    <aside className="rounded-2xl border border-line bg-surface p-5 shadow-card">
      <div className="relative mb-[18px] grid h-[170px] place-items-center overflow-hidden rounded-[14px] bg-gradient-to-br from-[#12275c] to-[#2b4bb3]">
        <Layers className="absolute size-11 text-white/80" aria-hidden="true" />
        {course.coverUrl && <Image src={course.coverUrl} alt="" fill sizes="340px" priority className="object-cover" />}
      </div>

      {user && lessons.length > 0 && (
        <div className="mb-4">
          <div className="mb-2 flex justify-between text-[13px] font-bold text-fg-2">
            <span>Sizning progressingiz</span>
            <span>{doneCount}/{lessons.length}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-3">
            <span className="block h-full rounded-full bg-gradient-to-r from-primary to-[#ff9f1c] transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {next ? (
        <Link href={`/kurslar/${course.slug}/darslar/${next.id}`} className={btn("primary", "lg", "w-full")}>
          {started ? "Davom ettirish" : "Darsni boshlash"} <ArrowRight className="size-[18px]" />
        </Link>
      ) : (
        <p className="rounded-xl bg-surface-2 px-4 py-3 text-center text-sm text-muted">Bu kursga hali darslar qo‘shilmagan.</p>
      )}

      <ul className="mt-[18px] grid gap-2.5 text-sm text-fg-2">
        {["Video darslar va nazariya", "Test va bo‘sh joy mashqlari", "Brauzerda C++ amaliyoti", "PDF va kod fayllari"].map((t) => (
          <li key={t} className="flex items-center gap-2.5">
            <CircleCheck className="size-[17px] shrink-0 text-success" /> {t}
          </li>
        ))}
      </ul>
    </aside>
  );
}
