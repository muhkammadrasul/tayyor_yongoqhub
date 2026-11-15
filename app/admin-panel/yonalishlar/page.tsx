import type { Metadata } from "next";
import { CategoryManager } from "@/components/admin/category-manager";
import { PageHead } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Yo‘nalishlar" };
export const instant = false;

export default async function CategoriesPage() {
  const db = await createClient();
  const [{ data: cats }, { data: used }] = await Promise.all([
    db.from("categories").select("id,title,slug,icon").order("order_index").order("created_at"),
    db.from("courses").select("category_id"),
  ]);

  const counts = new Map<string, number>();
  (used ?? []).forEach((c) => c.category_id && counts.set(c.category_id, (counts.get(c.category_id) ?? 0) + 1));

  return (
    <>
      <PageHead title="Yo‘nalishlar" subtitle="Kurslar shu yo‘nalishlar bo‘yicha guruhlanadi va bosh sahifada tugma sifatida ko‘rinadi." />
      <CategoryManager initial={(cats ?? []).map((c) => ({ ...c, courseCount: counts.get(c.id) ?? 0 }))} />
    </>
  );
}
