"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import {
  ChevronDown, CircleHelp, HeartHandshake, LayoutGrid, Menu, Route, Search, Star, X,
} from "lucide-react";
import { UserMenu } from "@/components/auth/user-menu";
import { CategoryIcon } from "@/components/ui/category-icon";
import { Logo } from "@/components/ui/logo";
import { SearchDialog } from "@/components/search-dialog";
import { SoundMenuItem, SoundToggle } from "@/components/sound-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { iconBtn } from "@/lib/ui";
import type { Category, CourseSummary } from "@/lib/types";

type Props = { categories: Category[]; courses: CourseSummary[] };

const navBtn =
  "inline-flex w-full items-center justify-between gap-1.5 rounded-[10px] px-3.5 py-3 text-base font-semibold text-fg transition-colors hover:text-primary-ink lg:w-auto lg:py-2 lg:text-[15.5px]";

const ddLink =
  "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[15px] font-medium text-fg-2 hover:bg-primary-soft hover:text-fg";

export function SiteHeader({ categories, courses }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDd, setOpenDd] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const closeMenu = () => {
    setMenuOpen(false);
    setOpenDd(null);
  };
  const toggleDd = (id: string) => setOpenDd((cur) => (cur === id ? null : id));

  return (
    <header className="sticky top-0 z-40 h-[76px] border-b border-line bg-bg/90 backdrop-blur-lg">
      <div className="mx-auto flex h-full w-[min(1200px,100%-32px)] items-center gap-2 sm:w-[min(1200px,100%-40px)] sm:gap-3 lg:gap-5">
        <Logo />

        <nav
          aria-label="Asosiy menyu"
          className={`${
            menuOpen ? "flex" : "hidden"
          } absolute inset-x-0 top-[76px] max-h-[calc(100vh-76px)] flex-col overflow-y-auto border-b border-line bg-surface p-3 pb-4 shadow-pop lg:static lg:mx-auto lg:flex lg:max-h-none lg:flex-row lg:items-center lg:gap-0.5 lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
        >
          <button
            type="button"
            className={`${navBtn} min-[400px]:hidden`}
            onClick={() => {
              closeMenu();
              setSearchOpen(true);
            }}
          >
            <span className="inline-flex items-center gap-2"><Search className="size-4" /> Kurslarni qidirish</span>
          </button>
          <Link href="/" onClick={closeMenu} className={navBtn}>
            Bosh sahifa
          </Link>

          <div className="group relative w-full lg:w-auto">
            <button type="button" className={navBtn} aria-haspopup="true" aria-expanded={openDd === "courses"} onClick={() => toggleDd("courses")}>
              Kurslar <ChevronDown className="size-4 transition-transform group-hover:lg:rotate-180" />
            </button>
            <div
              className={`${
                openDd === "courses" ? "block" : "hidden"
              } pb-1.5 pl-2.5 lg:absolute lg:left-0 lg:top-full lg:block lg:min-w-[250px] lg:translate-y-1.5 lg:rounded-2xl lg:border lg:border-line lg:bg-surface lg:p-2 lg:opacity-0 lg:shadow-pop lg:invisible lg:transition-all lg:duration-200 lg:group-hover:visible lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:visible lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100`}
            >
              <span className="absolute inset-x-0 -top-3.5 hidden h-3.5 lg:block" aria-hidden="true" />
              {categories.map((c) => (
                <Link key={c.id} href={`/?cat=${c.slug}#kurslar`} onClick={closeMenu} className={ddLink}>
                  <CategoryIcon name={c.icon} className="size-[18px] text-primary-ink" />
                  {c.title}
                </Link>
              ))}
              <Link href="/#kurslar" onClick={closeMenu} className={`${ddLink} font-bold text-fg lg:mt-1 lg:rounded-t-none lg:border-t lg:border-line`}>
                <LayoutGrid className="size-[18px] text-primary-ink" />
                Barcha kurslar
              </Link>
            </div>
          </div>

          <div className="group relative w-full lg:w-auto">
            <button type="button" className={navBtn} aria-haspopup="true" aria-expanded={openDd === "platform"} onClick={() => toggleDd("platform")}>
              Platforma <ChevronDown className="size-4 transition-transform group-hover:lg:rotate-180" />
            </button>
            <div
              className={`${
                openDd === "platform" ? "block" : "hidden"
              } pb-1.5 pl-2.5 lg:absolute lg:left-0 lg:top-full lg:block lg:min-w-[250px] lg:translate-y-1.5 lg:rounded-2xl lg:border lg:border-line lg:bg-surface lg:p-2 lg:opacity-0 lg:shadow-pop lg:invisible lg:transition-all lg:duration-200 lg:group-hover:visible lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:visible lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100`}
            >
              <span className="absolute inset-x-0 -top-3.5 hidden h-3.5 lg:block" aria-hidden="true" />
              <Link href="/#biz-haqimizda" onClick={closeMenu} className={ddLink}><HeartHandshake className="size-[18px] text-primary-ink" />Biz haqimizda</Link>
              <Link href="/#qanday-ishlaydi" onClick={closeMenu} className={ddLink}><Route className="size-[18px] text-primary-ink" />Qanday ishlaydi</Link>
              <Link href="/#afzalliklar" onClick={closeMenu} className={ddLink}><Star className="size-[18px] text-primary-ink" />Afzalliklar</Link>
              <Link href="/#savollar" onClick={closeMenu} className={ddLink}><CircleHelp className="size-[18px] text-primary-ink" />Savol-javob</Link>
            </div>
          </div>

          <Link href="/#aloqa" onClick={closeMenu} className={navBtn}>
            Aloqa
          </Link>
          <SoundMenuItem className={`${navBtn} min-[400px]:hidden`} />
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2 lg:ml-0">
          {/* Juda tor telefonlarda (400 px dan kichik) qidiruv tugmasi menyu ichiga ko'chadi */}
          <button type="button" className={`${iconBtn} max-[399px]:hidden`} onClick={() => setSearchOpen(true)} aria-label="Kurslarni qidirish">
            <Search className="size-[18px]" />
          </button>
          <SoundToggle className="max-[399px]:hidden" />
          <ThemeToggle />
          <UserMenu />
          <button
            type="button"
            className={`${iconBtn} lg:hidden`}
            onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
            aria-label={menuOpen ? "Menyuni yopish" : "Menyuni ochish"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="size-[18px]" /> : <Menu className="size-[18px]" />}
          </button>
        </div>
      </div>

      <SearchDialog open={searchOpen} onClose={closeSearch} courses={courses} categories={categories} />
    </header>
  );
}
