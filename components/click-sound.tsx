"use client";

import { useEffect } from "react";
import { playSound, preloadSound } from "@/lib/sound/engine";
import { isSoundOn } from "@/lib/sound/preference";
import { unclasp } from "@/lib/sound/unclasp";

/** Saytdagi har qanday tugma yoki havola bosilganda "Unclasp" tovushini chaladi. */
const CLICKABLE = 'button, a[href], [role="button"], [role="switch"], [role="tab"], [role="menuitem"], summary, label[for], input[type="submit"], input[type="button"]';

export function ClickSound() {
  useEffect(() => {
    preloadSound(unclasp);
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.(CLICKABLE);
      if (!el) return;
      if (el.matches(":disabled, [aria-disabled='true']")) return;
      if (!isSoundOn()) return; // foydalanuvchi tovushni o'chirib qo'ygan
      playSound(unclasp).catch(() => undefined);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
