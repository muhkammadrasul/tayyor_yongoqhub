/**
 * Admin sahifasi bazadan ma'lumot olayotganda ko'rsatiladigan skelet.
 * Yon menyu joyida qoladi, faqat o'ng tomon yangilanadi (sahifalar orasida o'tish shu tufayli tez ko'rinadi).
 */
export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Yuklanmoqda" className="animate-pulse">
      <div className="mb-7 h-8 w-64 rounded-lg bg-surface-3" />
      <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[110px] rounded-2xl bg-surface-2" />
        ))}
      </div>
      <div className="h-[280px] rounded-2xl bg-surface-2" />
    </div>
  );
}
