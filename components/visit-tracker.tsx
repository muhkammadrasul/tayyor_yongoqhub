"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Har bir sahifa tashrifini (brauzer sessiyasida bir sahifa uchun bir marta) statistika uchun yuboradi. */
export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin-panel")) return;
    try {
      const key = `yh-visit:${pathname}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // sessionStorage yopiq bo'lsa ham yuboraveramiz
    }
    void fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
