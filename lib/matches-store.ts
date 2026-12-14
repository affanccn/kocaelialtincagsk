import type { Match } from "@/content/site";
import { fetchLatestKaskfMatches } from "./kaskf";
import {
  getFullSeasonKaskfFixtures,
  type KaskfSeasonFixture,
  type LeagueFixtureSummary,
} from "./kaskf-standings";
import { getSiteContent } from "./site-store";
import { formatDate } from "./utils";

const DAY_MS = 86_400_000;

function normCat(s: string): string {
  return s.toLocaleUpperCase("tr-TR").replace(/[^A-Z0-9ÇĞİÖŞÜ]/g, "");
}

function normTeam(s: string): string {
  return s
    .toLocaleLowerCase("tr-TR")
    .trim()
    .replace(/\s+(sk|fk)$/i, "")
    .replace(/[^a-z0-9çğıöşü]/g, "")
    .replace(/kulübü|kulubu|spor/g, "");
}

/** Verilen tarihin bulunduğu haftanın Cumartesi gününü (12:00 UTC) döndürür. */
function getWeekendSaturdayMs(ref: Date): number {
  const utcNoon = Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate(), 12, 0, 0);
  const day = new Date(utcNoon).getUTCDay();
  const offsetDays = day === 0 ? -1 : 6 - day;
  return utcNoon + offsetDays * DAY_MS;
}

export type FullFixtureRow = {
  id: string;
  category: string;
  competition: string;
  weekLabel: string;
  weekOrder: number;
  home: string;
  away: string;
  score?: { home: number; away: number };
  dateText?: string;
  venue?: string;
  isCurrentWeek?: boolean;
};

type CachedExcelPayload = {
  fetchedAt: number;
  sourceFile: string | null;
  upcomingFromExcel: Match[];
};

const EXCEL_TTL_MS = 1000 * 60 * 15; // 15 dakika
const MATCH_GRACE_MS = 1000 * 60 * 60 * 2; // Maç başlangıcından 2 saat sonra oynanmış say
let excelCache: CachedExcelPayload | null = null;

async function fetchCachedExcel(): Promise<CachedExcelPayload> {
  if (excelCache && Date.now() - excelCache.fetchedAt < EXCEL_TTL_MS) {
    return excelCache;
  }
  try {
    const res = await fetchLatestKaskfMatches();
    const payload: CachedExcelPayload = {
      fetchedAt: Date.now(),
      sourceFile: res.fileName,
      upcomingFromExcel: res.matches,
    };
    if (res.matches.length > 0) excelCache = payload;
    return payload;
  } catch {
    return { fetchedAt: Date.now(), sourceFile: null, upcomingFromExcel: [] };
  }
}

export type LiveMatchesData = {
  sourceFile: string | null;
  hasFutureExcel: boolean;
  upcoming: Array<Match & { weekLabel?: string; hasExactTime?: boolean }>;
  played: Array<Match & { weekLabel?: string }>;
  fullFixtures: FullFixtureRow[];
  leagues: LeagueFixtureSummary[];
  next: (Match & { weekLabel?: string; hasExactTime?: boolean }) | null;
  last: (Match & { weekLabel?: string }) | null;
};

/**
 * Ana sayfa ve /maclar sayfası için canlı otomatik fikstür, en son oynanan maç sonuçları
 * ve sezonun tüm hafta maçlarını döndürür.
 */
