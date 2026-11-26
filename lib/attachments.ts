/** Darsga biriktiriladigan fayllar (PDF, PowerPoint): umumiy qoidalar. Serverda ham, brauzerda ham ishlatiladi. */

export const ATTACHMENT_TYPES = {
  pdf: { mime: "application/pdf", label: "PDF" },
  ppt: { mime: "application/vnd.ms-powerpoint", label: "PowerPoint" },
  pptx: { mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation", label: "PowerPoint" },
} as const;

export type AttachmentType = keyof typeof ATTACHMENT_TYPES;

/** Bitta faylning eng katta hajmi (Supabase bepul tarifida bir fayl uchun 50 MB) */
export const ATTACHMENT_MAX_BYTES = 50 * 1024 * 1024;

export const ATTACHMENT_ACCEPT = ".pdf,.ppt,.pptx";

/** Fayl nomidan turini aniqlaydi; ruxsat etilmagan bo'lsa null */
export function attachmentTypeOf(fileName: string): AttachmentType | null {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  return ext in ATTACHMENT_TYPES ? (ext as AttachmentType) : null;
}

export function formatBytes(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Yuklab olishda fayl asl nomi bilan saqlanadigan havola */
export function downloadUrl(publicUrl: string, title: string, type: string): string {
  const name = `${title}.${type}`.replace(/[\\/:*?"<>|]+/g, " ");
  return `${publicUrl}?download=${encodeURIComponent(name)}`;
}
