"use client";

import { Moon, Sun } from "lucide-react";
import { iconBtn } from "@/lib/ui";

export function ThemeToggle() {
  function toggle() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("yh-theme", next);
    } catch {
      /* xotira yopiq bo'lishi mumkin */
    }
  }

  return (
    <button type="button" onClick={toggle} className={iconBtn} aria-label="Yorug‘ yoki qorong‘i rejimga o‘tish">
      {/* Ikkalasi chiziladi, kerakligi CSS orqali ko'rsatiladi (hydration xatosisiz) */}
      <Sun className="size-[18px] dark:hidden" />
      <Moon className="hidden size-[18px] dark:block" />
    </button>
  );
}
