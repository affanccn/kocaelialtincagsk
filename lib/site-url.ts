/** Sitenin kanonik adresi: NEXT_PUBLIC_SITE_URL ortam değişkeninden okunur. */
const DEFAULT_SITE_URL = "https://kocaelialtincagsk.com";

function normalize(url: string | undefined) {
  const value = (url ?? "").trim();
  if (!value) return DEFAULT_SITE_URL;
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  return withProtocol.replace(/\/+$/, "");
}

export const SITE_URL = normalize(process.env.NEXT_PUBLIC_SITE_URL);

export function absoluteUrl(path = "/") {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
