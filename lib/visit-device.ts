/**
 * Brauzer matnidan (User-Agent) faqat umumiy turlarni ajratadi: qurilma, operatsion tizim, brauzer.
 * To'liq matn saqlanmaydi.
 */
export type DeviceInfo = { device: "Telefon" | "Planshet" | "Kompyuter"; os: string; browser: string };

export function detectDevice(ua: string): DeviceInfo {
  const tablet = /ipad|tablet|playbook|silk/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua));
  const mobile = /mobi|iphone|ipod|android/i.test(ua);
  const device = tablet ? "Planshet" : mobile ? "Telefon" : "Kompyuter";

  let os = "Boshqa";
  if (/android/i.test(ua)) os = "Android";
  else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/windows/i.test(ua)) os = "Windows";
  else if (/macintosh|mac os x/i.test(ua)) os = "macOS";
  else if (/cros/i.test(ua)) os = "ChromeOS";
  else if (/linux/i.test(ua)) os = "Linux";

  let browser = "Boshqa";
  if (/edg(e|a|ios)?\//i.test(ua)) browser = "Edge";
  else if (/opr\/|opera/i.test(ua)) browser = "Opera";
  else if (/samsungbrowser/i.test(ua)) browser = "Samsung Internet";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/chrome|crios/i.test(ua)) browser = "Chrome";
  else if (/safari/i.test(ua)) browser = "Safari";

  return { device, os, browser };
}
