import type { ReactNode } from "react";

export const adminInput =
  "h-11 w-full rounded-xl border border-line-strong bg-bg px-3.5 text-[16px] text-fg outline-none transition focus:border-primary focus:ring-4 focus:ring-primary-soft placeholder:text-muted disabled:opacity-60";

export const adminTextarea =
  "w-full resize-y rounded-xl border border-line-strong bg-bg px-3.5 py-3 text-[16px] leading-relaxed text-fg outline-none transition focus:border-primary focus:ring-4 focus:ring-primary-soft placeholder:text-muted";

export function PageHead({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[26px] font-extrabold leading-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-surface p-5 sm:p-6 ${className}`}>{children}</section>;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5 text-[13px] font-bold text-fg-2">
      {label}
      {children}
      {hint && <small className="text-xs font-normal text-muted">{hint}</small>}
    </label>
  );
}

export function StatusBadge({ status }: { status: "draft" | "published" | string }) {
  const published = status === "published";
  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-bold ${
        published ? "bg-success-soft text-success" : "bg-primary-soft text-primary-ink"
      }`}
    >
      <span className={`size-1.5 rounded-full ${published ? "bg-success" : "bg-primary"}`} />
      {published ? "Nashr qilingan" : "Qoralama"}
    </span>
  );
}
