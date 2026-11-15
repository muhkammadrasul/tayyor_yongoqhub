"use client";

import { Search, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Card, adminInput } from "@/components/admin/ui";

export type StudentRow = {
  id: string;
  name: string;
  email: string;
  registered: string;
  isPublic: boolean;
  completed: number;
  attempts: number;
  accuracy: number | null;
  lastActive: string | null;
};

export function StudentList({ rows, totalLessons }: { rows: StudentRow[]; totalLessons: number }) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? rows.filter((r) => r.name.toLowerCase().includes(s) || r.email.toLowerCase().includes(s)) : rows;
  }, [q, rows]);

  if (rows.length === 0) {
    return (
      <Card className="grid justify-items-center gap-2 py-12 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary-ink"><Users className="size-6" /></span>
        <h2 className="text-lg font-bold">Hali talaba yo‘q</h2>
        <p className="max-w-md text-sm text-muted">Foydalanuvchilar sayt orqali ro‘yxatdan o‘tgach, ular shu yerda ko‘rinadi. Administratorning o‘zi talabalar ro‘yxatiga kirmaydi.</p>
      </Card>
    );
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ism yoki email bo‘yicha qidirish" className={`${adminInput} pl-10`} aria-label="Talabalarni qidirish" />
        </div>
        <p className="text-sm text-muted">
          Jami: <b className="text-fg">{rows.length}</b> ta{q.trim() && <> · topildi: <b className="text-fg">{shown.length}</b></>}
        </p>
      </div>

      <Card className="!p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-line bg-surface-2 text-xs font-bold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Talaba</th>
                <th className="px-4 py-3">Ro‘yxatdan o‘tgan</th>
                <th className="px-4 py-3">Tugatgan darslar</th>
                <th className="px-4 py-3">Mashq urinishlari</th>
                <th className="px-4 py-3">Aniqlik</th>
                <th className="px-4 py-3">Oxirgi faollik</th>
                <th className="px-4 py-3">Profil</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} className="border-b border-line last:border-0 hover:bg-surface-2">
                  <td className="px-4 py-3">
                    <div className="font-semibold">{r.name || "Ism kiritilmagan"}</div>
                    <div className="text-xs text-muted">{r.email}</div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{r.registered}</td>
                  <td className="px-4 py-3">
                    <b>{r.completed}</b>
                    <span className="text-muted"> / {totalLessons}</span>
                    {totalLessons > 0 && (
                      <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-surface-3" aria-hidden="true">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, Math.round((r.completed / totalLessons) * 100))}%` }} />
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">{r.attempts}</td>
                  <td className="px-4 py-3">{r.accuracy === null ? <span className="text-muted">—</span> : `${r.accuracy}%`}</td>
                  <td className="whitespace-nowrap px-4 py-3">{r.lastActive ?? <span className="text-muted">Faollik yo‘q</span>}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold ${r.isPublic ? "bg-success-soft text-success" : "bg-surface-3 text-fg-2"}`}>
                      {r.isPublic ? "Ochiq" : "Yopiq"}
                    </span>
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted">Hech narsa topilmadi.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
