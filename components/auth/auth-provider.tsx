"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { Lock, Mail, X } from "lucide-react";
import { GoogleIcon } from "@/components/auth/google-icon";
import { signInWithGoogle } from "@/lib/auth/client";
import { createClient } from "@/lib/supabase/client";
import { btn } from "@/lib/ui";

export type AuthUser = { id: string; email: string };
export type Profile = { first_name: string; last_name: string; avatar_url: string | null; role: "student" | "admin" };

type AuthContextValue = {
  user: AuthUser | null;
  profile: Profile | null;
  /** Sessiya hali tekshirilmoqda */
  loading: boolean;
  /** Mehmon bo'lsa — kirish oynasini ko'rsatadi, kirgan bo'lsa — amalni bajaradi */
  requireAuth: (action: () => void, message?: string) => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const DEFAULT_GATE_MESSAGE = "Mashqlarni yechish va natijangizni saqlash uchun tizimga kiring";

const noSubscribe = () => () => {};

export function useAuth() {
  const ctx = useContext(AuthContext);
  // Server HTML'ini jonlantirish (hydration) paytida false, undan keyin true
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  if (!ctx) throw new Error("useAuth faqat <AuthProvider> ichida ishlaydi");
  // Sahifaning kech yuklanadigan qismi sessiya aniqlangandan keyin jonlanishi mumkin. Shunda ham u birinchi
  // chizishda serverdagi kabi "tekshirilmoqda" holatida bo'lishi shart, aks holda hydration xatosi chiqadi.
  return hydrated ? ctx : { ...ctx, user: null, profile: null, loading: true };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [gate, setGate] = useState<string | null>(null);

  const loadProfile = useCallback(
    async (id: string) => {
      const { data } = await supabase.from("users").select("first_name,last_name,avatar_url,role").eq("id", id).maybeSingle();
      // Rol bu yerda FAQAT menyudagi havolani ko'rsatish uchun. Haqiqiy ruxsat serverda tekshiriladi.
      setProfile(data ? { ...data, role: data.role === "admin" ? "admin" : "student" } : null);
    },
    [supabase],
  );

  useEffect(() => {
    let active = true;

    // Boshlang'ich holat (brauzerdagi sessiyadan; faqat interfeys uchun, ruxsat serverda tekshiriladi)
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const u = data.session?.user;
      setUser(u ? { id: u.id, email: u.email ?? "" } : null);
      setLoading(false);
      if (u) void loadProfile(u.id);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setUser(u ? { id: u.id, email: u.email ?? "" } : null);
      setLoading(false);
      if (u) {
        // onAuthStateChange ichida Supabase'ni to'g'ridan-to'g'ri chaqirish qotib qolishga olib keladi
        setTimeout(() => void loadProfile(u.id), 0);
      } else {
        setProfile(null);
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase, loadProfile]);

  const requireAuth = useCallback(
    (action: () => void, message?: string) => {
      if (user) return action();
      setGate(message ?? DEFAULT_GATE_MESSAGE);
    },
    [user],
  );

  const refreshProfile = useCallback(async () => {
    if (user) await loadProfile(user.id);
  }, [user, loadProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    router.replace("/");
    router.refresh();
  }, [supabase, router]);

  const value = useMemo(
    () => ({ user, profile, loading, requireAuth, refreshProfile, signOut }),
    [user, profile, loading, requireAuth, refreshProfile, signOut],
  );

  return (
    <AuthContext value={value}>
      {children}
      {gate && <AuthGateDialog message={gate} onClose={() => setGate(null)} />}
    </AuthContext>
  );
}

/** Mehmon mashq yechmoqchi bo'lganda chiqadigan oyna */
function AuthGateDialog({ message, onClose }: { message: string; onClose: () => void }) {
  // usePathname faqat oyna ochilganda (brauzerda) chaqiriladi, shuning uchun sahifani oldindan tayyorlashga xalaqit bermaydi
  const next = usePathname();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const nextParam = encodeURIComponent(next);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function google() {
    setBusy(true);
    setError(null);
    const { error } = await signInWithGoogle(next);
    if (error) {
      setError(error);
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[110] grid place-items-center bg-[#020814]/60 p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-[420px] rounded-[22px] border border-line bg-surface p-8 shadow-pop">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 grid size-9 place-items-center rounded-[10px] text-muted hover:bg-surface-2 hover:text-fg"
          aria-label="Yopish"
        >
          <X className="size-5" />
        </button>
        <div className="mb-[18px] grid size-[52px] place-items-center rounded-2xl bg-primary-soft text-primary-ink">
          <Lock className="size-6" />
        </div>
        <h2 id="gate-title" className="mb-2 text-2xl font-extrabold">Tizimga kiring</h2>
        <p className="mb-6 text-fg-2">{message}</p>

        <button type="button" onClick={google} disabled={busy} className={btn("secondary", "lg", "w-full")}>
          <GoogleIcon /> Google orqali davom etish
        </button>
        <Link href={`/kirish?next=${nextParam}`} onClick={onClose} className={btn("primary", "lg", "mt-3 w-full")}>
          <Mail className="size-[18px]" /> Email bilan kirish
        </Link>
        {error && <p role="alert" className="mt-3 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">{error}</p>}
        <p className="mt-5 text-center text-sm text-muted">
          Hisobingiz yo‘qmi?{" "}
          <Link href={`/royxatdan-otish?next=${nextParam}`} onClick={onClose} className="font-bold text-primary-ink hover:underline">
            Ro‘yxatdan o‘ting
          </Link>
        </p>
      </div>
    </div>
  );
}
