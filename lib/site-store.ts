import fs from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { del, list, put } from "@vercel/blob";
import { getStorageMode } from "./gallery-store";
import { defaultSiteContent, mergeSiteContent, type SiteContent } from "./site-content";

const SITE_BLOB_PATH = "site/config.json";
const LOCAL_SITE_PATH = path.join(process.cwd(), "content", "site-overrides.json");

export async function readRawSiteOverrides(): Promise<Partial<SiteContent> | null> {
  const mode = getStorageMode();
  if (mode === "blob") {
    try {
      const { blobs } = await list({ prefix: SITE_BLOB_PATH, limit: 1 });
      const meta = blobs.find((b) => b.pathname === SITE_BLOB_PATH) ?? blobs[0];
      if (!meta) return null;
      const res = await fetch(meta.url, { cache: "no-store" });
      if (!res.ok) return null;
      return (await res.json()) as Partial<SiteContent>;
    } catch {
      return null;
    }
  }
  if (mode === "local") {
    try {
      const raw = await fs.readFile(LOCAL_SITE_PATH, "utf8");
      return JSON.parse(raw) as Partial<SiteContent>;
    } catch {
      return null;
    }
  }
  return null;
}

/** Sunucu bileşenleri için istek başına tek sefer çalışan birleştirilmiş site içeriği okuyucusu. */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  const overrides = await readRawSiteOverrides();
  return mergeSiteContent(overrides);
});

export async function saveSiteContent(nextContent: Partial<SiteContent>): Promise<SiteContent> {
  const mode = getStorageMode();
  if (mode === "unconfigured-vercel") {
    throw new Error("Vercel Blob aktif değil. Vercel panelinden Storage > Blob ekleyin.");
  }

  const merged = mergeSiteContent(nextContent);
  const serialized = JSON.stringify(merged, null, 2);

  if (mode === "blob") {
    await put(SITE_BLOB_PATH, serialized, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
  } else {
    await fs.mkdir(path.dirname(LOCAL_SITE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_SITE_PATH, serialized, "utf8");
  }

  return merged;
}

export async function resetSiteContent(): Promise<SiteContent> {
  const mode = getStorageMode();
  if (mode === "unconfigured-vercel") {
    throw new Error("Vercel Blob aktif değil.");
  }

  if (mode === "blob") {
    try {
      const { blobs } = await list({ prefix: SITE_BLOB_PATH, limit: 1 });
      for (const b of blobs) {
        await del(b.url);
      }
    } catch {
      // zaten yok
    }
  } else {
    await fs.unlink(LOCAL_SITE_PATH).catch(() => {});
  }

  return structuredClone(defaultSiteContent);
}
