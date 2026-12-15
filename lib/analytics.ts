/**
 * Ön kayıt tıklamaları için tek analitik noktası.
 * Varsa GA4 / Google Tag Manager olaylarını besler.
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
  | "schedule"
  | (string & {});

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

export function trackPreRegister(source: PreRegisterSource) {
  if (typeof window === "undefined") return;
  const w = window as AnalyticsWindow;
  const payload = { event: "pre_register_click", source };

  w.dataLayer?.push(payload);
  w.gtag?.("event", "pre_register_click", { source });
}
