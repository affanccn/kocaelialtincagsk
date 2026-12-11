import type { Match } from "@/content/site";
import { fetchLatestKaskfMatches } from "./kaskf";
import { getRecentKaskfResults, type KaskfResultMatch } from "./kaskf-standings";
import { getSiteContent } from "./site-store";

type CachedPayload = {
  fetchedAt: number;
  sourceFile: string | null;
  upcomingFromExcel: Match[];
  recentPlayed: KaskfResultMatch[];
};

const TTL_MS = 1000 * 60 * 60 * 6; // 6 saatte bir otomatik güncelleme
let memoryCache: CachedPayload | null = null;

async function fetchKaskfAuto(): Promise<CachedPayload> {
  if (memoryCache && Date.now() - memoryCache.fetchedAt < TTL_MS) {
    return memoryCache;
  }

  const [excelResult, recentResults] = await Promise.allSettled([
    fetchLatestKaskfMatches(),
    getRecentKaskfResults(),
  ]);

  const upcomingFromExcel: Match[] =
    excelResult.status === "fulfilled" ? excelResult.value.matches : [];
  const sourceFile =
    excelResult.status === "fulfilled" ? excelResult.value.fileName : null;
  const recentPlayed: KaskfResultMatch[] =
    recentResults.status === "fulfilled" ? recentResults.value : [];

  const payload: CachedPayload = {
    fetchedAt: Date.now(),
    sourceFile,
    upcomingFromExcel,
    recentPlayed,
  };

  // Yalnızca gerçek veri geldiyse önbelleğe al (hata durumunda tekrar dener)
  if (upcomingFromExcel.length > 0 || recentPlayed.length > 0) {
    memoryCache = payload;
  }
  return payload;
}

export type LiveMatchesData = {
  sourceFile: string | null;
  upcoming: Match[];
  played: Array<Match & { weekLabel?: string }>;
  next: Match | null;
  last: (Match & { weekLabel?: string }) | null;
};

/**
 * Ana sayfa ve /maclar sayfası için canlı otomatik fikstür + son skorlar.
 * Veriler doğrudan KASKF Haftalık Program Excel'inden ve Puan Durumu tablosundan gelir.
 */
export async function getLiveMatches(now = new Date()): Promise<LiveMatchesData> {
  const [{ sourceFile, upcomingFromExcel, recentPlayed }, site] = await Promise.all([
    fetchKaskfAuto(),
    getSiteContent(),
  ]);

  const customUpcoming = (site.customMatches ?? []).filter((m) => !m.score && new Date(m.date) >= now);
  const customPlayed = (site.customMatches ?? []).filter((m) => Boolean(m.score) || new Date(m.date) < now);

  const sortedExcel = [...upcomingFromExcel].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const futureExcel = sortedExcel.filter((m) => new Date(m.date) >= now);
  const upcomingBase = futureExcel.length > 0 ? futureExcel : sortedExcel;
  const upcoming = [...customUpcoming, ...upcomingBase].sort((a, b) => +new Date(a.date) - +new Date(b.date));

  const kaskfPlayed: Array<Match & { weekLabel?: string }> = recentPlayed.map((r) => ({
    id: r.id,
    date: now.toISOString(),
    category: r.category,
    competition: r.competition,
    weekLabel: r.weekLabel,
    home: r.home,
    away: r.away,
    venue: r.weekLabel ? `${r.weekLabel} · KASKF` : "KASKF Resmî Lig",
    score: r.score,
  }));

  const sortedCustomPlayed = [...customPlayed].sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const played = [...sortedCustomPlayed, ...kaskfPlayed];

  return {
    sourceFile,
    upcoming,
    played,
    next: upcoming[0] ?? null,
    last: played[0] ?? null,
  };
}
