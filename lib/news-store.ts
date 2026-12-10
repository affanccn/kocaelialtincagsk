import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { del, list, put } from "@vercel/blob";
import { news as staticNews, type NewsItem } from "@/content/site";
import { getStorageMode } from "./gallery-store";

export type UploadedNewsItem = NewsItem & {
  id: string;
  createdAt: string;
  fromPanel: true;
};

const META_BLOB_PATH = "news/meta.json";
const LOCAL_META_PATH = path.join(process.cwd(), "content", "news-uploads.json");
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

export async function listUploadedNews(): Promise<UploadedNewsItem[]> {
  const mode = getStorageMode();
  if (mode === "blob") {
    try {
      const { blobs } = await list({ prefix: META_BLOB_PATH, limit: 1 });
      const meta = blobs.find((b) => b.pathname === META_BLOB_PATH) ?? blobs[0];
      if (!meta) return [];
      const res = await fetch(meta.url, { cache: "no-store" });
      if (!res.ok) return [];
      const data = (await res.json()) as UploadedNewsItem[];
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }
  if (mode === "local") {
    try {
      const raw = await fs.readFile(LOCAL_META_PATH, "utf8");
      const data = JSON.parse(raw) as UploadedNewsItem[];
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }
  return [];
}

async function saveMeta(items: UploadedNewsItem[]) {
  const mode = getStorageMode();
  if (mode === "blob") {
    await put(META_BLOB_PATH, JSON.stringify(items, null, 2), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
    return;
  }
  if (mode === "local") {
    await fs.mkdir(path.dirname(LOCAL_META_PATH), { recursive: true });
    await fs.writeFile(LOCAL_META_PATH, JSON.stringify(items, null, 2), "utf8");
  }
}

export async function getAllNews(): Promise<NewsItem[]> {
  const uploaded = await listUploadedNews();
  const uploadedSorted = [...uploaded].sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const staticSorted = [...staticNews].sort((a, b) => +new Date(b.date) - +new Date(a.date));
  // Panelden eklenen yeni haberler her zaman statik haberlerin üstünde listelenir
  return [...uploadedSorted, ...staticSorted];
}

export async function getNewsBySlug(slug: string): Promise<NewsItem | null> {
  const uploaded = await listUploadedNews();
  return uploaded.find((n) => n.slug === slug) ?? staticNews.find((n) => n.slug === slug) ?? null;
}

export async function addNewsItem(params: {
  title: string;
  category: NewsItem["category"];
  date?: string;
  excerpt?: string;
  bodyText: string;
  imageBuffer?: Buffer;
  imageContentType?: string;
}): Promise<UploadedNewsItem> {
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

  let image: string | undefined;
  if (params.imageBuffer && params.imageContentType) {
    const ext =
      params.imageContentType === "image/png"
        ? "png"
        : params.imageContentType === "image/webp"
          ? "webp"
          : "jpg";
    if (mode === "blob") {
      const blob = await put(`news/${id}.${ext}`, params.imageBuffer, {
        access: "public",
        contentType: params.imageContentType,
        addRandomSuffix: false,
      });
      image = blob.url;
    } else {
      await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
      const filename = `${id}.${ext}`;
      await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, filename), params.imageBuffer);
      image = `/haberler/uploads/${filename}`;
    }
  }

  const item: UploadedNewsItem = {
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

  const existing = await listUploadedNews();
  await saveMeta([item, ...existing]);
  return item;
}

export async function removeNewsItem(slug: string): Promise<boolean> {
  const mode = getStorageMode();
  if (mode === "unconfigured-vercel") {
    throw new Error("Vercel Blob aktif değil.");
  }

  const existing = await listUploadedNews();
  const target = existing.find((n) => n.slug === slug);
  if (!target) return false;

  if (target.image) {
    if (mode === "blob") {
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

  await saveMeta(existing.filter((n) => n.slug !== slug));
  return true;
}
