import { Suspense } from "react";
import { PageShell } from "@/components/page-shell";
import { AuthForm } from "@/components/auth/auth-form";

/** /kirish va /royxatdan-otish uchun umumiy sahifa maketi */
export function AuthPage({ mode }: { mode: "login" | "signup" }) {
  return (
    <PageShell>
      <div className="relative overflow-hidden px-5 py-12 sm:py-16" style={{ background: "var(--hero-bg)" }}>
        <div className="mx-auto w-full max-w-[460px] rounded-[22px] border border-line bg-surface p-7 shadow-pop sm:p-9">
          {/* useSearchParams (?next=...) uchun Suspense kerak */}
          <Suspense fallback={<div className="h-[460px]" />}>
            <AuthForm mode={mode} />
          </Suspense>
        </div>
      </div>
    </PageShell>
  );
}
