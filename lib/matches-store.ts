import fs from "node:fs/promises";
import path from "node:path";
import type { Match } from "@/content/site";
import { readBlobJson, writeBlobJson } from "./blob-json";
import { getStorageMode } from "./gallery-store";
import { fetchLatestKaskfMatches } from "./kaskf";
import {
  getFullSeasonKaskfFixtures,
  type KaskfSeasonFixture,
  type LeagueFixtureSummary,
} from "./kaskf-standings";
import { getSiteContent } from "./site-store";
import { formatDate } from "./utils";

const DAY_MS = 86_400_000;
const TR_OFFSET_MS = 3 * 3_600_000;
const EXCEL_TTL_MS = 1000 * 60 * 60; // 1 saat (günlük cron clearMatchesCache ile anında tazeler)
const MATCH_GRACE_MS = 2 * 3_600_000; // Saatli maçlarda başlangıçtan 2 saat sonra oynanmış say
// Saatsiz sezon fikstürü (Cumartesi 12:00 UTC) + 33 saat = Pazar 21:00 UTC = Pazartesi 00:00 TR
const WEEKEND_END_OFFSET_MS = 33 * 3_600_000;

const ANCHORS_BLOB_PATH = "kaskf/anchors.json";
const LOCAL_ANCHORS_PATH = path.join(process.cwd(), "content", "kaskf-anchors.json");

type StoredAnchor = {
  week: number;
  saturdayIso: string;
};

type LeagueAnchor = {
  week: number;
  saturdayMs: number;
};

/**
 * Her ligId için doğrulanmış Cumartesi çapaları:
 * KASKF yeni hafta Excel'i veya skoru geciktirse bile hafta tarihleri hiçbir zaman kaymaz.
 */
