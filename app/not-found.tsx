import Link from "next/link";
import { btn } from "@/lib/ui";

/** Mavjud bo'lmagan sahifa, kurs yoki dars uchun */
export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center px-5 py-20 text-center">
      <div>
        <p className="text-6xl font-extrabold text-primary-ink">404</p>
        <h1 className="mt-3 text-2xl font-extrabold">Sahifa topilmadi</h1>
        <p className="mt-2 text-fg-2">Bunday sahifa yo‘q yoki u hali nashr qilinmagan.</p>
        <Link href="/" className={btn("primary", "lg", "mt-6")}>Bosh sahifaga</Link>
      </div>
    </main>
  );
}
