import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { gallery as staticGallery } from "@/content/site";
import {
  deleteCloudAssetByUrl,
  getStorageMode,
  readCloudJson,
  uploadCloudAsset,
  writeCloudJson,
  type StorageMode,
} from "./storage";

export { getStorageMode, type StorageMode };

export type UploadedGalleryItem = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  ratio: number;
  createdAt: string;
};

const ALL_CLOUD_PATH = "gallery/all-v2.json";
const LEGACY_CLOUD_PATH = "gallery/meta.json";
const LOCAL_ALL_PATH = path.join(process.cwd(), "content", "gallery-all.json");
const LOCAL_LEGACY_PATH = path.join(process.cwd(), "content", "gallery-uploads.json");
const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "public", "galeri", "uploads");

async function readJson<T>(cloudPath: string, localPath: string): Promise<T | null> {
  const mode = getStorageMode();
  if (mode === "firebase") {
    return readCloudJson<T>(cloudPath);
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

async function saveMeta(items: UploadedGalleryItem[]) {
  const mode = getStorageMode();
  if (mode === "firebase") {
    await writeCloudJson(ALL_CLOUD_PATH, items);
    return;
  }
  if (mode === "local") {
    await fs.mkdir(path.dirname(LOCAL_ALL_PATH), { recursive: true });
    await fs.writeFile(LOCAL_ALL_PATH, JSON.stringify(items, null, 2), "utf8");
  }
}

export async function listUploadedGallery(): Promise<UploadedGalleryItem[]> {
  const current = await readJson<UploadedGalleryItem[]>(ALL_CLOUD_PATH, LOCAL_ALL_PATH);
  if (Array.isArray(current)) return current;

  const legacy = (await readJson<UploadedGalleryItem[]>(LEGACY_CLOUD_PATH, LOCAL_LEGACY_PATH)) ?? [];
  const seededDefaults: UploadedGalleryItem[] = staticGallery
    .filter((g): g is typeof g & { src: string } => Boolean(g.src))
    .map((g) => ({
      id: g.id,
      src: g.src,
      alt: g.alt,
      caption: g.caption,
      ratio: g.ratio,
      createdAt: "2026-12-10T00:00:00.000Z",
    }));

  return [...legacy, ...seededDefaults];
}

export async function addGalleryPhoto(params: {
  buffer: Buffer;
  contentType: string;
  caption: string;
  ratio: number;
}): Promise<UploadedGalleryItem> {
  const mode = getStorageMode();
  if (mode === "unconfigured-cloud") {
    throw new Error("Firebase Storage aktif değil. Firebase Console > Build > Storage bölümünden etkinleştirin.");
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
  if (mode === "firebase") {
    src = await uploadCloudAsset(`gallery/${id}.${ext}`, params.buffer, params.contentType);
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

export async function updateGalleryCaption(id: string, caption: string): Promise<UploadedGalleryItem | null> {
  const mode = getStorageMode();
  if (mode === "unconfigured-cloud") {
    throw new Error("Firebase Storage aktif değil.");
  }

  const existing = await listUploadedGallery();
  const idx = existing.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const clean = caption.trim() || "Altınçağ SK";
  const updated: UploadedGalleryItem = { ...existing[idx], caption: clean, alt: clean };
  const next = [...existing];
  next[idx] = updated;
  await saveMeta(next);
  return updated;
}

export async function removeGalleryPhoto(id: string): Promise<boolean> {
  const mode = getStorageMode();
  if (mode === "unconfigured-cloud") {
    throw new Error("Firebase Storage aktif değil.");
  }

  const existing = await listUploadedGallery();
  const target = existing.find((item) => item.id === id);
  if (!target) return false;

  if (mode === "firebase" && /^https?:\/\//i.test(target.src)) {
    await deleteCloudAssetByUrl(target.src);
  } else if (target.src.startsWith("/galeri/uploads/")) {
    const filePath = path.join(LOCAL_UPLOAD_DIR, path.basename(target.src));
    await fs.unlink(filePath).catch(() => {});
  }

  await saveMeta(existing.filter((item) => item.id !== id));
  return true;
}
