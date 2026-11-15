import type { Metadata } from "next";
import { PageHead } from "@/components/admin/ui";
import { StudentList, type StudentRow } from "@/components/admin/student-list";
import { requireAdmin } from "@/lib/auth/dal";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Talabalar" };

// Admin sahifalari to'liq sessiyaga bog'liq (Next.js 16 "bloklanuvchi marshrut")
export const instant = false;

const PAGE = 1000; // Supabase bir so'rovda ko'pi bilan shuncha qator qaytaradi

/** Jadvalni sahifalab to'liq o'qiydi (1000 qatordan keyin ma'lumot yo'qolib qolmasligi uchun) */
async function fetchAll<T>(load: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await load(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) break;
  }
  return rows;
}

const fmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Tashkent" });
const formatDate = (iso: string | null) => (iso ? fmt.format(new Date(iso)).replaceAll("/", ".") : null);

export default async function StudentsPage() {
  // Avval administrator ekanini SERVERDA tekshiramiz, shundan keyingina service-role ma'lumot o'qiydi
  await requireAdmin();
  const db = createAdminClient();

  const [students, progress, attempts, lessonsRes] = await Promise.all([
    fetchAll<{ id: string; first_name: string; last_name: string; email: string; created_at: string; profile_visibility: string }>((a, b) =>
      db.from("users").select("id,first_name,last_name,email,created_at,profile_visibility").eq("role", "student").order("created_at", { ascending: false }).range(a, b),
    ),
    fetchAll<{ user_id: string; is_completed: boolean; updated_at: string }>((a, b) =>
      db.from("user_progress").select("user_id,is_completed,updated_at").order("id").range(a, b),
    ),
    fetchAll<{ user_id: string; is_correct: boolean; created_at: string }>((a, b) =>
      db.from("exercise_attempts").select("user_id,is_correct,created_at").order("id").range(a, b),
    ),
    db.from("lessons").select("id", { count: "exact", head: true }).eq("status", "published"),
  ]);
  const totalLessons = lessonsRes.count ?? 0;

  type Agg = { completed: number; attempts: number; correct: number; last: string | null };
  const agg = new Map<string, Agg>();
  const get = (id: string) => {
    let a = agg.get(id);
    if (!a) agg.set(id, (a = { completed: 0, attempts: 0, correct: 0, last: null }));
    return a;
  };
  const later = (cur: string | null, next: string) => (!cur || next > cur ? next : cur);
  for (const p of progress) {
    const a = get(p.user_id);
    if (p.is_completed) a.completed++;
    a.last = later(a.last, p.updated_at);
  }
  for (const t of attempts) {
    const a = get(t.user_id);
    a.attempts++;
    if (t.is_correct) a.correct++;
    a.last = later(a.last, t.created_at);
  }

  const rows: StudentRow[] = students.map((s) => {
    const a = agg.get(s.id) ?? { completed: 0, attempts: 0, correct: 0, last: null };
    return {
      id: s.id,
      name: `${s.first_name} ${s.last_name}`.trim(),
      email: s.email,
      registered: formatDate(s.created_at) ?? "",
      isPublic: s.profile_visibility === "public",
      completed: a.completed,
      attempts: a.attempts,
      accuracy: a.attempts > 0 ? Math.round((a.correct / a.attempts) * 100) : null,
      lastActive: formatDate(a.last),
    };
  });

  return (
    <>
      <PageHead title="Talabalar" subtitle="Ro‘yxatdan o‘tgan talabalar, ularning faolligi va natijalari. Parol va maxfiy ma’lumotlar ko‘rsatilmaydi." />
      <StudentList rows={rows} totalLessons={totalLessons} />
    </>
  );
}
