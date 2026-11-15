/**
 * «Bo'sh joyni to'ldirish» mashqlari: yozish formati, tahlil va javobni tekshirish.
 * Bu modul serverda ham (tekshirish), adminda ham (yozish/ko'rish) ishlatiladi. Hech qanday tashqi kutubxonasiz.
 *
 * Saqlash:
 *  - exercises.prompt_uz     — mashq to'plamining sarlavhasi (masalan, «Present Perfect»)
 *  - exercises.options_json  — gaplar ro'yxati; bo'sh joy `___` bilan belgilanadi (talabaga ochiq)
 *  - exercises.correct_answer — JSON: gap → bo'sh joy → qabul qilinadigan javoblar (talabaga YOPIQ)
 */

/** Mashq «muvaffaqiyatli» hisoblanishi uchun kamida shuncha foiz bo'sh joy to'g'ri bo'lishi kerak */
export const PASS_PERCENT = 70;

/** Gap ichidagi bo'sh joy belgisi */
export const BLANK = "___";

const MAX_LINES = 60;
const MAX_LINE_LENGTH = 400;
const MAX_VARIANTS = 12;

export type Answers = string[][][]; // gap → bo'sh joy → javob variantlari

export type ParseResult =
  | { ok: true; sentences: string[]; answers: Answers; blanks: number }
  | { ok: false; error: string };

/**
 * Admin yozadigan matnni tahlil qiladi. Har bir qator — bitta gap; to'g'ri javob `[[...]]` ichida.
 * Bir nechta to'g'ri variant: `[[has broken|has already broken]]`.
 * Misol: `Someone [[has broken]] (to break) the window of my car.`
 */
export function parseAuthoring(text: string): ParseResult {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return { ok: false, error: "Kamida bitta gap yozing." };
  if (lines.length > MAX_LINES) return { ok: false, error: `Bitta to‘plamda ${MAX_LINES} tadan ko‘p gap bo‘lmasin.` };

  const sentences: string[] = [];
  const answers: Answers = [];
  let blanks = 0;

  for (let i = 0; i < lines.length; i++) {
    const n = i + 1;
    const line = lines[i];
    if (line.length > MAX_LINE_LENGTH) return { ok: false, error: `${n}-gap juda uzun.` };

    const lineAnswers: string[][] = [];
    let bad: string | null = null;
    const sentence = line.replace(/\[\[([^[\]]*)\]\]/g, (_m, inner: string) => {
      const variants = [...new Set(inner.split("|").map((v) => v.trim()).filter(Boolean))];
      if (variants.length === 0) bad = `${n}-gapda bo‘sh javob bor: [[ ]] ichiga to‘g‘ri javobni yozing.`;
      if (variants.length > MAX_VARIANTS) bad = `${n}-gapda javob variantlari juda ko‘p.`;
      lineAnswers.push(variants);
      return BLANK;
    });
    if (bad) return { ok: false, error: bad };
    if (lineAnswers.length === 0) return { ok: false, error: `${n}-gapda bo‘sh joy yo‘q. To‘g‘ri javobni [[ ]] ichiga yozing.` };
    if (sentence.split(BLANK).length - 1 !== lineAnswers.length) {
      return { ok: false, error: `${n}-gapda «___» belgisini ishlatmang. Bo‘sh joy uchun [[javob]] yozing.` };
    }
    sentences.push(sentence);
    answers.push(lineAnswers);
    blanks += lineAnswers.length;
  }
  return { ok: true, sentences, answers, blanks };
}

/** Bazadagi ma'lumotdan admin tahrirlaydigan matnni qayta tiklaydi */
export function toAuthoring(sentences: string[], answers: Answers): string {
  return sentences
    .map((s, i) => {
      const parts = s.split(BLANK);
      let out = parts[0] ?? "";
      for (let k = 1; k < parts.length; k++) {
        out += `[[${(answers[i]?.[k - 1] ?? []).join("|")}]]${parts[k]}`;
      }
      return out;
    })
    .join("\n");
}

/** Bazadan o'qilgan xom qiymatlarni xavfsiz turga keltiradi (buzilgan ma'lumot dasturni to'xtatmasin) */
export function readSentences(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((s): s is string => typeof s === "string") : [];
}

export function readAnswers(raw: unknown): Answers {
  let data: unknown = raw;
  if (typeof raw === "string") {
    try {
      data = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(data)) return [];
  return data.map((line) =>
    Array.isArray(line) ? line.map((blank) => (Array.isArray(blank) ? blank.filter((v): v is string => typeof v === "string") : [])) : [],
  );
}

/**
 * Javobni solishtirish uchun bir xil ko'rinishga keltiradi:
 *  - katta/kichik harf farqi yo'q (Class = class = CLASS);
 *  - bo'sh joylar kesiladi va ketma-ket bo'sh joylar bittaga aylanadi;
 *  - tinish belgilari (. , ! ? ; :) hisobga olinmaydi;
 *  - egri tirnoq (’) oddiy tirnoq (') bilan bir xil;
 *  - qisqartmalar yoyiladi: haven't = have not, won't = will not, 'll = will, 've = have.
 */
export function normalizeAnswer(input: string): string {
  let t = input.normalize("NFKC").toLowerCase();
  t = t.replace(/[‘’ʼ`´]/g, "'");
  t = t.replace(/[.,!?;:"“”()]/g, " ");
  t = t.replace(/\bwon't\b/g, "will not").replace(/\bcan't\b/g, "can not").replace(/\bshan't\b/g, "shall not");
  t = t.replace(/n't\b/g, " not");
  t = t.replace(/'ll\b/g, " will").replace(/'ve\b/g, " have");
  return t.replace(/\s+/g, " ").trim();
}

export function isCorrect(given: string, variants: string[]): boolean {
  const g = normalizeAnswer(given);
  if (!g) return false;
  return variants.some((v) => normalizeAnswer(v) === g);
}

export type GradedSet = {
  /** gap → bo'sh joy → to'g'rimi */
  results: boolean[][];
  correct: number;
  total: number;
};

/** Bitta to'plamni tekshiradi. `given` — talaba yozgan javoblar (gap → bo'sh joy). */
export function gradeSet(answers: Answers, given: string[][] | undefined): GradedSet {
  let correct = 0;
  let total = 0;
  const results = answers.map((line, i) =>
    line.map((variants, k) => {
      total++;
      const ok = isCorrect(given?.[i]?.[k] ?? "", variants);
      if (ok) correct++;
      return ok;
    }),
  );
  return { results, correct, total };
}

export const percentOf = (correct: number, total: number) => (total > 0 ? Math.round((correct / total) * 100) : 0);
