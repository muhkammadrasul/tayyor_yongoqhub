"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/components/auth/auth-provider";

/** Faqat mehmonga ko'rinadi (masalan, ro'yxatdan o'tish tugmasi). Sessiya tekshirilayotganda miltillamasligi uchun yashirin turadi. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (user) return null;
  return <span className={loading ? "invisible contents" : "contents"}>{children}</span>;
}
