// Foydalanuvchi saytdagi interfeys tovushlarini (tugma bosilganda chalinadigan) yoqib/o'chirib qo'yishi mumkin.
// Tanlov shu brauzerda saqlanadi (localStorage). Boshlang'ich holat: tovush yoqilgan.
const KEY = "yh-sound";
const listeners = new Set<() => void>();

export function isSoundOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true; // xotira yopiq bo'lsa, odatiy holat
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* xotira yopiq bo'lishi mumkin */
  }
  listeners.forEach((l) => l());
}

/** useSyncExternalStore uchun: tanlov o'zgarganda (shu oynada yoki boshqa tabda) xabar beradi */
export function subscribeSound(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}
