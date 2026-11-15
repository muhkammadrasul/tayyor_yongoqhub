import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/auth/paths";
import { createClient } from "@/lib/supabase/server";

/**
 * Google orqali kirgandan va email tasdiqlash havolasidan keyin shu manzilga qaytiladi.
 * Supabase bergan bir martalik `code` haqiqiy sessiyaga almashtiriladi.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"), "/profil");
  const providerError = searchParams.get("error_description") ?? searchParams.get("error");

  if (providerError) {
    return NextResponse.redirect(`${origin}/kirish?xato=${encodeURIComponent("provayder")}`);
  }

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Havola faqat shu saytning ichiga olib boradi (safeNext tekshirgan)
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/kirish?xato=${encodeURIComponent("havola")}`);
}
