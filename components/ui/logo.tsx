import Link from "next/link";

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 whitespace-nowrap text-[23px] font-extrabold tracking-[-0.03em]" aria-label="Yong‘oq Hub — bosh sahifa">
      <span className="grid size-[38px] place-items-center rounded-xl bg-primary text-xl font-extrabold text-on-primary shadow-glow">Y</span>
      <span className={onDark ? "text-white" : "text-fg"}>
        Yong‘oq{" "}
        <b
          className={
            onDark
              ? "font-extrabold text-[#ffd34d]"
              : "font-extrabold text-primary-ink dark:text-primary-ink"
          }
        >
          Hub
        </b>
      </span>
    </Link>
  );
}
