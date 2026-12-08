import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CircleCheck, CircleX, Dumbbell, ShieldCheck, Target, TrendingUp } from "lucide-react";
import { ProfileEditor } from "@/components/profile/profile-editor";
import { PageShell } from "@/components/page-shell";
import { requireUser } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { btn } from "@/lib/ui";

export const metadata: Metadata = { title: "Mening profilim" };

// Bu sahifa tizimga kirgan foydalanuvchi sessiyasini o'qiydi (token muddati vaqtga bog'liq).
// Havola ustiga kelganda oldindan yuklash o'chiriladi: Next.js 16 qo'llanmasi shunday sahifalar uchun shuni tavsiya qiladi.
export const prefetch = "force-disabled";

export default function ProfilePage() {
  return (
    <PageShell>
      {/* Sessiya so'rov vaqtida o'qiladi, shuning uchun Suspense ichida */}
      <Suspense fallback={<div className="mx-auto h-[600px] w-[min(1100px,100%-40px)] animate-pulse rounded-2xl bg-surface-2" />}>
        <ProfileContent />
      </Suspense>
    </PageShell>
  );
}

type AttemptRow = {
  id: string;
  is_correct: boolean;
  created_at: string;
  lessons: { title: string } | { title: string }[] | null;
};

async function ProfileContent() {
  const user = await requireUser("/profil");
  const supabase = await createClient();

  const [profileRes, lessonsRes, progressRes, attemptsRes] = await Promise.all([
    supabase.from("users").select("first_name,last_name,avatar_url,interests,profile_visibility,created_at").eq("id", user.id).single(),
    supabase.from("lessons").select("id", { count: "exact", head: true }),
    supabase.from("user_progress").select("quiz_score,quiz_done,is_completed").eq("user_id", user.id),
    supabase
      .from("exercise_attempts")
      .select("id,is_correct,created_at,lessons(title)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const profile = profileRes.data;
  const totalLessons = lessonsRes.count ?? 0;
  const progress = progressRes.data ?? [];
  const attempts = (attemptsRes.data ?? []) as unknown as AttemptRow[];

  const completed = progress.filter((p) => p.is_completed).length;
  const percent = totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0;
  // Test topshirilgan darslar (quiz_score oxirgi natija foizi); o'tmagan urinishlar ham aniqlikka kiradi
  const quizRows = progress.filter((p) => p.quiz_done || Number(p.quiz_score) > 0);
  const accuracy = quizRows.length ? Math.round(quizRows.reduce((s, p) => s + Number(p.quiz_score), 0) / quizRows.length) : 0;

  const first = profile?.first_name ?? "";
  const last = profile?.last_name ?? "";
  const fullName = `${first} ${last}`.trim() || user.email;

  const stats = [
    { icon: CircleCheck, label: "Yakunlangan darslar", value: String(completed), hint: `jami ${totalLessons} ta darsdan` },
    { icon: TrendingUp, label: "Umumiy progress", value: `${percent}%`, hint: "kurslar bo‘yicha", bar: percent },
    { icon: Target, label: "Test aniqligi", value: `${accuracy}%`, hint: quizRows.length ? "barcha testlar bo‘yicha o‘rtacha" : "hali test yechilmagan" },
    { icon: Dumbbell, label: "Mashq urinishlari", value: String(attempts.length === 8 ? "8+" : attempts.length), hint: "so‘nggi faollikdan" },
  ];

  return (
    <>
      <div className="relative h-[150px] overflow-hidden bg-gradient-to-r from-navy via-[#1b2f6b] to-[#26408f] sm:h-[170px]">
        <div className="absolute inset-0 opacity-60" style={{ background: "repeating-linear-gradient(135deg, rgba(255,198,26,.14) 0 2px, transparent 2px 22px)" }} />
      </div>

      <div className="mx-auto w-[min(1100px,100%-40px)] pb-20">
        {/* relative z-10: muqova (banner) ustiga chiqib turishi uchun, aks holda uning ostida qoladi */}
        <div className="relative z-10 -mt-12 mb-8 flex flex-wrap items-end gap-5 sm:-mt-14">
          <span className="grid size-[88px] shrink-0 place-items-center overflow-hidden rounded-full border-4 border-bg bg-primary text-3xl font-extrabold text-on-primary shadow-card">
            {profile?.avatar_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={profile.avatar_url} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              (fullName[0] ?? "?").toUpperCase()
            )}
          </span>
          <div className="min-w-0 flex-1 pb-1">
            <h1 className="truncate text-[26px] font-extrabold">{fullName}</h1>
            <p className="flex flex-wrap items-center gap-2 text-sm text-fg-2">
              <span className="truncate">{user.email}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  user.role === "admin" ? "bg-primary text-on-primary" : "bg-surface-3 text-fg-2"
                }`}
              >
                {user.role === "admin" ? "Administrator" : "Talaba"}
              </span>
            </p>
          </div>
          {user.role === "admin" && (
            <Link href="/admin-panel" className={btn("primary", "md", "mb-1")}>
              <ShieldCheck className="size-4" /> Admin panelga o‘tish
            </Link>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(({ icon: Icon, label, value, hint, bar }) => (
            <div key={label} className="rounded-2xl border border-line bg-surface p-5">
              <div className="mb-3.5 flex items-center justify-between text-[13px] font-semibold text-muted">
                {label}
                <span className="grid size-9 place-items-center rounded-[10px] bg-primary-soft text-primary-ink"><Icon className="size-[17px]" /></span>
              </div>
              <b className="block text-[28px] font-extrabold leading-tight tracking-tight">{value}</b>
              {bar !== undefined && (
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-surface-3">
                  <span className="block h-full rounded-full bg-gradient-to-r from-primary to-[#ff9f1c]" style={{ width: `${bar}%` }} />
                </div>
              )}
              <small className="mt-1 block text-[13px] text-muted">{hint}</small>
            </div>
          ))}
        </div>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1fr_340px]">
          <ProfileEditor
            userId={user.id}
            initial={{
              first_name: first,
              last_name: last,
              avatar_url: profile?.avatar_url ?? "",
              interests: profile?.interests ?? "",
              profile_visibility: profile?.profile_visibility === "public" ? "public" : "private",
            }}
          />

          <section className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="mb-4 text-[17px] font-bold">Mashqlar tarixi</h2>
            {attempts.length === 0 ? (
              <p className="text-[14.5px] text-muted">Hali mashq yechilmagan. Kurslarni oching va birinchi mashqni bajaring.</p>
            ) : (
              // grid-cols-1: uzun dars nomi qatorni kartadan tashqariga cho'zib yubormasin
              <ul className="grid grid-cols-1">
                {attempts.map((a) => {
                  const title = Array.isArray(a.lessons) ? a.lessons[0]?.title : a.lessons?.title;
                  return (
                    <li key={a.id} className="flex items-start gap-3 border-t border-line py-3 first:border-t-0 first:pt-0">
                      <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-[9px] ${a.is_correct ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
                        {a.is_correct ? <CircleCheck className="size-4" /> : <CircleX className="size-4" />}
                      </span>
                      <div className="min-w-0 text-sm">
                        <span className="line-clamp-2 break-words font-medium">{title ?? "Dars"}</span>
                        <small className="text-xs text-muted">
                          {a.is_correct ? "To‘g‘ri" : "Xato"} · {new Date(a.created_at).toLocaleDateString("uz-UZ")}
                        </small>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
