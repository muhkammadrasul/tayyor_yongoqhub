/** Supabase Storage dagi OCHIQ ombor fayli uchun to'liq manzil */
export function publicStorageUrl(bucket: "course-covers" | "lesson-videos" | "lesson-files", path: string | null | undefined) {
  if (!path || !process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}
