"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChartNoAxesColumnIncreasing, ExternalLink, Layers, LayoutDashboard, LogOut, Menu, Tags, Users, X } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/ui/logo";

const nav = [
  { href: "/admin-panel", label: "Boshqaruv paneli", icon: LayoutDashboard, exact: true },
  { href: "/admin-panel/kurslar", label: "Kurslar va darslar", icon: Layers },
  { href: "/admin-panel/yonalishlar", label: "Yo‘nalishlar", icon: Tags },
  { href: "/admin-panel/talabalar", label: "Talabalar", icon: Users },
  { href: "/admin-panel/statistika", label: "Statistika", icon: ChartNoAxesColumnIncreasing },
] as const;

export function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const { signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  const content = (
    <div className="flex h-full flex-col">
      <div className="grid justify-items-start gap-1.5 px-2 pb-5 pt-1">
        <Logo />
        <span className="ml-[3px] rounded-md bg-primary-soft px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-primary-ink">ADMIN PANEL</span>
      </div>

      <nav aria-label="Admin menyu" className="grid gap-1">
        {nav.map(({ href, label, icon: Icon, ...rest }) => {
          const active = isActive(href, "exact" in rest ? rest.exact : false);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[15px] font-semibold transition-colors ${
                active ? "bg-primary text-on-primary shadow-glow" : "text-fg-2 hover:bg-surface-2 hover:text-fg"
              }`}
            >
              <Icon className="size-[18px]" /> {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto grid gap-1 border-t border-line pt-4">
        <p className="truncate px-3 pb-1 text-xs text-muted" title={email}>{email}</p>
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-semibold text-fg-2 hover:bg-surface-2 hover:text-fg">
          <ExternalLink className="size-4" /> Saytni ochish
        </Link>
        <button type="button" onClick={() => void signOut()} className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm font-semibold text-fg-2 hover:bg-surface-2 hover:text-fg">
          <LogOut className="size-4" /> Chiqish
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Telefon: yuqori panel */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-bg/90 px-4 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-xl border border-line bg-surface" aria-label="Menyuni ochish">
          <Menu className="size-[18px]" />
        </button>
        <b className="text-[15px]">Admin panel</b>
        <ThemeToggle />
      </div>

      {open && <div className="fixed inset-0 z-40 bg-[#020814]/60 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[260px] border-r border-line bg-surface p-4 transition-transform duration-200 lg:sticky lg:top-0 lg:z-0 lg:h-screen lg:w-auto lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg text-muted lg:hidden" aria-label="Yopish">
          <X className="size-[18px]" />
        </button>
        {content}
      </aside>
    </>
  );
}
