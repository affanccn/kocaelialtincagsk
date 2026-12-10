import fs from "node:fs/promises";
import path from "node:path";
import { list, put } from "@vercel/blob";
import { matches as staticMatches, type Match } from "@/content/site";
import { getStorageMode } from "./gallery-store";

const META_BLOB_PATH = "matches/meta.json";
const LOCAL_META_PATH = path.join(process.cwd(), "content", "matches-uploads.json");

export async function listStoredMatches(): Promise<Match[]> {
  const mode = getStorageMode();
  if (mode === "blob") {
    try {
      const { blobs } = await list({ prefix: META_BLOB_PATH, limit: 1 });
      const meta = blobs.find((b) => b.pathname === META_BLOB_PATH) ?? blobs[0];
      if (!meta) return [];
      const res = await fetch(meta.url, { cache: "no-store" });
      if (!res.ok) return [];
      const data = (await res.json()) as Match[];
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }
  if (mode === "local") {
    try {
      const raw = await fs.readFile(LOCAL_META_PATH, "utf8");
      const data = JSON.parse(raw) as Match[];
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }
  return [];
}

async function saveMatches(items: Match[]) {
  const mode = getStorageMode();
  if (mode === "unconfigured-vercel") {
    throw new Error("Vercel Blob aktif değil. Vercel panelinden Storage > Blob ekleyin.");
  }
  const sorted = [...items].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  if (mode === "blob") {
    await put(META_BLOB_PATH, JSON.stringify(sorted, null, 2), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
    return sorted;
  }
  await fs.mkdir(path.dirname(LOCAL_META_PATH), { recursive: true });
  await fs.writeFile(LOCAL_META_PATH, JSON.stringify(sorted, null, 2), "utf8");
  return sorted;
}

/**
 * Canlı fikstürü döndürür: Panelden / KASKF'den eklenmiş maç varsa onları,
 * yoksa content/site.ts varsayılan maçlarını kullanır.
 */
export async function getLiveMatches(now = new Date()) {
  const stored = await listStoredMatches();
  const source = stored.length > 0 ? stored : staticMatches;
  const sorted = [...source].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const played = sorted.filter((m) => m.score || new Date(m.date) < now).reverse();
  const upcoming = sorted.filter((m) => !m.score && new Date(m.date) >= now);
  return { all: sorted, played, upcoming, next: upcoming[0] ?? null, last: played[0] ?? null };
}

/** KASKF'den gelen maçları mevcut maçlarla tekilleştirerek birleştirir (eski skorları korur). */
export async function mergeMatches(incoming: Match[]) {
  const existing = await listStoredMatches();
  const map = new Map<string, Match>();

  const keyOf = (m: Match) => `${m.date.slice(0, 16)}|${m.home.toLowerCase()}|${m.away.toLowerCase()}`;
  for (const m of existing) map.set(keyOf(m), m);

  let addedCount = 0;
  for (const m of incoming) {
    const k = keyOf(m);
    const prev = map.get(k);
    if (prev) {
      map.set(k, { ...m, id: prev.id, score: prev.score });
    } else {
      map.set(k, m);
      addedCount++;
    }
  }

  const saved = await saveMatches(Array.from(map.values()));
  return { addedCount, total: saved.length, matches: saved };
}

export async function updateMatchScore(id: string, score?: { home: number; away: number }) {
  const existing = await listStoredMatches();
  const idx = existing.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  const updated: Match = score ? { ...existing[idx], score } : { ...existing[idx], score: undefined };
  existing[idx] = updated;
  await saveMatches(existing);
  return updated;
}

export async function removeStoredMatch(id: string) {
  const existing = await listStoredMatches();
  const next = existing.filter((m) => m.id !== id);
  if (next.length === existing.length) return false;
  await saveMatches(next);
  return true;
}