export async function getLiveMatches(now = new Date()): Promise<LiveMatchesData> {
  const [{ sourceFile, upcomingFromExcel }, seasonData, site] = await Promise.all([
    fetchCachedExcel(),
    getFullSeasonKaskfFixtures(),
    getSiteContent(),
  ]);

  const nowMs = now.getTime();
  const customUpcoming = (site.customMatches ?? [])
    .filter((m) => !m.score && new Date(m.date).getTime() + MATCH_GRACE_MS > nowMs)
    .map((m) => ({ ...m, hasExactTime: true }));
  const customPlayed = (site.customMatches ?? []).filter(
    (m) => Boolean(m.score) || new Date(m.date).getTime() + MATCH_GRACE_MS <= nowMs,
  );

  // 1) Yaklaşan Maçlar: Yalnızca gelecekteki haftalık Excel maçları + panel özel maçları + ligdeki sıradaki haftalar
  const sortedExcel = [...upcomingFromExcel].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const futureExcel = sortedExcel.filter((m) => new Date(m.date).getTime() + MATCH_GRACE_MS > nowMs);

  // Sezon fikstüründeki her hafta için tam tarih hesaplama (Excel eşleşmesi veya aktif hafta referansı)
  const baseWeekendMs =
    futureExcel.length > 0 ? getWeekendSaturdayMs(new Date(futureExcel[0].date)) : getWeekendSaturdayMs(now);

  const exactExcelByFixtureId = new Map<string, Match>();
  const leagueAnchor = new Map<string, { week: number; dateMs: number }>();

  for (const ex of sortedExcel) {
    const exCat = normCat(ex.category);
    const exHome = normTeam(ex.home);
    const exAway = normTeam(ex.away);

    const candidates = seasonData.fixtures.filter(
      (f) => normCat(f.category) === exCat && normTeam(f.home) === exHome && normTeam(f.away) === exAway,
    );
    const matched = candidates.find((f) => !f.score) ?? candidates[0];
    if (matched) {
      exactExcelByFixtureId.set(matched.id, ex);
      if (!leagueAnchor.has(matched.leagueId)) {
        leagueAnchor.set(matched.leagueId, {
          week: matched.week,
          dateMs: new Date(ex.date).getTime(),
        });
      }
    }
  }

  for (const f of seasonData.fixtures) {
    if (!leagueAnchor.has(f.leagueId)) {
      leagueAnchor.set(f.leagueId, {
        week: f.upcomingWeek,
        dateMs: baseWeekendMs,
      });
    }
  }

  const resolveFixtureDateIso = (f: KaskfSeasonFixture): string => {
    const direct = exactExcelByFixtureId.get(f.id);
    if (direct) return direct.date;
    const anchor = leagueAnchor.get(f.leagueId) ?? { week: f.upcomingWeek, dateMs: baseWeekendMs };
    return new Date(anchor.dateMs + (f.week - anchor.week) * 7 * DAY_MS).toISOString();
  };

  // Gelecekteki Excel'de zaten olan kategorilerin sıradaki lig maçını mükerrer eklememek için kontrol
  const futureExcelCats = new Set(futureExcel.map((m) => normCat(m.category)));

  const nextSeasonUnplayed: Array<Match & { weekLabel?: string; hasExactTime?: boolean }> = [];
  const seenLeagueUnplayed = new Set<string>();
  for (const fx of seasonData.fixtures) {
    if (fx.score) continue;
    if (seenLeagueUnplayed.has(fx.leagueId)) continue;
    const iso = resolveFixtureDateIso(fx);
    if (new Date(iso).getTime() + MATCH_GRACE_MS <= nowMs) continue;
    seenLeagueUnplayed.add(fx.leagueId);
    if (futureExcelCats.has(normCat(fx.category))) continue;
    nextSeasonUnplayed.push({
      id: fx.id,
      date: iso,
      category: fx.category,
      competition: fx.competition,
      weekLabel: fx.weekLabel,
      home: fx.home,
      away: fx.away,
      venue: `${fx.weekLabel} · KASKF`,
      hasExactTime: false,
    });
  }

  const upcoming: Array<Match & { weekLabel?: string; hasExactTime?: boolean }> = [
    ...customUpcoming,
    ...futureExcel.map((m) => ({ ...m, hasExactTime: true })),
    ...nextSeasonUnplayed,
  ].sort((a, b) => {
    const da = +new Date(a.date);
    const db = +new Date(b.date);
    if (Math.abs(da - db) > DAY_MS / 2) return da - db;
    if (a.hasExactTime !== b.hasExactTime) return a.hasExactTime ? -1 : 1;
    return da - db;
  });

  // 2) Oynanan Sonuçlar: Önce tarih (en yeni önce), ardından lig içi yakınlık ve hafta sırası
  const playedSeason = seasonData.fixtures.filter(
    (f): f is KaskfSeasonFixture & { score: { home: number; away: number } } => Boolean(f.score),
  );

  const maxWeekByLeague = new Map<string, number>();
  for (const f of playedSeason) {
    const prev = maxWeekByLeague.get(f.leagueId) ?? 0;
    if (f.week > prev) maxWeekByLeague.set(f.leagueId, f.week);
  }

  const sortedSeasonPlayed = [...playedSeason].sort((a, b) => {
    const dateDiff = +new Date(resolveFixtureDateIso(b)) - +new Date(resolveFixtureDateIso(a));
    if (Math.abs(dateDiff) > DAY_MS / 2) return dateDiff;
    const distA = (maxWeekByLeague.get(a.leagueId) ?? a.week) - a.week;
    const distB = (maxWeekByLeague.get(b.leagueId) ?? b.week) - b.week;
    if (distA !== distB) return distA - distB;
    return b.week - a.week;
  });

  const kaskfPlayed: Array<Match & { weekLabel?: string }> = sortedSeasonPlayed.map((r) => ({
    id: r.id,
    date: resolveFixtureDateIso(r),
    category: r.category,
    competition: r.competition,
    weekLabel: r.weekLabel,
    home: r.home,
    away: r.away,
    venue: `${r.weekLabel} · ${r.competition}`,
    score: r.score,
  }));

  const sortedCustomPlayed = [...customPlayed].sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const played = [...sortedCustomPlayed, ...kaskfPlayed];

  // 3) Tüm Fikstür Tablosu (sağ sütun için tüm sezon haftaları + haftalık Excel U12 vb. + özel maçlar)
  const fullFixtures: FullFixtureRow[] = [
    ...(site.customMatches ?? []).map((m, i) => ({
      id: m.id,
      category: m.category,
      competition: m.competition,
      weekLabel: "Özel",
      weekOrder: i,
      home: m.home,
      away: m.away,
      score: m.score,
      dateText: formatDate(m.date),
      venue: m.venue,
    })),
    ...sortedExcel
      .filter((m) => {
        const c = normCat(m.category);
        return !seasonData.leagues.some((l) => l.started && normCat(l.shortLabel) === c);
      })
      .map((m, i) => {
        const isFuture = new Date(m.date).getTime() + MATCH_GRACE_MS > nowMs;
        return {
          id: m.id,
          category: m.category,
          competition: m.competition,
          weekLabel: isFuture ? "Bu Hafta" : "Oynandı",
          weekOrder: i + 1,
          home: m.home,
          away: m.away,
          dateText: formatDate(m.date),
          venue: m.venue,
          isCurrentWeek: isFuture,
        };
      }),
    ...seasonData.fixtures.map((f) => {
      const direct = exactExcelByFixtureId.get(f.id);
      const iso = resolveFixtureDateIso(f);
      const fxMs = new Date(iso).getTime();
      return {
        id: f.id,
        category: f.category,
        competition: f.competition,
        weekLabel: f.weekLabel,
        weekOrder: f.week,
        home: f.home,
        away: f.away,
        score: f.score,
        dateText: formatDate(iso),
        venue: direct?.venue,
        isCurrentWeek: !f.score && fxMs + MATCH_GRACE_MS > nowMs && fxMs <= baseWeekendMs + 2 * DAY_MS,
      };
    }),
  ];

  return {
    sourceFile,
    hasFutureExcel: futureExcel.length > 0,
    upcoming,
    played,
    fullFixtures,
    leagues: seasonData.leagues,
    next: upcoming[0] ?? null,
    last: played[0] ?? null,
  };
}
