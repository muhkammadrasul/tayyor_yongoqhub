"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronDown, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { btn, iconBtn } from "@/lib/ui";

export function initials(first?: string, last?: string, email?: string) {
  const s = `${first ?? ""} ${last ?? ""}`.trim() || email || "?";
  return s
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function Avatar({ url, label, className = "size-8 text-[13px]" }: { url?: string | null; label: string; className?: string }) {
  // Avatar URL foydalanuvchi kiritgan tashqi manzil bo'lishi mumkin, shuning uchun oddiy <img> ishlatiladi
  /* eslint-disable-next-line @next/next/no-img-element */
  if (url) return <img src={url} alt="" className={`${className} rounded-full object-cover`} referrerPolicy="no-referrer" />;
  return <span className={`${className} grid place-items-center rounded-full bg-primary font-extrabold text-on-primary`}>{label}</span>;
}

export function UserMenu() {
  const { user, profile, loading, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (loading) {
    return <div className="h-10 w-10 animate-pulse rounded-xl bg-surface-2 sm:w-[190px]" aria-hidden="true" />;
  }

  if (!user) {
    return (
      <>
        {/* max-sm:hidden — telefonda yashiriladi. (btn() ichida inline-flex bor, shuning uchun oddiy «hidden» ishlamaydi) */}
        <Link href="/kirish" className={btn("ghost", "md", "gap-1.5 text-fg max-sm:hidden")}>
          <UserRound className="size-[18px] text-primary-ink" />
          Kirish
        </Link>
        <Link href="/royxatdan-otish" className={btn("primary", "md", "max-sm:hidden")}>
          Ro‘yxatdan o‘tish
        </Link>
        <Link href="/kirish" className={`${iconBtn} sm:hidden`} aria-label="Kirish">
          <UserRound className="size-[18px]" />
        </Link>
      </>
    );
  }

  const first = profile?.first_name || user.email.split("@")[0];
  const fullName = `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim() || user.email;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Profil menyusi"
        className="flex h-10 items-center gap-2 rounded-full border border-line bg-surface py-0 pl-1 pr-1 text-sm font-bold sm:pr-3"
      >
        <Avatar url={profile?.avatar_url} label={initials(profile?.first_name, profile?.last_name, user.email)} />
        <span className="hidden max-w-[110px] truncate sm:inline">{first}</span>
        {/* Telefonda joy tejash uchun faqat avatar ko'rinadi */}
        <ChevronDown className="hidden size-4 text-muted sm:block" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-[calc(100%+8px)] z-50 min-w-[220px] rounded-2xl border border-line bg-surface p-1.5 shadow-pop">
          <div className="mb-1.5 border-b border-line px-3 pb-3 pt-2">
            <b className="block truncate text-sm">{fullName}</b>
            <small className="block truncate text-xs text-muted">{user.email}</small>
          </div>
          <Link href="/profil" role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-[9px] px-3 py-2.5 text-sm font-semibold text-fg-2 hover:bg-surface-2 hover:text-fg">
            <UserRound className="size-4" /> Mening profilim
          </Link>
          {profile?.role === "admin" && (
            <Link href="/admin-panel" role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-[9px] bg-primary-soft px-3 py-2.5 text-sm font-bold text-fg hover:bg-primary hover:text-on-primary">
              <ShieldCheck className="size-4" /> Admin panel
            </Link>
          )}
          <Link href="/#kurslar" role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-[9px] px-3 py-2.5 text-sm font-semibold text-fg-2 hover:bg-surface-2 hover:text-fg">
            <BookOpen className="size-4" /> Kurslar
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              void signOut();
            }}
            className="flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2.5 text-left text-sm font-semibold text-fg-2 hover:bg-surface-2 hover:text-fg"
          >
            <LogOut className="size-4" /> Chiqish
          </button>
        </div>
      )}
    </div>
  );
}
