/** Tugmalar uchun umumiy Tailwind sinflari (Link va button uchun bir xil) */
const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] font-semibold transition-all duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-55";

const variants = {
  primary: "bg-primary text-on-primary shadow-glow hover:-translate-y-px hover:bg-primary-hover",
  outline: "border-[1.5px] border-primary bg-transparent text-fg hover:bg-primary hover:text-on-primary",
  secondary: "border border-line bg-surface text-fg hover:border-line-strong hover:bg-surface-2",
  ghost: "text-fg-2 hover:bg-surface-2 hover:text-fg",
} as const;

const sizes = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-[18px] text-[15px]",
  lg: "h-[52px] px-7 text-base",
} as const;

export function btn(variant: keyof typeof variants = "primary", size: keyof typeof sizes = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`.trim();
}

/** Kvadrat ikonka tugmasi (qidiruv, rejim, menyu) */
export const iconBtn =
  "inline-grid size-10 place-items-center rounded-xl border border-line bg-surface text-fg-2 transition-colors hover:border-primary hover:text-fg";
