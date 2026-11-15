"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LoaderCircle, MailCheck } from "lucide-react";
import { GoogleIcon } from "@/components/auth/google-icon";
import { authErrorMessage, callbackErrorMessage, signInWithGoogle } from "@/lib/auth/client";
import { safeNext } from "@/lib/auth/paths";
import { createClient } from "@/lib/supabase/client";
import { btn } from "@/lib/ui";

const inputClass =
  "h-12 w-full rounded-xl border border-line-strong bg-bg px-4 text-[15px] text-fg outline-none transition focus:border-primary focus:ring-4 focus:ring-primary-soft placeholder:text-muted";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const sp = useSearchParams();
  const next = safeNext(sp.get("next"), "/profil");
  const signup = mode === "signup";

  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(callbackErrorMessage(sp.get("xato")));
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const mail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(mail)) return setError("Iltimos, to‘g‘ri email manzilini kiriting.");
    if (signup) {
      if (!first.trim()) return setError("Iltimos, ismingizni kiriting.");
      if (password.length < 8) return setError("Parol kamida 8 ta belgidan iborat bo‘lishi kerak.");
      if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return setError("Parolda kamida bitta harf va bitta raqam bo‘lsin.");
    } else if (!password) {
      return setError("Iltimos, parolingizni kiriting.");
    }

    setBusy(true);
    const supabase = createClient();

    if (signup) {
      const { data, error } = await supabase.auth.signUp({
        email: mail,
        password,
        options: {
          data: { first_name: first.trim(), last_name: last.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      setBusy(false);
      if (error) return setError(authErrorMessage(error.message));
      // Email allaqachon ro'yxatdan o'tgan bo'lsa, Supabase xavfsizlik uchun bo'sh identities qaytaradi
      if (data.user && data.user.identities?.length === 0) {
        return setError("Bu email bilan hisob mavjud. «Kirish» bo‘limidan kiring yoki Google orqali davom eting.");
      }
      if (data.session) {
        router.replace(next);
        router.refresh();
        return;
      }
      return setSentTo(mail);
    }

    const { error } = await supabase.auth.signInWithPassword({ email: mail, password });
    if (error) {
      setBusy(false);
      return setError(authErrorMessage(error.message));
    }
    router.replace(next);
    router.refresh();
  }

  async function google() {
    setError(null);
    setBusy(true);
    const { error } = await signInWithGoogle(next);
    if (error) {
      setError(error);
      setBusy(false);
    }
  }

  if (sentTo) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-primary-soft text-primary-ink">
          <MailCheck className="size-8" />
        </div>
        <h1 className="mb-3 text-2xl font-extrabold">Emailingizni tekshiring</h1>
        <p className="mb-2 text-fg-2">
          <b className="break-all text-fg">{sentTo}</b> manziliga tasdiqlash havolasi yubordik.
        </p>
        <p className="mb-7 text-sm text-muted">Havolani bossangiz, hisobingiz faollashadi. Xat kelmasa, «Spam» papkasini ham ko‘ring.</p>
        <Link href="/kirish" className={btn("secondary", "md")}>Kirish sahifasiga o‘tish</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-1.5 text-[28px] font-extrabold">{signup ? "Hisob yarating" : "Xush kelibsiz!"}</h1>
      <p className="mb-7 text-fg-2">
        {signup ? "Bepul hisob oching va o‘rganishni boshlang." : "Davom etish uchun hisobingizga kiring."}
      </p>

      <button type="button" onClick={google} disabled={busy} className={btn("secondary", "lg", "w-full")}>
        <GoogleIcon /> Google orqali davom etish
      </button>

      <div className="my-5 flex items-center gap-3 text-[13px] text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        yoki email orqali
      </div>

      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        {signup && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-[13px] font-bold text-fg-2">
              Ism
              <input value={first} onChange={(e) => setFirst(e.target.value)} className={inputClass} placeholder="Ismingiz" autoComplete="given-name" maxLength={120} />
            </label>
            <label className="grid gap-1.5 text-[13px] font-bold text-fg-2">
              Familiya
              <input value={last} onChange={(e) => setLast(e.target.value)} className={inputClass} placeholder="Familiyangiz" autoComplete="family-name" maxLength={120} />
            </label>
          </div>
        )}
        <label className="grid gap-1.5 text-[13px] font-bold text-fg-2">
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className={inputClass} placeholder="name@example.com" autoComplete="email" inputMode="email" />
        </label>
        <label className="grid gap-1.5 text-[13px] font-bold text-fg-2">
          Parol
          <span className="relative block">
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type={showPass ? "text" : "password"}
              className={`${inputClass} pr-12`}
              placeholder={signup ? "Kamida 8 ta belgi, harf va raqam" : "Parolingiz"}
              autoComplete={signup ? "new-password" : "current-password"}
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted hover:text-fg"
              aria-label={showPass ? "Parolni yashirish" : "Parolni ko‘rsatish"}
            >
              {showPass ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
            </button>
          </span>
        </label>

        {error && (
          <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className={btn("primary", "lg", "w-full")}>
          {busy && <LoaderCircle className="size-[18px] animate-spin" />}
          {signup ? "Ro‘yxatdan o‘tish" : "Kirish"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {signup ? "Hisobingiz bormi?" : "Hisobingiz yo‘qmi?"}{" "}
        <Link
          href={`${signup ? "/kirish" : "/royxatdan-otish"}${sp.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-bold text-primary-ink hover:underline"
        >
          {signup ? "Kirish" : "Ro‘yxatdan o‘ting"}
        </Link>
      </p>
    </div>
  );
}
