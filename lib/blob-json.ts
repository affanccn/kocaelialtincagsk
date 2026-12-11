import { list, put } from "@vercel/blob";

/**
 * Vercel Blob üzerindeki JSON dosyaları için ortak okuma/yazma yardımcıları.
 *
 * Public blob'lar CDN'de önbelleğe alınır; aynı adrese üzerine yazıldığında eski
 * içerik bir süre daha dönebilir. Bu yüzden:
 *  - Okurken `uploadedAt` zaman damgasını sorgu parametresi olarak ekleyip her
 *    güncellemede yeni bir önbellek anahtarı kullanıyoruz.
 *  - Yazarken CDN önbellek süresini 60 saniyeye indiriyoruz.
 */
export async function readBlobJson<T>(pathname: string): Promise<T | null> {
  try {
    const { blobs } = await list({ prefix: pathname, limit: 10 });
    const meta = blobs.find((b) => b.pathname === pathname);
    if (!meta) return null;
    const version = new Date(meta.uploadedAt).getTime() || Date.now();
    const sep = meta.url.includes("?") ? "&" : "?";
    const res = await fetch(`${meta.url}${sep}v=${version}`, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function writeBlobJson(pathname: string, data: unknown): Promise<void> {
  await put(pathname, JSON.stringify(data, null, 2), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}
