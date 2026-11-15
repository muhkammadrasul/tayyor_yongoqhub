import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { BackButton } from "@/components/admin/back-button";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: { default: "Admin panel", template: "%s — Admin" },
  // Qidiruv tizimlari admin panelni ko'rsatmasin
  robots: { index: false, follow: false },
};

// Admin panel har doim sessiyani o'qiydi va kam odam ochadi, shuning uchun oldindan yuklash o'chiriladi
export const prefetch = "force-disabled";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen animate-pulse bg-bg-soft" aria-hidden="true" />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

/**
 * Administrator ekanini SERVERDA tekshiradi. Boshqalar bosh sahifaga yo'naltiriladi.
 * (Bu tekshiruv sahifalarda va har bir admin amalida yana takrorlanadi.)
 */
async function AdminGate({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="grid min-h-screen flex-1 bg-bg-soft lg:grid-cols-[260px_1fr]">
      <AdminSidebar email={admin.email} />
      <main className="min-w-0 px-4 py-6 sm:px-8 sm:py-9">
        <div className="mx-auto max-w-[1080px]">
          <BackButton />
          {children}
        </div>
      </main>
    </div>
  );
}
