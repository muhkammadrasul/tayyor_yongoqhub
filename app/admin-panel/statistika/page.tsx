import type { Metadata } from "next";
import { BookCheck, Eye, UserRound, Users } from "lucide-react";
import { Card, PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Statistika" };

// Admin sahifalari to'liq sessiyaga bog'liq (Next.js 16 "bloklanuvchi marshrut")
export const instant = false;

const DAYS = 14;
const DEVICE_DAYS = 90;

type DeviceRow = { kind: string; label: string; visits: number; unique_visitors: number };
const DEVICE_GROUPS = [
  { kind: "device", title: "Qurilma turi" },
  { kind: "os", title: "Operatsion tizim" },
  { kind: "browser", title: "Brauzer" },
];

type Visit = { day: string; visits: number; unique_visitors: number };
type Popular = { lesson_id: string; lesson_title: string; course_title: string; started: number; completed: number };
type ErrorRate = { exercise_id: string; lesson_title: string; exercise_type: string; prompt_uz: string; attempts: number; wrong: number; error_rate: number };

const TYPE_LABEL: Record<string, string> = { quiz: "Test (ABCD)", fill_blank: "Bo‘sh joy", cpp_code: "C++ topshiriq" };

export default async function StatisticsPage() {
  await requireAdmin(); // serverda tekshiriladi; quyidagi RPC funksiyalar bazada yana tekshiradi (is_admin)
  const db = await createClient();

  const [visitsRes, popularRes, errorsRes, studentsRes, doneRes, devicesRes] = await Promise.all([
    db.rpc("admin_visits_by_day", { p_days: DAYS }),
    db.rpc("admin_popular_lessons", { p_limit: 10 }),
    db.rpc("admin_exercise_error_rates", { p_limit: 10 }),
    db.from("users").select("id", { count: "exact", head: true }).eq("role", "student"),
    db.from("user_progress").select("id", { count: "exact", head: true }).eq("is_completed", true),
    db.rpc("admin_device_stats", { p_days: DEVICE_DAYS }), // bazada hali qo'shilmagan bo'lsa, sahifa buzilmaydi
  ]);
  const devices = (devicesRes.error ? [] : (devicesRes.data ?? [])) as DeviceRow[];
  const deviceGroups = DEVICE_GROUPS.map((g) => {
    const rows = devices.filter((d) => d.kind === g.kind).map((d) => ({ ...d, visits: Number(d.visits) }));
    return { ...g, rows, total: rows.reduce((n, r) => n + r.visits, 0) };
  });

  const failed = [visitsRes, popularRes, errorsRes].some((r) => r.error);
  const visits = (visitsRes.data ?? []) as Visit[];
  const popular = (popularRes.data ?? []) as Popular[];
  const errors = (errorsRes.data ?? []) as ErrorRate[];

  const totalVisits = visits.reduce((n, v) => n + Number(v.visits), 0);
  const peakUnique = visits.reduce((n, v) => Math.max(n, Number(v.unique_visitors)), 0);
  const maxVisits = Math.max(1, ...visits.map((v) => Number(v.visits)));

  const tiles = [
    { icon: Eye, label: `Tashriflar (${DAYS} kun)`, value: totalVisits },
    { icon: UserRound, label: "Eng ko‘p kunlik tashrif buyuruvchilar", value: peakUnique },
    { icon: Users, label: "Ro‘yxatdan o‘tgan talabalar", value: studentsRes.count ?? 0 },
    { icon: BookCheck, label: "Tugatilgan darslar", value: doneRes.count ?? 0 },
  ];

  return (
    <>
      <PageHead title="Statistika" subtitle="Tashriflar, mashhur darslar va xato ko‘p qilinadigan mashqlar." />

      {failed && (
        <p role="alert" className="mb-4 rounded-xl border border-line-strong bg-danger-soft px-4 py-3 text-sm text-danger">
          Statistikaning bir qismi yuklanmadi. Sahifani yangilab ko‘ring.
        </p>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(({ icon: Icon, label, value }) => (
          <Card key={label} className="!p-5">
            <div className="mb-3 flex items-start justify-between gap-2 text-[13px] font-semibold text-muted">
              {label}
              <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-primary-soft text-primary-ink"><Icon className="size-[17px]" /></span>
            </div>
            <b className="block text-[30px] font-extrabold leading-tight">{value}</b>
          </Card>
        ))}
      </div>

      <Card className="mb-6">
        <h2 className="mb-1 text-lg font-bold">Kunlik tashriflar</h2>
        <p className="mb-5 text-sm text-muted">So‘nggi {DAYS} kun. Sahifa ochilishi (har bir sahifa bir sessiyada bir marta) va kuniga takrorlanmaydigan tashrif buyuruvchilar. Shaxsiy ma’lumot saqlanmaydi.</p>
        {visits.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">Hali tashrif qayd etilmagan. Saytga kirishlar shu yerda ko‘rinadi.</p>
        ) : (
          <div className="flex h-44 items-end gap-2 overflow-x-auto pb-1" role="img" aria-label="Kunlik tashriflar diagrammasi">
            {visits.map((v) => (
              <div key={v.day} className="flex h-full min-w-9 flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-xs font-bold">{v.visits}</span>
                <div className="w-full rounded-t-md bg-primary" style={{ height: `${Math.max(4, (Number(v.visits) / maxVisits) * 100)}%` }} title={`${v.day}: ${v.visits} tashrif, ${v.unique_visitors} kishi`} />
                <span className="text-[11px] text-muted">{v.day.slice(5).replace("-", ".")}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="mb-6">
        <h2 className="mb-1 text-lg font-bold">Qaysi qurilmalardan kirilgan</h2>
        <p className="mb-5 text-sm text-muted">
          So‘nggi {DEVICE_DAYS} kun, tashriflar ulushi bo‘yicha. Hisob qurilma statistikasi yoqilgan kundan boshlanadi; IP va shaxsiy ma’lumot saqlanmaydi.
        </p>
        {deviceGroups[0].total === 0 ? (
          <p className="py-6 text-center text-sm text-muted">Hali qurilma ma’lumoti yig‘ilmagan. Yangi tashriflar shu yerda ko‘rinadi.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {deviceGroups.map((g) => (
              <div key={g.kind} className="min-w-0">
                <h3 className="mb-3 text-sm font-bold text-muted">{g.title}</h3>
                <ul className="grid grid-cols-1 gap-3">
                  {g.rows.map((r) => {
                    const pct = Math.round((r.visits / g.total) * 100);
                    return (
                      <li key={r.label} className="text-sm">
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <b className="truncate">{r.label}</b>
                          <span className="shrink-0 text-xs text-muted"><b className="text-fg">{pct}%</b> · {r.visits}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-primary-soft">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(3, pct)}%` }} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* min-w-0: uzun dars nomi kartani ekrandan kengaytirib yubormasligi uchun */}
        <Card className="min-w-0">
          <h2 className="mb-1 text-lg font-bold">Mashhur darslar</h2>
          <p className="mb-4 text-sm text-muted">Nechta talaba boshlagan va tugatgan.</p>
          {popular.length === 0 || popular.every((p) => Number(p.started) === 0) ? (
            <p className="py-6 text-center text-sm text-muted">Hali hech kim dars boshlamagan.</p>
          ) : (
            <ol className="grid grid-cols-1 gap-2.5">
              {popular.filter((p) => Number(p.started) > 0).map((p) => (
                <li key={p.lesson_id} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-2.5 text-sm">
                  <span className="min-w-0">
                    <b className="block truncate">{p.lesson_title}</b>
                    <small className="text-muted">{p.course_title}</small>
                  </span>
                  <span className="shrink-0 text-right text-xs text-muted">
                    <b className="text-fg">{p.started}</b> boshlagan<br />
                    <b className="text-fg">{p.completed}</b> tugatgan
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <Card className="min-w-0">
          <h2 className="mb-1 text-lg font-bold">Xato ko‘p qilinadigan mashqlar</h2>
          <p className="mb-4 text-sm text-muted">Noto‘g‘ri javoblar ulushi bo‘yicha. Qiyin yoki tushunarsiz mashqlarni shu yerdan topasiz.</p>
          {errors.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">Hali mashq yechilmagan.</p>
          ) : (
            <ol className="grid grid-cols-1 gap-2.5">
              {errors.map((e) => (
                <li key={e.exercise_id} className="rounded-xl border border-line px-3.5 py-2.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <b className="truncate">{e.lesson_title}</b>
                    <span className="shrink-0 rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-bold text-danger">{e.error_rate}% xato</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-muted">{e.prompt_uz}</p>
                  <small className="text-muted">{TYPE_LABEL[e.exercise_type] ?? e.exercise_type} · {e.wrong} / {e.attempts} noto‘g‘ri</small>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </>
  );
}
