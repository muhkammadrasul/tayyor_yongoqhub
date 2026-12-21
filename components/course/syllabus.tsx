"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ChevronDown, Film, Play } from "lucide-react";
import { useProgress } from "@/components/course/use-progress";
import type { ModuleLite } from "@/lib/course";

/** Daraja nomidagi qavs ichidagi kod: «Beginner (A1)» → «A1». Kod bo'lmasa, null (tartib raqami ko'rsatiladi). */
const levelCode = (title: string) => title.match(/\(([A-C][12])\)/i)?.[1].toUpperCase() ?? null;

/**
 * Kurs dasturi: darajalar va darslar. Tizimga kirgan talaba uchun ko'rilgan darslar belgilanadi.
 * `current` berilsa, shu dars ajratib ko'rsatiladi va uning darajasi ochiq turadi.
 */
export function Syllabus({
  courseSlug,
  modules,
  current,
  compact = false,
}: {
  courseSlug: string;
  modules: ModuleLite[];
  current?: string;
  compact?: boolean;
}) {
  const allLessons = modules.flatMap((m) => m.lessons);
  const progress = useProgress(allLessons.map((l) => l.id));
  /** Darsning kurs bo'yicha tartib raqami (1, 2, 3...) */
  const numberOf = (id: string) => allLessons.findIndex((l) => l.id === id) + 1;
  const initialOpen = modules.find((m) => m.lessons.some((l) => l.id === current))?.id ?? modules[0]?.id;
  const [open, setOpen] = useState<Set<string>>(new Set(initialOpen ? [initialOpen] : []));
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="grid gap-3">
      {modules.map((m, mi) => {
        const isOpen = open.has(m.id);
        const doneCount = m.lessons.filter((l) => progress[l.id]?.done).length;
        return (
          <div key={m.id} className="overflow-hidden rounded-2xl border border-line bg-surface">
            <button
              type="button"
              onClick={() => toggle(m.id)}
              aria-expanded={isOpen}
              className={`flex w-full items-center gap-3.5 text-left ${compact ? "px-3.5 py-3" : "px-5 py-[18px]"}`}
            >
              <span className={`grid shrink-0 place-items-center rounded-[11px] bg-primary-soft font-extrabold text-primary-ink ${compact ? "size-8 text-[13px]" : "size-[38px] text-sm"}`}>
                {levelCode(m.title) ?? String(mi + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1">
                <b className={`block ${compact ? "text-[14.5px]" : "text-base"} font-bold`}>{m.title}</b>
                <small className="text-[13px] text-muted">
                  {m.lessons.length} ta dars{doneCount > 0 ? ` · ${doneCount} tasi ko‘rilgan` : ""}
                </small>
              </span>
              <ChevronDown className={`size-[18px] shrink-0 text-muted transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>

            {isOpen && (
              <ul className="border-t border-line">
                {m.lessons.length === 0 && <li className="px-5 py-4 text-sm text-muted">Bu darajada hali dars yo‘q.</li>}
                {m.lessons.map((l) => {
                  const done = progress[l.id]?.done;
                  const active = l.id === current;
                  return (
                    <li key={l.id} className="border-t border-line first:border-t-0">
                      <Link
                        href={`/kurslar/${courseSlug}/darslar/${l.id}`}
                        aria-current={active ? "page" : undefined}
                        className={`group flex items-center gap-3 border-l-[3px] text-[14.5px] font-semibold transition-colors ${compact ? "px-3.5 py-2.5" : "px-5 py-3.5"} ${
                          active ? "border-primary bg-primary-soft text-fg" : "border-transparent text-fg-2 hover:border-primary hover:bg-surface-2 hover:text-fg"
                        }`}
                      >
                        <span
                          className={`grid size-[26px] shrink-0 place-items-center rounded-full border-2 text-[11px] ${
                            done ? "border-success bg-success text-white" : active ? "border-primary text-fg" : "border-line-strong text-muted"
                          }`}
                        >
                          {done ? <Check className="size-3.5" /> : numberOf(l.id)}
                        </span>
                        <span className="min-w-0 flex-1">{l.title}</span>
                        {!compact && (
                          <span className="inline-flex items-center gap-2 text-xs font-medium text-muted">
                            {done && <span className="rounded-full bg-success-soft px-2 py-0.5 font-bold text-success">Dars ko‘rildi</span>}
                            {l.mediaType === "mp4" ? (
                              <Film className="size-4 transition-all group-hover:scale-125 group-hover:text-primary-ink" />
                            ) : (
                              <Play className="size-4 transition-all group-hover:scale-125 group-hover:text-primary-ink" />
                            )}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
