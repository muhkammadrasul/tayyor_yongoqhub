import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";

export const metadata: Metadata = { title: "Ro‘yxatdan o‘tish" };

export default function SignUpPage() {
  return <AuthPage mode="signup" />;
}
