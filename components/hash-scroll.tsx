"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Bo'limga silliq o'tadi. Sarlavha balandligi uchun bo'sh joy CSS dagi `scroll-padding-top` dan olinadi. */
const goTo = (el: Element) => el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });

/**
 * «Kurslarni ko'rish» kabi shu sahifadagi bo'limga olib boradigan havolalarni ishonchli qiladi:
 *  - havola bosilganda bo'limga silliq o'tadi (manzilda #bo'lim allaqachon turgan bo'lsa ham);
 *  - boshqa sahifadan #bo'lim bilan kelinganda, bo'lim paydo bo'lishini kutib, unga o'tadi.
 */
export function HashScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;

      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || url.hash.length < 2) return;
      const section = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!section) return;

      // preventDefault: Next.js Link o'z navigatsiyasini qilmaydi, o'tishni shu yerda o'zimiz bajaramiz
      e.preventDefault();
      if (url.hash !== location.hash || url.search !== location.search) history.pushState(null, "", url.pathname + url.search + url.hash);
      goTo(section);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const giveUpAt = performance.now() + 3000; // bo'lim sahifaga keyinroq yuklanishi mumkin
    let frame = 0;
    const tick = () => {
      const section = document.getElementById(id);
      if (section) return goTo(section);
      if (performance.now() < giveUpAt) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
