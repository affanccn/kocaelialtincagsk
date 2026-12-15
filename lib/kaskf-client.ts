import type { Match } from "@/content/site";
import initialKaskfRaw from "@/public/data/kaskf.json";
import { formatDate } from "./utils";

export type StandingRow = {
  rank: number;
  team: string;
  isAltincag: boolean;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
};

export type LeagueStandings = {
  id: string;
  shortLabel: string;
  label: string;
  kategoriId: number;
  ligId: number | null;
  rows: StandingRow[];
  status: "ok" | "not_started" | "error";
  note?: string;
  kaskfUrl: string;
};

export type KaskfSeasonFixture = {
  id: string;
  leagueId: string;
  ligId: number;
  category: string;
  competition: string;
  week: number;
  weekLabel: string;
  upcomingWeek: number;
  isCurrentWeek: boolean;
  home: string;
  away: string;
  score?: { home: number; away: number };
  statusText?: string;
};

export type LeagueFixtureSummary = {
  id: string;
  shortLabel: string;
  label: string;
  started: boolean;
  note?: string;
};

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

export type KaskfSnapshot = {
  updatedAt: string;
  sourceFile: string | null;
  excelMatches: Match[];
  standings: LeagueStandings[];
  leagues: LeagueFixtureSummary[];
  seasonFixtures: KaskfSeasonFixture[];
  anchors?: Record<string, { week: number; saturdayIso: string }>;
};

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

export const INITIAL_KASKF_SNAPSHOT = initialKaskfRaw as unknown as KaskfSnapshot;

const DAY_MS = 86_400_000;
const TR_OFFSET_MS = 3 * 3_600_000;
const MATCH_GRACE_MS = 2 * 3_600_000;
const WEEKEND_END_OFFSET_MS = 33 * 3_600_000;

const KNOWN_LIG_ANCHORS: Record<number, { week: number; saturdayIso: string }> = {
  7543: { week: 6, saturdayIso: "2026-12-19T12:00:00Z" },
  7517: { week: 10, saturdayIso: "2026-12-12T12:00:00Z" },
  7510: { week: 13, saturdayIso: "2026-12-12T12:00:00Z" },
};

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

function getWeekendSaturdayMs(ref: Date): number {
  const trDate = new Date(ref.getTime() + TR_OFFSET_MS);
  const y = trDate.getUTCFullYear();
  const m = trDate.getUTCMonth();
  const d = trDate.getUTCDate();
  const day = trDate.getUTCDay();
  const offsetDays = day === 0 ? -1 : 6 - day;
  return Date.UTC(y, m, d + offsetDays, 12, 0, 0);
}

function getUpcomingWeekendSaturdayMs(ref: Date): number {
  const trDate = new Date(ref.getTime() + TR_OFFSET_MS);
  const day = trDate.getUTCDay();
  const hour = trDate.getUTCHours();
  const satMs = getWeekendSaturdayMs(ref);
  if (day === 6 && hour >= 20) return satMs + 7 * DAY_MS;
  if (day === 0 && hour >= 19) return satMs + 7 * DAY_MS;
  return satMs;
}

export async function fetchKaskfSnapshot(): Promise<KaskfSnapshot | null> {
  try {
    const res = await fetch(`/data/kaskf.json?t=${Math.floor(Date.now() / 300_000)}`);
    if (!res.ok) return null;
    return (await res.json()) as KaskfSnapshot;
  } catch {
    return null;
  }
}

