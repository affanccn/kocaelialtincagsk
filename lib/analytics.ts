/**
 * Ön kayıt tıklamaları için tek analitik noktası.
 * İleride Google Analytics / Vercel Analytics / Meta Pixel eklemek için
 * yalnızca bu fonksiyonu düzenlemeniz yeterli.
 */
export type PreRegisterSource =
  | "header"
  | "hero"
  | "mobile-sticky"
  | "band"
  | "on-kayit-page"
  | "footer"
  | "news"
  | "contact"
  | "menu"
  | (string & {});

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  va?: (...args: unknown[]) => void;
};

export function trackPreRegister(source: PreRegisterSource) {
  if (typeof window === "undefined") return;
  const w = window as AnalyticsWindow;
  const payload = { event: "pre_register_click", source };
  // Google Tag Manager / GA4 kullanılıyorsa
  w.dataLayer?.push(payload);
  w.gtag?.("event", "pre_register_click", { source });
  if (process.env.NODE_ENV !== "production") {
    console.info("[analytics]", payload);
  }
}
