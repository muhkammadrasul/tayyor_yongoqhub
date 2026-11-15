"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";

export type FlashMessage = { ok: boolean; text: string };

/** Amal natijasi haqida qisqa xabar. 4 soniyadan keyin o'zi yo'qoladi (xatolar yo'qolmaydi). */
export function useFlash() {
  const [flash, setFlash] = useState<FlashMessage | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((ok: boolean, text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setFlash({ ok, text });
    if (ok) timer.current = setTimeout(() => setFlash(null), 4000);
  }, []);
  const clear = useCallback(() => setFlash(null), []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return { flash, show, clear };
}

export function Flash({ flash, onClose }: { flash: FlashMessage | null; onClose: () => void }) {
  if (!flash) return null;
  return (
    <div
      role={flash.ok ? "status" : "alert"}
      className={`mb-5 flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-medium ${
        flash.ok ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
      }`}
    >
      {flash.ok ? <CircleCheck className="mt-0.5 size-[18px] shrink-0" /> : <CircleAlert className="mt-0.5 size-[18px] shrink-0" />}
      <span className="flex-1">{flash.text}</span>
      <button type="button" onClick={onClose} aria-label="Yopish" className="opacity-70 hover:opacity-100">
        <X className="size-4" />
      </button>
    </div>
  );
}
