"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Globe, LoaderCircle, Lock, LogOut, Save } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { createClient } from "@/lib/supabase/client";
import { btn } from "@/lib/ui";

type Visibility = "private" | "public";
type Initial = {
  first_name: string;
  last_name: string;
  avatar_url: string;
  interests: string;
  profile_visibility: Visibility;
};

const inputClass =
  "h-12 w-full rounded-xl border border-line-strong bg-bg px-4 text-[16px] text-fg outline-none transition focus:border-primary focus:ring-4 focus:ring-primary-soft placeholder:text-muted";

export function ProfileEditor({ userId, initial }: { userId: string; initial: Initial }) {
  const router = useRouter();
  const { refreshProfile, signOut } = useAuth();
  const [form, setForm] = useState<Initial>(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const set = <K extends keyof Initial>(key: K, value: Initial[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setMsg(null);
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);

    const first = form.first_name.trim();
    const avatar = form.avatar_url.trim();
    if (!first) return setMsg({ ok: false, text: "Iltimos, ismingizni kiriting." });
    // Avatar faqat https manzil bo'lishi mumkin (xavfsizlik uchun)
    if (avatar && !/^https:\/\/\S+$/i.test(avatar)) {
      return setMsg({ ok: false, text: "Avatar havolasi «https://» bilan boshlanishi kerak." });
    }

    setBusy(true);
    const { error } = await createClient()
      .from("users")
      .update({
        first_name: first,
        last_name: form.last_name.trim(),
        avatar_url: avatar || null,
        interests: form.interests.trim() || null,
        profile_visibility: form.profile_visibility,
      })
      .eq("id", userId);
    setBusy(false);

    if (error) return setMsg({ ok: false, text: "Saqlab bo‘lmadi. Qayta urinib ko‘ring." });
    await refreshProfile();
    router.refresh();
    setMsg({ ok: true, text: "Profil saqlandi." });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 rounded-2xl border border-line bg-surface p-6">
      <h2 className="text-[17px] font-bold">Profilni tahrirlash</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-[13px] font-bold text-fg-2">
          Ism
          <input value={form.first_name} onChange={(e) => set("first_name", e.target.value)} className={inputClass} maxLength={120} autoComplete="given-name" />
        </label>
        <label className="grid gap-1.5 text-[13px] font-bold text-fg-2">
          Familiya
          <input value={form.last_name} onChange={(e) => set("last_name", e.target.value)} className={inputClass} maxLength={120} autoComplete="family-name" />
        </label>
      </div>

      <label className="grid gap-1.5 text-[13px] font-bold text-fg-2">
        Avatar havolasi (URL)
        <input value={form.avatar_url} onChange={(e) => set("avatar_url", e.target.value)} className={inputClass} placeholder="https://..." inputMode="url" />
        <small className="font-normal text-muted">Bo‘sh qoldirsangiz, ismingizning bosh harfi ko‘rsatiladi.</small>
      </label>

      <label className="grid gap-1.5 text-[13px] font-bold text-fg-2">
        Qiziqishlar va maqsadlar
        <textarea
          value={form.interests}
          onChange={(e) => set("interests", e.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Masalan: C++, algoritmlar. Maqsadim — dasturchi bo‘lish."
          className="w-full resize-y rounded-xl border border-line-strong bg-bg px-4 py-3 text-[16px] leading-relaxed text-fg outline-none transition focus:border-primary focus:ring-4 focus:ring-primary-soft placeholder:text-muted"
        />
      </label>

      <fieldset>
        <legend className="mb-2 text-[13px] font-bold text-fg-2">Profil ko‘rinishi</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["private", Lock, "Yopiq", "Profilingizni faqat siz va administrator ko‘radi."],
              ["public", Globe, "Ochiq", "Boshqalar faqat ismingiz, qiziqishlaringiz va progressni ko‘radi. Email hech qachon ko‘rsatilmaydi."],
            ] as const
          ).map(([value, Icon, title, text]) => (
            <label
              key={value}
              className={`flex cursor-pointer gap-3 rounded-[13px] border-[1.5px] p-3.5 transition ${
                form.profile_visibility === value ? "border-primary bg-primary-soft" : "border-line hover:border-line-strong"
              }`}
            >
              <input type="radio" name="visibility" value={value} checked={form.profile_visibility === value} onChange={() => set("profile_visibility", value)} className="sr-only" />
              <span className={`grid size-9 shrink-0 place-items-center rounded-[10px] ${form.profile_visibility === value ? "bg-primary text-on-primary" : "bg-surface-2 text-fg-2"}`}>
                <Icon className="size-[17px]" />
              </span>
              <span>
                <b className="block text-sm">{title}</b>
                <small className="text-[13px] text-muted">{text}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${msg.ok ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
          {msg.text}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => void signOut()} className={btn("ghost", "md", "text-fg-2")}>
          <LogOut className="size-4" /> Chiqish
        </button>
        <button type="submit" disabled={busy} className={btn("primary", "md")}>
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
          Saqlash
        </button>
      </div>
    </form>
  );
}
