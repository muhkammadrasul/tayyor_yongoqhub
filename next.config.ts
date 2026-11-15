import type { NextConfig } from "next";

// Supabase Storage dagi rasmlar (kurs muqovalari) uchun manzil .env dan olinadi
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Xavfsizlik sarlavhalari (barcha sahifalar uchun)
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" }, // fayl turini "taxmin qilish"ni o'chiradi
          { key: "X-Frame-Options", value: "DENY" }, // boshqa saytlar sahifamizni ramka ichiga joylay olmaydi (clickjacking)
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, // YouTube ham shunda ishlaydi
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }, // kerak bo'lmagan qurilma ruxsatlari yopiq
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      // Dizayn namunasi uchun bepul stok suratlar (Unsplash)
      { protocol: "https", hostname: "images.unsplash.com" },
      ...(supabaseHost
        ? [{ protocol: "https" as const, hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
        : []),
    ],
  },
};

export default nextConfig;
