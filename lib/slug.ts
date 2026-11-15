/** Sarlavhadan havola (slug) yasaydi: "Ma’lumotlar bazasi" -> "malumotlar-bazasi" */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[‘’ʻʼ'`´]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
