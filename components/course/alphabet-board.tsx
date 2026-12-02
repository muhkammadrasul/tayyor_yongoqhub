"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";

/** Harf va uning aytilishi (o'zbekcha yozuvda, taxminan) */
const LETTERS: [string, string][] = [
  ["A", "ey"], ["B", "bi"], ["C", "si"], ["D", "di"], ["E", "i"], ["F", "ef"], ["G", "ji"], ["H", "eych"], ["I", "ay"],
  ["J", "jey"], ["K", "key"], ["L", "el"], ["M", "em"], ["N", "en"], ["O", "ou"], ["P", "pi"], ["Q", "kyu"], ["R", "ar"],
  ["S", "es"], ["T", "ti"], ["U", "yu"], ["V", "vi"], ["W", "dabl-yu"], ["X", "eks"], ["Y", "uay"], ["Z", "zed"],
];
const VOWELS = new Set(["A", "E", "I", "O", "U"]);

// Brauzer ovozlarining jinsi haqida ma'lumot bermaydi, shuning uchun ma'lum ayol ovozlari nomidan qidiriladi
const FEMALE = /female|zira|aria|jenny|samantha|sonia|libby|hazel|susan|karen|moira|tessa|victoria|google us english/i;

function femaleEnglishVoice() {
  const english = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  return english.find((v) => FEMALE.test(v.name)) ?? english[0] ?? null;
}

/** Ingliz alifbosi: har bir harfni bosganda uning nomi brauzer ovozida aytiladi */
export function AlphabetBoard() {
  const [active, setActive] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function speak(letter: string) {
    if (!("speechSynthesis" in window)) {
      setError("Bu brauzerda ovozli talaffuz ishlamaydi. Boshqa brauzerda ochib ko‘ring.");
      return;
    }
    setError(null);
    window.speechSynthesis.cancel();
    // Inglizcha ovozlar "Z" ni «zi» deb aytadi; darsdagi britancha «zed» uchun so'z bilan yoziladi
    const u = new SpeechSynthesisUtterance(letter === "Z" ? "zed" : letter);
    const voice = femaleEnglishVoice();
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? "en-US";
    u.rate = 0.8;
    u.onend = () => setActive((cur) => (cur === letter ? null : cur));
    setActive(letter);
    window.speechSynthesis.speak(u);
  }

  return (
    <section className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-7" aria-labelledby="alifbo-sarlavha">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-ink"><Volume2 className="size-5" /></span>
        <div>
          <h2 id="alifbo-sarlavha" className="text-[19px] font-bold">Harflar talaffuzi</h2>
          <small className="text-[13px] text-muted">Harfni bosing va eshiting. Sariq hoshiyali harflar — unlilar.</small>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-7">
        {LETTERS.map(([letter, sound]) => (
          <button
            key={letter}
            type="button"
            onClick={() => speak(letter)}
            aria-label={`${letter} harfini eshitish`}
            className={`flex flex-col items-center rounded-xl border-2 px-2 py-3 transition-all hover:-translate-y-0.5 hover:border-primary ${
              active === letter ? "border-primary bg-primary-soft" : VOWELS.has(letter) ? "border-primary/60 bg-surface-2" : "border-line bg-surface-2"
            }`}
          >
            <b className="text-2xl font-extrabold leading-tight">{letter}{letter.toLowerCase()}</b>
            <small className="text-[13px] text-muted">[{sound}]</small>
            <Volume2 className="mt-1 size-4 text-primary-ink" aria-hidden="true" />
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-danger">{error}</p>}
    </section>
  );
}
