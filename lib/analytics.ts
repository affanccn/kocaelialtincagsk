import { track } from "@vercel/analytics";

/**
 * Ön kayıt tıklamaları için tek analitik noktası.
 * Vercel Web Analytics + varsa GA4 / GTM olaylarını besler.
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

  try {
    track("pre_register_click", { source });
  } catch {
    // Vercel Analytics yüklenmediyse sessizce geç
  }

  w.dataLayer?.push(payload);
  w.gtag?.("event", "pre_register_click", { source });
}
