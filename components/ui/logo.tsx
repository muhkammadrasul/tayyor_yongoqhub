import Link from "next/link";

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[19px] font-extrabold tracking-[-0.03em] sm:gap-2.5 sm:text-[23px]" aria-label="Yong‘oq Hub — bosh sahifa">
      <span className="grid size-[34px] place-items-center rounded-xl bg-primary text-lg font-extrabold text-on-primary shadow-glow sm:size-[38px] sm:text-xl">Y</span>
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
