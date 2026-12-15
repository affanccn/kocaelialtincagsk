import { getAnalytics, isSupported, logEvent, type Analytics } from "firebase/analytics";
import { getClientApp } from "./firebase-client";

/**
 * Ön kayıt tıklamaları için tek analitik noktası.
 * Firebase Analytics + varsa GA4 / Google Tag Manager olaylarını besler.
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

let analyticsPromise: Promise<Analytics | null> | null = null;

function resolveAnalytics(): Promise<Analytics | null> {
  if (!analyticsPromise) {
    analyticsPromise = isSupported()
      .then((ok) => (ok ? getAnalytics(getClientApp()) : null))
      .catch(() => null);
  }
  return analyticsPromise;
}

export function trackPreRegister(source: PreRegisterSource) {
  if (typeof window === "undefined") return;
  const w = window as AnalyticsWindow;
  const payload = { event: "pre_register_click", source };

  w.dataLayer?.push(payload);
  w.gtag?.("event", "pre_register_click", { source });

  resolveAnalytics()
    .then((analytics) => {
      if (analytics) logEvent(analytics, "pre_register_click", { source });
    })
    .catch(() => {});
}
