import { unstable_cache } from "next/cache";
import { matches as staticMatches, type Match } from "@/content/site";
import { fetchLatestKaskfMatches } from "./kaskf";
import { getRecentKaskfResults, type KaskfResultMatch } from "./kaskf-standings";

/**
 * KASKF Haftalık Program Excel'i ve son maç skorlarını otomatik çeker.
 * 12 saatte bir (günde 2 kez) otomatik yenilenir — hiçbir manuel işlem gerektirmez.
 */
const fetchCachedKaskfAuto = unstable_cache(
  async () => {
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

    return {
      sourceFile,
      upcomingFromExcel,
      recentPlayed,
    };
  },
  ["kaskf-auto-fixture-v1"],
  { revalidate: 60 * 60 * 12 }, // 12 saatte bir otomatik güncelleme
);

export type LiveMatchesData = {
  sourceFile: string | null;
  upcoming: Match[];
  played: Array<Match & { weekLabel?: string }>;
  next: Match | null;
  last: (Match & { weekLabel?: string }) | null;
};

/**
 * Ana sayfa ve /maclar sayfası için canlı otomatik fikstür + son skorlar.
 */
export async function getLiveMatches(now = new Date()): Promise<LiveMatchesData> {
  const { sourceFile, upcomingFromExcel, recentPlayed } = await fetchCachedKaskfAuto();

  // Yaklaşan maçlar: KASKF Excel'inden gelenler (tarihi geçmemiş olanlar; hepsi geçmişse en son haftayı göster)
  const sortedExcel = [...upcomingFromExcel].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const futureExcel = sortedExcel.filter((m) => new Date(m.date) >= now);
  const upcoming =
    futureExcel.length > 0
      ? futureExcel
      : sortedExcel.length > 0
        ? sortedExcel
        : staticMatches.filter((m) => !m.score);

  // Oynanan maç skorları: KASKF Puan Durumu widget'ından otomatik çekilenler
  const played: Array<Match & { weekLabel?: string }> =
    recentPlayed.length > 0
      ? recentPlayed.map((r) => ({
          id: r.id,
          date: now.toISOString(),
          category: r.category,
          competition: r.competition,
          weekLabel: r.weekLabel,
          home: r.home,
          away: r.away,
          venue: r.weekLabel ? `${r.weekLabel} · KASKF` : "KASKF Resmî Lig",
          score: r.score,
        }))
      : staticMatches.filter((m) => Boolean(m.score)).reverse();

  return {
    sourceFile,
    upcoming,
    played,
    next: upcoming[0] ?? null,
    last: played[0] ?? null,
  };
}
