/**
 * Test (ABCD) savollari: tekshirish va admin uchun matnli yozish formati.
 * Serverda ham, adminda ham ishlatiladi. Hech qanday tashqi kutubxonasiz.
 *
 * Saqlash (exercises jadvali, bitta qator = bitta savol):
 *  - prompt_uz       — savol matni
 *  - options_json    — aniq 4 ta variant (A, B, C, D tartibida), talabaga ochiq
 *  - correct_answer  — to'g'ri variantning raqami "0".."3" (talabaga YOPIQ)
 */

export const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

const MAX_QUESTION = 1000;
const MAX_OPTION = 300;

export type QuizQuestion = { question: string; options: string[]; correct: number };

export function validateQuestion(q: { question: string; options: string[]; correct: number }): string | null {
  if (q.question.trim().length < 3) return "Savol matni kamida 3 ta belgidan iborat bo‘lsin.";
  if (q.question.length > MAX_QUESTION) return "Savol matni juda uzun.";
  if (q.options.length !== 4) return "Aniq 4 ta variant (A, B, C, D) bo‘lishi kerak.";
  for (let i = 0; i < 4; i++) {
    const o = q.options[i].trim();
    if (!o) return `${OPTION_LETTERS[i]} variant bo‘sh.`;
    if (o.length > MAX_OPTION) return `${OPTION_LETTERS[i]} variant juda uzun.`;
  }
  if (new Set(q.options.map((o) => o.trim().toLowerCase())).size !== 4) return "Variantlar bir-biridan farq qilsin.";
  if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) return "To‘g‘ri variantni belgilang.";
  return null;
}

export type BulkParse = { ok: true; questions: QuizQuestion[] } | { ok: false; error: string };

const OPTION_LINE = /^(\*?)\s*([A-Da-d])\s*[).:]\s*(.*)$/;
const ANSWER_LINE = /^(?:javob|to['‘’`]?g['‘’`]?ri(?:\s+javob)?|answer|correct)\s*[:=-]\s*([A-Da-d])\s*$/i;
const NUMBERING = /^\d+\s*[).:-]\s*/;

/**
 * Ko'p savolni bitta matndan o'qiydi. Savollar bo'sh qator bilan ajratiladi.
 * To'g'ri variant `*` belgisi bilan ( `*C) matn` ) yoki «Javob: C» qatori bilan ko'rsatiladi.
 *
 *   1. Savol matni?
 *   A) birinchi
 *   B) ikkinchi
 *   *C) to'g'ri variant
 *   D) to'rtinchi
 */
export function parseQuizBulk(text: string): BulkParse {
  const blocks = text
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))
    .filter((b) => b.length > 0);
  if (blocks.length === 0) return { ok: false, error: "Kamida bitta savol yozing." };
  if (blocks.length > 100) return { ok: false, error: "Bir martada 100 tadan ko‘p savol qo‘shib bo‘lmaydi." };

  const questions: QuizQuestion[] = [];
  for (let b = 0; b < blocks.length; b++) {
    const n = b + 1;
    const questionLines: string[] = [];
    const options: string[] = [];
    const letters: string[] = [];
    let correct = -1;
    let answerLetter: string | null = null;

    for (const line of blocks[b]) {
      const ans = line.match(ANSWER_LINE);
      if (ans) {
        answerLetter = ans[1].toUpperCase();
        continue;
      }
      const opt = line.match(OPTION_LINE);
      if (opt && (options.length > 0 || questionLines.length > 0)) {
        letters.push(opt[2].toUpperCase());
        options.push(opt[3].trim());
        if (opt[1] === "*") {
          if (correct !== -1) return { ok: false, error: `${n}-savolda bir nechta to‘g‘ri variant belgilangan (*).` };
          correct = options.length - 1;
        }
      } else if (options.length === 0) {
        questionLines.push(line);
      } else {
        return { ok: false, error: `${n}-savolda tushunarsiz qator: «${line.slice(0, 40)}». Variantlar A), B), C), D) bilan boshlansin.` };
      }
    }

    if (options.length !== 4) return { ok: false, error: `${n}-savolda ${options.length} ta variant bor, aniq 4 ta (A, B, C, D) bo‘lishi kerak.` };
    if (letters.join("") !== "ABCD") return { ok: false, error: `${n}-savolda variantlar A, B, C, D tartibida bo‘lsin.` };
    if (answerLetter) {
      const idx = answerLetter.charCodeAt(0) - 65;
      if (correct !== -1 && correct !== idx) return { ok: false, error: `${n}-savolda «*» belgisi va «Javob:» qatori bir-biriga mos emas.` };
      correct = idx;
    }
    if (correct === -1) return { ok: false, error: `${n}-savolda to‘g‘ri variant belgilanmagan. Variant oldiga * qo‘ying yoki «Javob: C» yozing.` };

    const question = questionLines.join(" ").replace(NUMBERING, "").trim();
    const err = validateQuestion({ question, options, correct });
    if (err) return { ok: false, error: `${n}-savol: ${err}` };
    questions.push({ question, options, correct });
  }
  return { ok: true, questions };
}

/** Bazadagi xom qiymatlarni xavfsiz turga keltiradi */
export function readOptions(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((s): s is string => typeof s === "string") : [];
}

export function readCorrect(raw: unknown): number {
  const n = typeof raw === "number" ? raw : typeof raw === "string" ? Number.parseInt(raw, 10) : Number.NaN;
  return Number.isInteger(n) && n >= 0 && n <= 3 ? n : -1;
}
