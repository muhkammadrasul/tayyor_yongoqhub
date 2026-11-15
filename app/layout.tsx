import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Outfit } from "next/font/google";
import { Suspense } from "react";
import { AuthProvider } from "@/components/auth/auth-provider";
import { VisitTracker } from "@/components/visit-tracker";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Yong‘oq Hub — bepul IT ta’lim platformasi",
    template: "%s — Yong‘oq Hub",
  },
  description:
    "Yong‘oq Hub — zamonaviy IT kasblari va dasturlashni qiziqarli, sodda va interaktiv usulda o‘rganish uchun bepul platforma.",
};

export const viewport: Viewport = {
  themeColor: "#070e26",
};

/** Sahifa chizilishidan oldin saqlangan mavzuni o'rnatadi (miltillashsiz). Boshlang'ich: qorong'i. */
const themeInit = `(function(){try{var t=localStorage.getItem("yh-theme");document.documentElement.dataset.theme=(t==="light"||t==="dark")?t:"dark"}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="uz"
      data-theme="dark"
      suppressHydrationWarning
      className={`${outfit.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <AuthProvider>{children}</AuthProvider>
        <Suspense fallback={null}>
          <VisitTracker />
        </Suspense>
      </body>
    </html>
  );
}
