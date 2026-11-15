import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Nazariya matnini ko'rsatadi (Markdown).
 * Xom HTML qabul QILINMAYDI (react-markdown standart holatda uni o'chirib qo'yadi),
 * shuning uchun administrator kiritgan matn orqali skript kiritib bo'lmaydi.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-yh">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer nofollow">
              {children}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
