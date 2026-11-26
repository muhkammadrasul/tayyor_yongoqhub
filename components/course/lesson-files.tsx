import { Download, ExternalLink, FileText, Paperclip, Presentation } from "lucide-react";
import { downloadUrl, formatBytes } from "@/lib/attachments";
import type { LessonFile } from "@/lib/course";
import { btn } from "@/lib/ui";

/** Darsga biriktirilgan fayllar: yuklab olish, PDF bo'lsa brauzerda ochish ham mumkin */
export function LessonFiles({ files }: { files: LessonFile[] }) {
  return (
    <section className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-7" aria-labelledby="fayllar-sarlavha">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary-ink"><Paperclip className="size-5" /></span>
        <div>
          <h2 id="fayllar-sarlavha" className="text-[19px] font-bold">Dars fayllari</h2>
          <small className="text-[13px] text-muted">Konspekt va taqdimotni yuklab oling</small>
        </div>
      </div>
      <ul className="grid grid-cols-1 gap-2.5">
        {files.map((f) => {
          const Icon = f.type === "pdf" ? FileText : Presentation;
          return (
            <li key={f.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg px-3.5 py-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-ink"><Icon className="size-5" /></span>
              <div className="min-w-[10rem] flex-1">
                <b className="block break-words text-[15.5px]">{f.title}</b>
                <small className="text-[13px] text-muted">{f.type.toUpperCase()}{f.size ? ` · ${formatBytes(f.size)}` : ""}</small>
              </div>
              <div className="flex flex-wrap gap-2">
                {f.type === "pdf" && (
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className={btn("secondary", "sm")}>
                    <ExternalLink className="size-4" /> Ochish
                  </a>
                )}
                <a href={downloadUrl(f.url, f.title, f.type)} className={btn("primary", "sm")}>
                  <Download className="size-4" /> Yuklab olish
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
