"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

/** «Ortga» tugmasi: oldingi sahifaga qaytaradi. Sahifa to'g'ridan-to'g'ri ochilgan bo'lsa, bosh sahifaga o'tadi. */
export function BackButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="inline-flex h-9 items-center gap-2 rounded-full border border-line-strong px-3.5 text-sm font-semibold text-fg-2 transition-colors hover:border-primary hover:text-fg"
    >
      <ArrowLeft className="size-4" /> Ortga
    </button>
  );
}
