import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { del, list, put } from "@vercel/blob";

export type UploadedGalleryItem = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  ratio: number;
  createdAt: string;
};

export type StorageMode = "blob" | "local" | "unconfigured-vercel";

const META_BLOB_PATH = "gallery/meta.json";
const LOCAL_META_PATH = path.join(process.cwd(), "content", "gallery-uploads.json");
const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "public", "galeri", "uploads");

export function getStorageMode(): StorageMode {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  if (process.env.VERCEL === "1") return "unconfigured-vercel";
  return "local";
}

export async function listUploadedGallery(): Promise<UploadedGalleryItem[]> {
  const mode = getStorageMode();
  if (mode === "blob") {
    try {
      const { blobs } = await list({ prefix: META_BLOB_PATH, limit: 1 });
      const meta = blobs.find((b) => b.pathname === META_BLOB_PATH) ?? blobs[0];
      if (!meta) return [];
      const res = await fetch(meta.url, { cache: "no-store" });
      if (!res.ok) return [];
      const data = (await res.json()) as UploadedGalleryItem[];
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }
  if (mode === "local") {
    try {
      const raw = await fs.readFile(LOCAL_META_PATH, "utf8");
      const data = JSON.parse(raw) as UploadedGalleryItem[];
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }
  return [];
}

async function saveMeta(items: UploadedGalleryItem[]) {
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

export async function addGalleryPhoto(params: {
  buffer: Buffer;
  contentType: string;
  caption: string;
  ratio: number;
}): Promise<UploadedGalleryItem> {
  const mode = getStorageMode();
  if (mode === "unconfigured-vercel") {
    throw new Error("Vercel Blob aktif değil. Vercel panelinden Storage > Blob ekleyin.");
  }

  const ext =
    params.contentType === "image/png"
      ? "png"
      : params.contentType === "image/webp"
        ? "webp"
        : "jpg";
  const id = `u-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  const caption = params.caption.trim() || "Altınçağ SK";
  const ratio = Number.isFinite(params.ratio) && params.ratio > 0.3 && params.ratio < 3 ? params.ratio : 1;

  let src = "";
  if (mode === "blob") {
    const blob = await put(`gallery/${id}.${ext}`, params.buffer, {
      access: "public",
      contentType: params.contentType,
      addRandomSuffix: false,
    });
    src = blob.url;
  } else {
    await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
    const filename = `${id}.${ext}`;
    await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, filename), params.buffer);
    src = `/galeri/uploads/${filename}`;
  }

  const item: UploadedGalleryItem = {
    id,
    src,
    alt: caption,
    caption,
    ratio,
    createdAt: new Date().toISOString(),
  };

  const existing = await listUploadedGallery();
  await saveMeta([item, ...existing]);
  return item;
}

export async function removeGalleryPhoto(id: string): Promise<boolean> {
  const mode = getStorageMode();
  if (mode === "unconfigured-vercel") {
    throw new Error("Vercel Blob aktif değil.");
  }

  const existing = await listUploadedGallery();
  const target = existing.find((item) => item.id === id);
  if (!target) return false;

  if (mode === "blob") {
    try {
      await del(target.src);
    } catch {
      // Blob zaten silinmiş olabilir
    }
  } else if (target.src.startsWith("/galeri/uploads/")) {
    const filePath = path.join(LOCAL_UPLOAD_DIR, path.basename(target.src));
    await fs.unlink(filePath).catch(() => {});
  }

  await saveMeta(existing.filter((item) => item.id !== id));
  return true;
}
