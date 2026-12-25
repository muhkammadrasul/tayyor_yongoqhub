import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Suspense } from "react";
import { AuthProvider } from "@/components/auth/auth-provider";
import { ClickSound } from "@/components/click-sound";
import { HashScroll } from "@/components/hash-scroll";
import { VisitTracker } from "@/components/visit-tracker";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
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
    default: "Yong‘oq Hub — bepul ta’lim platformasi",
    template: "%s — Yong‘oq Hub",
  },
  description:
    "Yong‘oq Hub — zamonaviy kasblar va xorijiy tillarni qiziqarli, sodda va interaktiv usulda o‘rganish uchun bepul platforma.",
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
      className={`${inter.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <ClickSound />
        <AuthProvider>{children}</AuthProvider>
        <Suspense fallback={null}>
          <VisitTracker />
          <HashScroll />
        </Suspense>
      </body>
    </html>
  );
}
