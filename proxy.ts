import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_PATH, GUEST_ONLY_PATHS, PROTECTED_PATHS } from "@/lib/auth/paths";

/**
 * Har bir so'rovdan oldin ishlaydi (Next.js 16 da "middleware" nomi "proxy" ga o'zgargan):
 *  1) Supabase sessiyasini yangilaydi (eskirgan token bo'lsa);
 *  2) tizimga kirmagan odamni himoyalangan sahifadan /kirish ga yo'naltiradi.
 *
 * Bu faqat YENGIL tekshiruv. Haqiqiy ruxsat tekshiruvi har bir sahifada,
 * server amalida va route handler'da qayta bajariladi (lib/auth/dal.ts).
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Supabase sozlanmagan bo'lsa (masalan, .env yo'q), saytni to'xtatmaymiz
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return response;

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        // Sessiya cookie'si bor javoblar CDN'da keshlanmasligi kerak
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // MUHIM: javob yaratilishidan oldin chaqirilishi shart (token yangilanishi uchun)
  const { data } = await supabase.auth.getClaims();
  const signedIn = !!data?.claims;
  const path = request.nextUrl.pathname;

  // Admin panel mehmonlarga ko'rsatilmaydi (mavjudligi ham sezilmasin): bosh sahifaga
  if (!signedIn && (path === ADMIN_PATH || path.startsWith(`${ADMIN_PATH}/`))) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return redirectWithCookies(url, response);
  }

  if (!signedIn && PROTECTED_PATHS.some((p) => path === p || path.startsWith(`${p}/`))) {
    const url = request.nextUrl.clone();
    url.pathname = "/kirish";
    url.search = `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return redirectWithCookies(url, response);
  }

  if (signedIn && GUEST_ONLY_PATHS.includes(path)) {
    const url = request.nextUrl.clone();
    url.pathname = "/profil";
    url.search = "";
    return redirectWithCookies(url, response);
  }

  return response;
}

/** Yo'naltirishda yangilangan sessiya cookie'larini yo'qotmaslik uchun */
function redirectWithCookies(url: URL, from: NextResponse) {
  const redirect = NextResponse.redirect(url);
  from.cookies.getAll().forEach((c) => redirect.cookies.set(c));
  from.headers.forEach((value, key) => {
    if (key.toLowerCase() === "cache-control" || key.toLowerCase() === "expires" || key.toLowerCase() === "pragma") {
      redirect.headers.set(key, value);
    }
  });
  return redirect;
}

export const config = {
  matcher: [
    // Statik fayllar va rasmlardan tashqari hamma yo'l
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
