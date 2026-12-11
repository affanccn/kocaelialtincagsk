import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { del, list, put } from "@vercel/blob";
import { news as staticNews, type NewsItem } from "@/content/site";
import { getStorageMode } from "./gallery-store";

export type ManagedNewsItem = NewsItem & {
  id?: string;
  createdAt?: string;
  fromPanel?: boolean;
};

const ALL_BLOB_PATH = "news/all-v2.json";
const LEGACY_BLOB_PATH = "news/meta.json";
const LOCAL_ALL_PATH = path.join(process.cwd(), "content", "news-all.json");
const LOCAL_LEGACY_PATH = path.join(process.cwd(), "content", "news-uploads.json");
const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "public", "haberler", "uploads");

function slugifyTurkish(input: string) {
  const map: Record<string, string> = {
    ç: "c",
    ğ: "g",
    ı: "i",
    İ: "i",
    ö: "o",
    ş: "s",
    ü: "u",
    Ç: "c",
    Ğ: "g",
    Ö: "o",
    Ş: "s",
    Ü: "u",
  };
  const base = input
    .replace(/[çğıİöşüÇĞÖŞÜ]/g, (ch) => map[ch] ?? ch)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "haber"}-${Date.now().toString(36).slice(-4)}`;
}

async function readJsonFromStore<T>(blobPath: string, localPath: string): Promise<T | null> {
  const mode = getStorageMode();
  if (mode === "blob") {
    try {
      const { blobs } = await list({ prefix: blobPath, limit: 1 });
      const meta = blobs.find((b) => b.pathname === blobPath) ?? blobs[0];
      if (!meta) return null;
      const res = await fetch(meta.url, { cache: "no-store" });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      return null;
    }
  }
  if (mode === "local") {
    try {
      const raw = await fs.readFile(localPath, "utf8");
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }
  return null;
}

async function saveAllNews(items: ManagedNewsItem[]) {
  const mode = getStorageMode();
  if (mode === "blob") {
    await put(ALL_BLOB_PATH, JSON.stringify(items, null, 2), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
    return;
  }
  if (mode === "local") {
    await fs.mkdir(path.dirname(LOCAL_ALL_PATH), { recursive: true });
    await fs.writeFile(LOCAL_ALL_PATH, JSON.stringify(items, null, 2), "utf8");
  }
}

/**
 * Tüm düzenlenebilir haber listesini döndürür.
 * İlk çalıştırmada mevcut panel haberleri + varsayılan 5 haberle otomatik başlatılır.
 */
export async function listAllManagedNews(): Promise<ManagedNewsItem[]> {
  const all = await readJsonFromStore<ManagedNewsItem[]>(ALL_BLOB_PATH, LOCAL_ALL_PATH);
  if (Array.isArray(all)) return all;

  const legacy = (await readJsonFromStore<ManagedNewsItem[]>(LEGACY_BLOB_PATH, LOCAL_LEGACY_PATH)) ?? [];
  const legacySorted = [...legacy].sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const staticSorted = [...staticNews].sort((a, b) => +new Date(b.date) - +new Date(a.date));
  return [...legacySorted, ...staticSorted];
}

export async function getAllNews(): Promise<NewsItem[]> {
  return listAllManagedNews();
}

export async function getNewsBySlug(slug: string): Promise<NewsItem | null> {
  const all = await listAllManagedNews();
  return all.find((n) => n.slug === slug) ?? null;
}

async function storeNewsImage(buffer: Buffer, contentType: string, id: string): Promise<string> {
  const mode = getStorageMode();
  const ext = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  if (mode === "blob") {
    const blob = await put(`news/${id}.${ext}`, buffer, {
      access: "public",
      contentType,
      addRandomSuffix: false,
    });
    return blob.url;
  }
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const filename = `${id}.${ext}`;
  await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, filename), buffer);
  return `/haberler/uploads/${filename}`;
}

export async function addNewsItem(params: {
  title: string;
  category: NewsItem["category"];
  date?: string;
  excerpt?: string;
  bodyText: string;
  imageUrl?: string;
  imageBuffer?: Buffer;
  imageContentType?: string;
}): Promise<ManagedNewsItem> {
  const mode = getStorageMode();
  if (mode === "unconfigured-vercel") {
    throw new Error("Vercel Blob aktif değil. Vercel panelinden Storage > Blob ekleyin.");
  }

  const title = params.title.trim();
  if (!title) throw new Error("Haber başlığı gerekli.");

  const paragraphs = params.bodyText
    .split(/\r?\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) throw new Error("Haber metni gerekli.");

  const id = `n-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`;
  const slug = slugifyTurkish(title);
  const date = params.date?.trim() || new Date().toISOString().slice(0, 10);
  const excerpt = params.excerpt?.trim() || paragraphs[0].slice(0, 155);

  let image = params.imageUrl?.trim() || undefined;
  if (params.imageBuffer && params.imageContentType) {
    image = await storeNewsImage(params.imageBuffer, params.imageContentType, id);
  }

  const item: ManagedNewsItem = {
    id,
    slug,
    title,
    category: params.category,
    date,
    excerpt,
    body: paragraphs,
    ...(image ? { image } : {}),
    createdAt: new Date().toISOString(),
    fromPanel: true,
  };

  const existing = await listAllManagedNews();
  await saveAllNews([item, ...existing]);
  return item;
}

export async function updateNewsItem(params: {
  slug: string;
  title: string;
  category: NewsItem["category"];
  date?: string;
  excerpt?: string;
  bodyText: string;
  imageUrl?: string;
  removeImage?: boolean;
  imageBuffer?: Buffer;
  imageContentType?: string;
}): Promise<ManagedNewsItem | null> {
  const mode = getStorageMode();
  if (mode === "unconfigured-vercel") {
    throw new Error("Vercel Blob aktif değil.");
  }

  const existing = await listAllManagedNews();
  const idx = existing.findIndex((n) => n.slug === params.slug);
  if (idx === -1) return null;

  const current = existing[idx];
  const title = params.title.trim() || current.title;
  const paragraphs = params.bodyText
    .split(/\r?\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const body = paragraphs.length > 0 ? paragraphs : current.body;
  const date = params.date?.trim() || current.date;
  const excerpt = params.excerpt?.trim() || body[0]?.slice(0, 155) || current.excerpt;

  let image = params.removeImage ? undefined : params.imageUrl?.trim() || current.image;
  if (params.imageBuffer && params.imageContentType) {
    const id = `n-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`;
    image = await storeNewsImage(params.imageBuffer, params.imageContentType, id);
  }

  const updated: ManagedNewsItem = {
    ...current,
    title,
    category: params.category,
    date,
    excerpt,
    body,
    image,
  };
  if (!image) delete updated.image;

  const next = [...existing];
  next[idx] = updated;
  await saveAllNews(next);
  return updated;
}

export async function removeNewsItem(slug: string): Promise<boolean> {
  const mode = getStorageMode();
  if (mode === "unconfigured-vercel") {
    throw new Error("Vercel Blob aktif değil.");
  }

  const existing = await listAllManagedNews();
  const target = existing.find((n) => n.slug === slug);
  if (!target) return false;

  if (target.image) {
    if (mode === "blob" && target.image.includes(".blob.vercel-storage.com")) {
      try {
        await del(target.image);
      } catch {
        // zaten silinmiş olabilir
      }
    } else if (target.image.startsWith("/haberler/uploads/")) {
      const filePath = path.join(LOCAL_UPLOAD_DIR, path.basename(target.image));
      await fs.unlink(filePath).catch(() => {});
    }
  }

  await saveAllNews(existing.filter((n) => n.slug !== slug));
  return true;
}
