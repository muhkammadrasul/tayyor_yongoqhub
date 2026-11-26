"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Download, FileText, LoaderCircle, Paperclip, Presentation, Trash2, Upload } from "lucide-react";
import { addAttachment, deleteAttachment } from "@/app/admin-panel/actions";
import { Flash, useFlash } from "@/components/admin/flash";
import { Card } from "@/components/admin/ui";
import { ATTACHMENT_ACCEPT, ATTACHMENT_MAX_BYTES, ATTACHMENT_TYPES, attachmentTypeOf, downloadUrl, formatBytes } from "@/lib/attachments";
import { publicStorageUrl } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";
import { btn } from "@/lib/ui";

export type AttachmentItem = { id: string; title: string; path: string; type: string; size: number | null };

/** Darsga PDF va PowerPoint fayllarini yuklash va o'chirish */
export function AttachmentManager({ lessonId, items }: { lessonId: string; items: AttachmentItem[] }) {
  const router = useRouter();
  const { flash, show, clear } = useFlash();
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(list: FileList | null) {
    const files = Array.from(list ?? []);
    if (files.length === 0) return;
    clear();
    const supabase = createClient();
    let added = 0;
    for (const file of files) {
      const type = attachmentTypeOf(file.name);
      if (!type) {
        show(false, `«${file.name}»: faqat PDF yoki PowerPoint (.pdf, .ppt, .pptx) fayllari yuklanadi.`);
        continue;
      }
      if (file.size > ATTACHMENT_MAX_BYTES) {
        show(false, `«${file.name}» juda katta (${formatBytes(file.size)}). Eng ko‘pi ${formatBytes(ATTACHMENT_MAX_BYTES)}.`);
        continue;
      }
      setUploading(file.name);
      const path = `${lessonId}/${crypto.randomUUID()}.${type}`;
      // Yuklash brauzerdan to'g'ridan-to'g'ri omborga ketadi. Ruxsatni bazadagi qoidalar (faqat admin) tekshiradi.
      const up = await supabase.storage.from("lesson-files").upload(path, file, { contentType: ATTACHMENT_TYPES[type].mime, cacheControl: "31536000" });
      if (up.error) {
        const msg = up.error.message.toLowerCase();
        show(
          false,
          msg.includes("mime") || msg.includes("exceeded")
            ? `«${file.name}» yuklanmadi: fayl ombori bu tur yoki hajmni qabul qilmayapti. supabase/migrations/20261126000000_lesson_attachments_ppt.sql faylini Supabase SQL Editor'da ishga tushiring.`
            : `«${file.name}»ni yuklab bo‘lmadi. Qayta urinib ko‘ring.`,
        );
        continue;
      }
      const title = file.name.replace(/\.[^.]+$/, "").trim().slice(0, 250) || "Fayl";
      const r = await addAttachment({ lessonId, path, title, type, size: file.size });
      if (!r.ok) {
        await supabase.storage.from("lesson-files").remove([path]); // yozib bo'lmasa, ortiqcha fayl qolmasin
        show(false, r.error);
        continue;
      }
      added++;
    }
    setUploading(null);
    if (fileRef.current) fileRef.current.value = "";
    if (added > 0) {
      if (added === files.length) show(true, added === 1 ? "Fayl yuklandi." : `${added} ta fayl yuklandi.`);
      router.refresh();
    }
  }

  function remove(item: AttachmentItem) {
    if (!window.confirm(`«${item.title}.${item.type}» faylini o‘chirasizmi? Talabalar uni yuklab ololmaydi.`)) return;
    clear();
    start(async () => {
      const r = await deleteAttachment(item.id);
      if (!r.ok) return show(false, r.error);
      show(true, "Fayl o‘chirildi.");
      router.refresh();
    });
  }

  const busy = uploading !== null || pending;

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2.5 text-[17px] font-bold"><Paperclip className="size-[18px] text-primary-ink" /> Dars fayllari (PDF, PowerPoint)</h2>
          <p className="mt-1 text-sm text-muted">Talabalar dars sahifasida yuklab oladi. Bitta fayl {formatBytes(ATTACHMENT_MAX_BYTES)} gacha.</p>
        </div>
        <input ref={fileRef} type="file" accept={ATTACHMENT_ACCEPT} multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => void upload(e.target.files)} />
        <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={btn("primary", "md")}>
          {uploading ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />} Fayl yuklash
        </button>
      </div>

      <Flash flash={flash} onClose={clear} />

      {uploading && <p role="status" className="mb-3 truncate rounded-xl bg-primary-soft px-3.5 py-2.5 text-sm font-medium">Yuklanmoqda: {uploading}</p>}

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line-strong px-4 py-8 text-center text-sm text-muted">Bu darsga hali fayl biriktirilmagan.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-2.5">
          {items.map((item) => {
            const url = publicStorageUrl("lesson-files", item.path);
            const Icon = item.type === "pdf" ? FileText : Presentation;
            return (
              <li key={item.id} className="flex items-center gap-3 rounded-xl border border-line bg-bg px-3 py-2.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-ink"><Icon className="size-5" /></span>
                <div className="min-w-0 flex-1">
                  <b className="block truncate text-[15px]">{item.title}</b>
                  <small className="text-[13px] text-muted">{item.type.toUpperCase()}{item.size ? ` · ${formatBytes(item.size)}` : ""}</small>
                </div>
                {url && (
                  <a href={downloadUrl(url, item.title, item.type)} className="grid size-9 place-items-center rounded-lg text-fg-2 hover:bg-surface-2 hover:text-fg" aria-label={`«${item.title}» faylini yuklab olish`}>
                    <Download className="size-4" />
                  </a>
                )}
                <button type="button" onClick={() => remove(item)} disabled={busy} className="grid size-9 place-items-center rounded-lg text-danger hover:bg-danger-soft" aria-label={`«${item.title}» faylini o‘chirish`}>
                  <Trash2 className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
