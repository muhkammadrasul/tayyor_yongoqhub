"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

/** «Ortga» tugmasi: foydalanuvchini oldingi sahifasiga qaytaradi. Admin bosh sahifasida ko'rinmaydi. */
export function BackButton() {
  const router = useRouter();
  const pathname = usePathname();
  const isDashboard = pathname === "/admin-panel";

  function goBack() {
    // Oldingi sahifa bo'lmasa (masalan, havola to'g'ridan-to'g'ri ochilgan): ichki sahifadan admin bosh sahifasiga,
    // admin bosh sahifasidan esa saytning bosh sahifasiga o'tadi
    if (window.history.length > 1) router.back();
    else router.push(isDashboard ? "/" : "/admin-panel");
  }

  return (
    <button
      type="button"
      onClick={goBack}
      className="mb-4 inline-flex h-9 items-center gap-2 rounded-full border border-line-strong px-3.5 text-sm font-semibold text-fg-2 transition-colors hover:border-primary hover:text-fg"
    >
      <ArrowLeft className="size-4" /> Ortga
    </button>
  );
}