const KNOWN_LIG_ANCHORS: Record<number, StoredAnchor> = {
  7543: { week: 6, saturdayIso: "2026-12-19T12:00:00Z" }, // U-19 Ligi · 6. Grup
  7517: { week: 10, saturdayIso: "2026-12-12T12:00:00Z" }, // U-17 · 7. Grup (015. Hafta Excel doğrulamalı)
  7510: { week: 13, saturdayIso: "2026-12-12T12:00:00Z" }, // U-14 · 13. Grup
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

/** Verilen tarihin Türkiye takvimine (UTC+3) göre bulunduğu haftanın Cumartesi gününü (12:00 UTC) döndürür. */
function getWeekendSaturdayMs(ref: Date): number {
  const trDate = new Date(ref.getTime() + TR_OFFSET_MS);
  const y = trDate.getUTCFullYear();
  const m = trDate.getUTCMonth();
  const d = trDate.getUTCDate();
  const day = trDate.getUTCDay(); // 0=Paz, 1=Pzt, ..., 6=Cmt
  const offsetDays = day === 0 ? -1 : 6 - day;
  return Date.UTC(y, m, d + offsetDays, 12, 0, 0);
}

/** Türkiye saatine göre yaklaşan hafta sonunun Cumartesi gününü (12:00 UTC) döndürür. */
function getUpcomingWeekendSaturdayMs(ref: Date): number {
  const trDate = new Date(ref.getTime() + TR_OFFSET_MS);
  const day = trDate.getUTCDay();
  const hour = trDate.getUTCHours();
  const satMs = getWeekendSaturdayMs(ref);
  if (day === 6 && hour >= 20) return satMs + 7 * DAY_MS;
  if (day === 0 && hour >= 19) return satMs + 7 * DAY_MS;
  return satMs;
}

async function readSavedAnchors(): Promise<Record<string, StoredAnchor>> {
  const mode = getStorageMode();
  if (mode === "blob") {
    return (await readBlobJson<Record<string, StoredAnchor>>(ANCHORS_BLOB_PATH)) ?? {};
  }
  if (mode === "local") {
    try {
      const raw = await fs.readFile(LOCAL_ANCHORS_PATH, "utf8");
      return JSON.parse(raw) as Record<string, StoredAnchor>;
    } catch {
      return {};
    }
  }
  return {};
}

async function saveAnchors(anchors: Record<string, StoredAnchor>): Promise<void> {
  const mode = getStorageMode();
  if (mode === "blob") {
    await writeBlobJson(ANCHORS_BLOB_PATH, anchors);
    return;
  }
  if (mode === "local") {
    await fs.mkdir(path.dirname(LOCAL_ANCHORS_PATH), { recursive: true });
    await fs.writeFile(LOCAL_ANCHORS_PATH, JSON.stringify(anchors, null, 2), "utf8");
  }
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

let excelCache: CachedExcelPayload | null = null;

export function clearMatchesCache(): void {
  excelCache = null;
}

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
export async function getLiveMatches(
  now = new Date(),
  opts: { forceFresh?: boolean; persistAnchors?: boolean } = {},
): Promise<LiveMatchesData> {
  if (opts.forceFresh) clearMatchesCache();

  const [{ sourceFile, upcomingFromExcel }, seasonData, site, savedAnchors] = await Promise.all([
    fetchCachedExcel(),
    getFullSeasonKaskfFixtures(),
    getSiteContent(),
    readSavedAnchors(),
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

  const baseWeekendMs =
    futureExcel.length > 0 ? getWeekendSaturdayMs(new Date(futureExcel[0].date)) : getUpcomingWeekendSaturdayMs(now);

  // Bilinen + depodan okunan kalıcı ligId çapaları
  const persistedAnchorsByLigId = new Map<number, LeagueAnchor>();
  for (const [k, v] of Object.entries(KNOWN_LIG_ANCHORS)) {
    const satMs = new Date(v.saturdayIso).getTime();
    if (!Number.isNaN(satMs)) persistedAnchorsByLigId.set(Number(k), { week: v.week, saturdayMs: satMs });
  }
  for (const [k, v] of Object.entries(savedAnchors)) {
    const ligId = Number(k);
    const satMs = v?.saturdayIso ? new Date(v.saturdayIso).getTime() : NaN;
    if (Number.isFinite(ligId) && Number.isFinite(v?.week) && !Number.isNaN(satMs)) {
      persistedAnchorsByLigId.set(ligId, { week: v.week, saturdayMs: satMs });
    }
  }

  const exactExcelByFixtureId = new Map<string, Match>();
  const leagueAnchor = new Map<string, LeagueAnchor>();
  const discoveredStoredAnchors: Record<string, StoredAnchor> = {};

  // Çapa önceliği 1: Canlı Excel eşleşmesi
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
      const satMs = getWeekendSaturdayMs(new Date(ex.date));
      if (!leagueAnchor.has(matched.leagueId)) {
        leagueAnchor.set(matched.leagueId, {
          week: matched.week,
          saturdayMs: satMs,
        });
      }
      discoveredStoredAnchors[String(matched.ligId)] = {
        week: matched.week,
        saturdayIso: new Date(satMs).toISOString(),
      };
    }
  }

  if (opts.persistAnchors && Object.keys(discoveredStoredAnchors).length > 0) {
    const nextStored = { ...savedAnchors, ...discoveredStoredAnchors };
    const changed = Object.entries(discoveredStoredAnchors).some(
      ([k, v]) => savedAnchors[k]?.week !== v.week || savedAnchors[k]?.saturdayIso !== v.saturdayIso,
    );
    if (changed) {
      await saveAnchors(nextStored).catch(() => {});
    }
  }

  // Çapa önceliği 2: Bilinen / kaydedilmiş ligId çapası, yoksa aktif hafta fallback'i
  for (const f of seasonData.fixtures) {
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

  const isSeasonFixturePast = (f: KaskfSeasonFixture, iso: string, direct?: Match): boolean => {
    const ms = new Date(iso).getTime();
    if (direct) return ms + MATCH_GRACE_MS <= nowMs;
    return ms + WEEKEND_END_OFFSET_MS <= nowMs;
  };

  // Gelecekteki Excel'de zaten olan kategorilerin sıradaki lig maçını mükerrer eklememek için kontrol
  const futureExcelCats = new Set(futureExcel.map((m) => normCat(m.category)));

  const nextSeasonUnplayed: Array<Match & { weekLabel?: string; hasExactTime?: boolean }> = [];
  const seenLeagueUnplayed = new Set<string>();
  for (const fx of seasonData.fixtures) {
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
