import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Sayt tashrifini qayd etadi (admin statistikasi uchun).
 * Maxfiylik: IP yoki brauzer ma'lumoti SAQLANMAYDI. Faqat kunlik almashadigan, qaytarib bo'lmaydigan hash
 * (bir kunda bir kishini hisoblash uchun) va sahifa manzili yoziladi.
 */
export async function POST(request: NextRequest) {
  let path = "";
  try {
    const body = (await request.json()) as { path?: unknown };
    path = typeof body.path === "string" ? body.path : "";
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  // Faqat saytning ichki, oddiy sahifa manzillari; admin panel hisobga olinmaydi
  if (!path.startsWith("/") || path.length > 200 || path.startsWith("/admin-panel") || path.startsWith("/api")) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || /bot|crawler|spider|headless|curl|wget/i.test(ua)) return NextResponse.json({ ok: true, skipped: true });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const day = new Date().toISOString().slice(0, 10);
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "yh";
  const visitorHash = createHash("sha256").update(`${day}|${ip}|${ua}|${salt}`).digest("hex").slice(0, 32);

  try {
    await createAdminClient().from("site_visits").insert({ path, visitor_hash: visitorHash });
  } catch {
    // Statistika xatosi foydalanuvchiga ta'sir qilmasin
  }
  return NextResponse.json({ ok: true });
}
