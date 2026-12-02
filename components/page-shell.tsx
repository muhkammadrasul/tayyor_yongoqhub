import { Suspense, type ReactNode } from "react";
import { BackButton } from "@/components/back-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Logo } from "@/components/ui/logo";
import { getCatalog } from "@/lib/catalog";

/** Header + asosiy qism + footer. Ichki sahifalar uchun umumiy maket. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Header kurslar ro'yxatini o'qiydi (keshdan), shuning uchun u sahifani kutdirmasligi uchun Suspense ichida */}
      <Suspense fallback={<HeaderFallback />}>
        <ShellHeader />
      </Suspense>
      <main className="flex-1">
        <div className="mx-auto w-[min(1200px,100%-40px)] py-3">
          <BackButton />
        </div>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

async function ShellHeader() {
  const { categories, courses } = await getCatalog();
  return <SiteHeader categories={categories} courses={courses} />;
}

/** Ma'lumot kelguncha ko'rinadigan oddiy header (balandligi asl header bilan bir xil, sakramaydi) */
function HeaderFallback() {
  return (
    <header className="sticky top-0 z-40 h-[76px] border-b border-line bg-bg/90 backdrop-blur-lg">
      <div className="mx-auto flex h-full w-[min(1200px,100%-40px)] items-center">
        <Logo />
      </div>
    </header>
  );
}
