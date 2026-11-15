import {
  Bot, CodeXml, Cpu, Database, GitBranch, Globe, Layers, Monitor, Palette, Server,
  ShieldCheck, Smartphone, Sigma, Terminal, type LucideIcon,
} from "lucide-react";

/**
 * Administrator kategoriya uchun tanlay oladigan ikonkalar ro'yxati.
 * Yangi ikonka kerak bo'lsa, shu yerga qo'shiladi.
 */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "code-xml": CodeXml,
  "git-branch": GitBranch,
  globe: Globe,
  database: Database,
  monitor: Monitor,
  "shield-check": ShieldCheck,
  bot: Bot,
  smartphone: Smartphone,
  cpu: Cpu,
  server: Server,
  terminal: Terminal,
  palette: Palette,
  sigma: Sigma,
};

/** Tanlash mumkin bo'lgan ikonka nomlari (server tekshiruvi ham shundan foydalanadi) */
export const CATEGORY_ICON_NAMES = Object.keys(CATEGORY_ICONS);

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = CATEGORY_ICONS[name] ?? Layers;
  return <Icon className={className} aria-hidden="true" />;
}
