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

const EXCEL_TTL_MS = 1000 * 60 * 60 * 6; // 6 saat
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
  upcoming: Array<Match & { weekLabel?: string }>;
  played: Array<Match & { weekLabel?: string }>;
  fullFixtures: FullFixtureRow[];
  leagues: LeagueFixtureSummary[];
  next: Match | null;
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

  const customUpcoming = (site.customMatches ?? []).filter((m) => !m.score && new Date(m.date) >= now);
  const customPlayed = (site.customMatches ?? []).filter((m) => Boolean(m.score) || new Date(m.date) < now);

  // 1) Yaklaşan Maçlar: Haftalık Excel'deki saatli/statlı maçlar + panel özel maçları + ligdeki sıradaki haftalar
  const sortedExcel = [...upcomingFromExcel].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const futureExcel = sortedExcel.filter((m) => new Date(m.date) >= now);
  const excelActive = futureExcel.length > 0 ? futureExcel : sortedExcel;

  // Sezon fikstüründeki her hafta için tam tarih hesaplama (Excel eşleşmesi veya aktif hafta referansı)
  const baseWeekendMs =
    excelActive.length > 0 ? getWeekendSaturdayMs(new Date(excelActive[0].date)) : getWeekendSaturdayMs(now);

  const exactExcelByFixtureId = new Map<string, Match>();
  const leagueAnchor = new Map<string, { week: number; dateMs: number }>();

  for (const ex of excelActive) {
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

  // Excel'de zaten olan kategorilerin sıradaki lig maçını mükerrer eklememek için kontrol
  const excelKeys = new Set(excelActive.map((m) => normCat(m.category)));

  const nextSeasonUnplayed: Array<Match & { weekLabel?: string }> = [];
  const seenLeagueUnplayed = new Set<string>();
  for (const fx of seasonData.fixtures) {
    if (fx.score) continue;
    if (seenLeagueUnplayed.has(fx.leagueId)) continue;
    seenLeagueUnplayed.add(fx.leagueId);
    if (excelKeys.has(normCat(fx.category))) continue;
    nextSeasonUnplayed.push({
      id: fx.id,
      date: resolveFixtureDateIso(fx),
      category: fx.category,
      competition: fx.competition,
      weekLabel: fx.weekLabel,
      home: fx.home,
      away: fx.away,
      venue: `${fx.weekLabel} · KASKF`,
    });
  }

  const upcoming: Array<Match & { weekLabel?: string }> = [
    ...customUpcoming,
    ...excelActive,
    ...nextSeasonUnplayed,
  ];

  // 2) Oynanan Sonuçlar: Her ligin en son oynanan haftalarından geriye doğru sırala
  // Aktif haftaya en yakın oynanmış maçlar en üstte yer alır
  const playedSeason = seasonData.fixtures.filter(
    (f): f is KaskfSeasonFixture & { score: { home: number; away: number } } => Boolean(f.score),
  );

  // Her ligin kendi içindeki en son oynanan maçına öncelik vermek için ters sıra (son haftalar önce)
  const maxWeekByLeague = new Map<string, number>();
  for (const f of playedSeason) {
    const prev = maxWeekByLeague.get(f.leagueId) ?? 0;
    if (f.week > prev) maxWeekByLeague.set(f.leagueId, f.week);
  }

  const sortedSeasonPlayed = [...playedSeason].sort((a, b) => {
    const distA = (maxWeekByLeague.get(a.leagueId) ?? a.week) - a.week;
    const distB = (maxWeekByLeague.get(b.leagueId) ?? b.week) - b.week;
    if (distA !== distB) return distA - distB; // her ligin en son oynadığı maç en üstte!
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
    ...excelActive
      .filter((m) => {
        const c = normCat(m.category);
        return !seasonData.leagues.some((l) => l.started && normCat(l.shortLabel) === c);
      })
      .map((m, i) => ({
        id: m.id,
        category: m.category,
        competition: m.competition,
        weekLabel: "Bu Hafta",
        weekOrder: i + 1,
        home: m.home,
        away: m.away,
        dateText: formatDate(m.date),
        venue: m.venue,
        isCurrentWeek: true,
      })),
    ...seasonData.fixtures.map((f) => {
      const direct = exactExcelByFixtureId.get(f.id);
      return {
        id: f.id,
        category: f.category,
        competition: f.competition,
        weekLabel: f.weekLabel,
        weekOrder: f.week,
        home: f.home,
        away: f.away,
        score: f.score,
        dateText: formatDate(resolveFixtureDateIso(f)),
        venue: direct?.venue,
        isCurrentWeek: Boolean(direct) || f.isCurrentWeek,
      };
    }),
  ];

  // Geri sayım için yalnızca gerçek tarih/saati olan maçı (Excel veya özel maç) seç
  const timedUpcoming = [...customUpcoming, ...excelActive].sort(
    (a, b) => +new Date(a.date) - +new Date(b.date),
  );

  return {
    sourceFile,
    upcoming,
    played,
    fullFixtures,
    leagues: seasonData.leagues,
    next: timedUpcoming[0] ?? null,
    last: played[0] ?? null,
  };
}
