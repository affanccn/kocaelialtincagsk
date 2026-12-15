import fs from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { defaultSiteContent, mergeSiteContent, type SiteContent } from "./site-content";
import { deleteCloudFile, getStorageMode, readCloudJson, writeCloudJson } from "./storage";

const SITE_CLOUD_PATH = "site/config.json";
const LOCAL_SITE_PATH = path.join(process.cwd(), "content", "site-overrides.json");
const SITE_CACHE_TTL_MS = 60_000;

let siteCache: { fetchedAt: number; overrides: Partial<SiteContent> | null } | null = null;

export async function readRawSiteOverrides(): Promise<Partial<SiteContent> | null> {
  if (siteCache && Date.now() - siteCache.fetchedAt < SITE_CACHE_TTL_MS) {
    return siteCache.overrides;
  }

  const mode = getStorageMode();
  let overrides: Partial<SiteContent> | null = null;

  if (mode === "firebase") {
    overrides = await readCloudJson<Partial<SiteContent>>(SITE_CLOUD_PATH);
  } else if (mode === "local") {
    try {
      const raw = await fs.readFile(LOCAL_SITE_PATH, "utf8");
      overrides = JSON.parse(raw) as Partial<SiteContent>;
    } catch {
      overrides = null;
    }
  }

  siteCache = { fetchedAt: Date.now(), overrides };
  return overrides;
}

/** Sunucu bileşenleri için istek başına tek sefer çalışan birleştirilmiş site içeriği okuyucusu. */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  const overrides = await readRawSiteOverrides();
  return mergeSiteContent(overrides);
});

export async function saveSiteContent(nextContent: Partial<SiteContent>): Promise<SiteContent> {
  const mode = getStorageMode();
  if (mode === "unconfigured-cloud") {
    throw new Error("Firebase Storage aktif değil. Firebase Console > Build > Storage bölümünden etkinleştirin.");
  }

  const merged = mergeSiteContent(nextContent);

  if (mode === "firebase") {
    await writeCloudJson(SITE_CLOUD_PATH, merged);
  } else {
    await fs.mkdir(path.dirname(LOCAL_SITE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_SITE_PATH, JSON.stringify(merged, null, 2), "utf8");
  }

  siteCache = { fetchedAt: Date.now(), overrides: merged };
  return merged;
}

export async function resetSiteContent(): Promise<SiteContent> {
  const mode = getStorageMode();
  if (mode === "unconfigured-cloud") {
    throw new Error("Firebase Storage aktif değil.");
  }

  if (mode === "firebase") {
    await deleteCloudFile(SITE_CLOUD_PATH).catch(() => {});
  } else {
    await fs.unlink(LOCAL_SITE_PATH).catch(() => {});
  }

  siteCache = null;
  return structuredClone(defaultSiteContent);
}