export function computeLiveMatches(
  snapshot: KaskfSnapshot,
  customMatches: Match[] = [],
  now = new Date(),
): LiveMatchesData {
  const nowMs = now.getTime();
  const customUpcoming = customMatches
    .filter((m) => !m.score && new Date(m.date).getTime() + MATCH_GRACE_MS > nowMs)
    .map((m) => ({ ...m, hasExactTime: true }));
  const customPlayed = customMatches.filter(
    (m) => Boolean(m.score) || new Date(m.date).getTime() + MATCH_GRACE_MS <= nowMs,
  );

  const sortedExcel = [...(snapshot.excelMatches ?? [])].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const futureExcel = sortedExcel.filter((m) => new Date(m.date).getTime() + MATCH_GRACE_MS > nowMs);

  const baseWeekendMs =
    futureExcel.length > 0 ? getWeekendSaturdayMs(new Date(futureExcel[0].date)) : getUpcomingWeekendSaturdayMs(now);

  const persistedAnchorsByLigId = new Map<number, { week: number; saturdayMs: number }>();
  for (const [k, v] of Object.entries(KNOWN_LIG_ANCHORS)) {
    const satMs = new Date(v.saturdayIso).getTime();
    if (!Number.isNaN(satMs)) persistedAnchorsByLigId.set(Number(k), { week: v.week, saturdayMs: satMs });
  }
  for (const [k, v] of Object.entries(snapshot.anchors ?? {})) {
    const ligId = Number(k);
    const satMs = v?.saturdayIso ? new Date(v.saturdayIso).getTime() : NaN;
    if (Number.isFinite(ligId) && Number.isFinite(v?.week) && !Number.isNaN(satMs)) {
      persistedAnchorsByLigId.set(ligId, { week: v.week, saturdayMs: satMs });
    }
  }

  const seasonFixtures = snapshot.seasonFixtures ?? [];
  const leagues = snapshot.leagues ?? [];

  const exactExcelByFixtureId = new Map<string, Match>();
  const leagueAnchor = new Map<string, { week: number; saturdayMs: number }>();

  for (const ex of sortedExcel) {
    const exCat = normCat(ex.category);
    const exHome = normTeam(ex.home);
    const exAway = normTeam(ex.away);
    const candidates = seasonFixtures.filter(
      (f) => normCat(f.category) === exCat && normTeam(f.home) === exHome && normTeam(f.away) === exAway,
    );
    const matched = candidates.find((f) => !f.score) ?? candidates[0];
    if (matched) {
      exactExcelByFixtureId.set(matched.id, ex);
      if (!leagueAnchor.has(matched.leagueId)) {
        leagueAnchor.set(matched.leagueId, {
          week: matched.week,
          saturdayMs: getWeekendSaturdayMs(new Date(ex.date)),
        });
      }
    }
  }

  for (const f of seasonFixtures) {
    if (!leagueAnchor.has(f.leagueId)) {
      const saved = persistedAnchorsByLigId.get(f.ligId);
      leagueAnchor.set(
        f.leagueId,
        saved ?? {
          week: f.upcomingWeek,
          saturdayMs: baseWeekendMs,
        },
      );
    }
  }

  const resolveFixtureDateIso = (f: KaskfSeasonFixture): string => {
    const direct = exactExcelByFixtureId.get(f.id);
    if (direct) return direct.date;
    const anchor = leagueAnchor.get(f.leagueId) ?? { week: f.upcomingWeek, saturdayMs: baseWeekendMs };
    return new Date(anchor.saturdayMs + (f.week - anchor.week) * 7 * DAY_MS).toISOString();
  };

  const isSeasonFixturePast = (_f: KaskfSeasonFixture, iso: string, direct?: Match): boolean => {
    const ms = new Date(iso).getTime();
    if (direct) return ms + MATCH_GRACE_MS <= nowMs;
    return ms + WEEKEND_END_OFFSET_MS <= nowMs;
  };

  const futureExcelCats = new Set(futureExcel.map((m) => normCat(m.category)));
  const nextSeasonUnplayed: Array<Match & { weekLabel?: string; hasExactTime?: boolean }> = [];
  const seenLeagueUnplayed = new Set<string>();

  for (const fx of seasonFixtures) {
    if (fx.score) continue;
    if (seenLeagueUnplayed.has(fx.leagueId)) continue;
    const direct = exactExcelByFixtureId.get(fx.id);
    const iso = resolveFixtureDateIso(fx);
    if (isSeasonFixturePast(fx, iso, direct)) continue;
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

  const playedSeason = seasonFixtures.filter(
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

  const fullFixtures: FullFixtureRow[] = [
    ...customMatches.map((m, i) => ({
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
        return !leagues.some((l) => l.started && normCat(l.shortLabel) === c);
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
    ...seasonFixtures.map((f) => {
      const direct = exactExcelByFixtureId.get(f.id);
      const iso = resolveFixtureDateIso(f);
      const fxMs = new Date(iso).getTime();
      const isPast = isSeasonFixturePast(f, iso, direct);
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
        isCurrentWeek: !f.score && !isPast && fxMs <= baseWeekendMs + 2 * DAY_MS,
      };
    }),
  ];

  return {
    sourceFile: snapshot.sourceFile,
    hasFutureExcel: futureExcel.length > 0,
    upcoming,
    played,
    fullFixtures,
    leagues,
    next: upcoming[0] ?? null,
    last: played[0] ?? null,
  };
}
