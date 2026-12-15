"use client";

import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isSoundOn, setSoundOn, subscribeSound } from "@/lib/sound/preference";
import { iconBtn } from "@/lib/ui";

// Serverda har doim "yoqilgan" deb chiziladi, brauzerda saqlangan tanlov o'qilgach yangilanadi (hydration xatosisiz)
const useSoundOn = () => useSyncExternalStore(subscribeSound, isSoundOn, () => true);

/** Interfeys tovushlarini yoqish/o'chirish tugmasi (sarlavhada, mavzu tugmasi yonida) */
export function SoundToggle({ className = "" }: { className?: string }) {
  const on = useSoundOn();
  const label = on ? "Tovushni o‘chirish" : "Tovushni yoqish";

  return (
    <button type="button" onClick={() => setSoundOn(!on)} className={`${iconBtn} ${className}`} aria-label={label} aria-pressed={!on} title={label}>
      {on ? <Volume2 className="size-[18px]" /> : <VolumeX className="size-[18px]" />}
    </button>
  );
}

/** Juda tor telefonlarda sarlavhada joy yetmaydi, shuning uchun tugma menyu ichiga ko'chadi */
export function SoundMenuItem({ className }: { className: string }) {
  const on = useSoundOn();

  return (
    <button type="button" onClick={() => setSoundOn(!on)} className={className} aria-pressed={!on}>
      <span className="inline-flex items-center gap-2">
        {on ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
        {on ? "Tovush yoqilgan (o‘chirish)" : "Tovush o‘chiq (yoqish)"}
      </span>
    </button>
  );
}
