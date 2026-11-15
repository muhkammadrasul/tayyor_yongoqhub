"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, SearchX } from "lucide-react";
import type { Category, CourseSummary } from "@/lib/types";

type Props = {
  open: boolean;
  onClose: () => void;
  courses: CourseSummary[];
  categories: Category[];
};

export function SearchDialog({ open, onClose, courses, categories }: Props) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const term = q.toLowerCase().trim();
    const catTitle = (slug: string | null) => categories.find((c) => c.slug === slug)?.title ?? "";
    return courses.filter(
      (c) => !term || `${c.title} ${c.description ?? ""} ${catTitle(c.categorySlug)}`.toLowerCase().includes(term),
    );
  }, [q, courses, categories]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-start justify-items-center bg-[#020814]/60 px-5 pt-[11vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Kurslarni qidirish"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-[640px] overflow-hidden rounded-[22px] border border-line bg-surface shadow-pop">
        <div className="flex h-16 items-center gap-3 border-b border-line px-5 text-muted">
          <Search className="size-5 shrink-0" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="search"
            placeholder="Kurs nomi yoki mavzu..."
            className="h-full min-w-0 flex-1 bg-transparent text-[17px] text-fg outline-none placeholder:text-muted"
            autoComplete="off"
          />
          <kbd className="rounded-md border border-line bg-surface-2 px-2 py-0.5 text-xs font-semibold">Esc</kbd>
        </div>
        <div className="max-h-[52vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="grid place-items-center gap-2 px-5 py-10 text-center text-muted">
              <SearchX className="size-7" />
              {courses.length === 0 ? "Hozircha kurslar qo‘shilmagan." : `«${q}» bo‘yicha kurs topilmadi.`}
            </div>
          ) : (
            results.map((c) => (
              <Link
                key={c.id}
                href={`/kurslar/${c.slug}`}
                onClick={onClose}
                className="flex items-center gap-3.5 rounded-xl p-2.5 hover:bg-primary-soft focus-visible:bg-primary-soft"
              >
                <span className="relative h-[46px] w-[62px] shrink-0 overflow-hidden rounded-[9px] bg-gradient-to-br from-[#12275c] to-[#2b4bb3]">
                  {c.coverUrl && <Image src={c.coverUrl} alt="" fill sizes="62px" className="object-cover" />}
                </span>
                <span>
                  <b className="block text-[15.5px] font-semibold">{c.title}</b>
                  <small className="text-[13px] text-muted">{c.lessonCount} ta dars</small>
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
