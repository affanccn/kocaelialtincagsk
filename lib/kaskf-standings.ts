import { getSiteContent } from "./site-store";
import type { TrackedLeagueEntry } from "./site-content";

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

export const TRACKED_LEAGUES: TrackedLeagueEntry[] = [
  { id: "u19", shortLabel: "U-19", label: "U-19 Ligi · 6. Grup", kategoriId: 31, ligId: 7543 },
  { id: "u17", shortLabel: "U-17", label: "U-17 · 7. Grup", kategoriId: 7, ligId: 7517 },
  {
    id: "u15",
    shortLabel: "U-15",
    label: "U-15 Ligi",
    kategoriId: 8,
    ligId: null,
    upcomingNote:
      "U-15 Ligi sezonu henüz başlamadı. Lig KASKF tarafından açıklandığında puan durumu ve fikstür burada otomatik olarak yayınlanacaktır.",
  },
  { id: "u14", shortLabel: "U-14", label: "U-14 · 13. Grup", kategoriId: 9, ligId: 7510 },
  {
    id: "u13",
    shortLabel: "U-13",
    label: "U-13 Ligi",
    kategoriId: 10,
    ligId: null,
    upcomingNote:
      "U-13 Ligi sezonu henüz başlamadı. Lig KASKF tarafından açıklandığında puan durumu ve fikstür burada otomatik olarak yayınlanacaktır.",
  },
  {
    id: "ikinci-kume",
    shortLabel: "2. Küme",
    label: "2. Küme (A Takım)",
    kategoriId: 3,
    ligId: null,
    upcomingNote:
      "2. Küme sezonu henüz başlamadı. Lig KASKF tarafından açıklandığında puan durumu ve fikstür burada otomatik olarak yayınlanacaktır.",
  },
];

// Türkçe noktasız 'ı' ve noktalı 'İ' karakterlerinin tamamını kapsayan eşleşme
const TEAM_PATTERN = /ALT[Iİıi]N[CÇcç]A[GĞgğ]/i;

function decodeHtml(input: string): string {
  return input
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseStandingsHtml(html: string): StandingRow[] {
  const tableMatch = html.match(/<table[^>]*class="[^"]*standings[^"]*"[^>]*>([\s\S]*?)<\/table>/i);
  if (!tableMatch) return [];

  const tbodyMatch = tableMatch[1].match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
  const body = tbodyMatch ? tbodyMatch[1] : tableMatch[1];

  const rows: StandingRow[] = [];
  const trMatches = Array.from(body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi));

  for (const tr of trMatches) {
    const rowHtml = tr[1];
    const teamMatch = rowHtml.match(/<th[^>]*>([\s\S]*?)<\/th>/i);
    const tdMatches = Array.from(rowHtml.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)).map((m) => decodeHtml(m[1]));

    if (!teamMatch || tdMatches.length < 8) continue;
    const team = decodeHtml(teamMatch[1]);
    if (!team) continue;

    const nums = tdMatches.slice(0, 8).map((v) => {
      const n = parseInt(v, 10);
      return Number.isNaN(n) ? 0 : n;
    });

    rows.push({
      rank: rows.length + 1,
      team,
      isAltincag: TEAM_PATTERN.test(team),
      played: nums[0],
      won: nums[1],
      drawn: nums[2],
      lost: nums[3],
      goalsFor: nums[4],
      goalsAgainst: nums[5],
      goalDiff: nums[6],
      points: nums[7],
    });
  }

  return rows;
}

/** Henüz ligId'si olmayan bir kategoride KASKF grupları açıldıysa Altınçağ'ın grubunu otomatik keşfeder. */
async function resolveDynamicLigId(cfg: TrackedLeagueEntry): Promise<{ ligId: number; label: string } | null> {
  if (cfg.ligId) return { ligId: cfg.ligId, label: cfg.label };
  const baseUrl = "https://www.kaskf.org/PuanDurumuWidget/Detay";
  try {
    const res = await fetch(`${baseUrl}?kategoriId=${cfg.kategoriId}`, {
      next: { revalidate: 3600, tags: ["kaskf"] },
      headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const selectMatch = html.match(/<select[^>]*id="ligId"[^>]*>([\s\S]*?)<\/select>/i);
    const options = selectMatch
      ? Array.from(selectMatch[1].matchAll(/<option[^>]*value="(\d+)"[^>]*>([^<]+)<\/option>/gi))
      : [];

    for (const opt of options.slice(0, 16)) {
      const ligId = Number(opt[1]);
      const ligName = decodeHtml(opt[2]);
      const gRes = await fetch(`${baseUrl}?kategoriId=${cfg.kategoriId}&ligId=${ligId}`, {
        next: { revalidate: 3600, tags: ["kaskf"] },
        headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
      });
      if (!gRes.ok) continue;
      const rows = parseStandingsHtml(await gRes.text());
      if (rows.some((r) => r.isAltincag)) {
        return { ligId, label: ligName || cfg.label };
      }
    }
  } catch {
    // Henüz başlamadı
  }
  return null;
}

async function fetchLeagueStandings(cfg: TrackedLeagueEntry): Promise<LeagueStandings> {
  const baseUrl = "https://www.kaskf.org/PuanDurumuWidget/Detay";
  const resolved = await resolveDynamicLigId(cfg);

  if (!resolved) {
    return {
      id: cfg.id,
      shortLabel: cfg.shortLabel,
      label: cfg.label,
      kategoriId: cfg.kategoriId,
      ligId: null,
      rows: [],
      status: "not_started",
      note: cfg.upcomingNote,
      kaskfUrl: `${baseUrl}?kategoriId=${cfg.kategoriId}`,
    };
  }

  const url = `${baseUrl}?kategoriId=${cfg.kategoriId}&ligId=${resolved.ligId}`;
  try {
    const res = await fetch(url, {
      next: { revalidate: 900, tags: ["kaskf"] },
      headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
    });
    if (!res.ok) {
      return {
        id: cfg.id,
        shortLabel: cfg.shortLabel,
        label: resolved.label,
        kategoriId: cfg.kategoriId,
        ligId: resolved.ligId,
        rows: [],
        status: "error",
        note: "Puan durumu şu an KASKF'den alınamadı.",
        kaskfUrl: url,
      };
    }

    const rows = parseStandingsHtml(await res.text());
    return {
      id: cfg.id,
      shortLabel: cfg.shortLabel,
      label: resolved.label,
      kategoriId: cfg.kategoriId,
      ligId: resolved.ligId,
      rows,
      status: rows.length > 0 ? "ok" : "not_started",
      note: rows.length === 0 ? "Bu grupta henüz puan durumu oluşmadı." : undefined,
      kaskfUrl: url,
    };
  } catch {
    return {
      id: cfg.id,
      shortLabel: cfg.shortLabel,
      label: resolved.label,
      kategoriId: cfg.kategoriId,
      ligId: resolved.ligId,
      rows: [],
      status: "error",
      note: "KASKF bağlantısı kurulamadı.",
      kaskfUrl: url,
    };
  }
}

export async function getAllStandings(): Promise<LeagueStandings[]> {
  const site = await getSiteContent();
  const leagues: TrackedLeagueEntry[] = site.trackedLeagues?.length ? site.trackedLeagues : TRACKED_LEAGUES;
  return Promise.all(leagues.map(fetchLeagueStandings));
}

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

function tableHasAnyScore(html: string): boolean {
  const tableMatch = html.match(/<table[^>]*class="[^"]*fixtures[^"]*"[^>]*>([\s\S]*?)<\/table>/i);
  if (!tableMatch) return false;
  const scores = Array.from(tableMatch[1].matchAll(/<td[^>]*class="[^"]*score[^"]*"[^>]*>([\s\S]*?)<\/td>/gi)).map(
    (m) => decodeHtml(m[1]),
  );
  return scores.some((s) => /^\d+$/.test(s));
}

function parseWeekFixtures(
  html: string,
  cfg: TrackedLeagueEntry,
  resolvedLigId: number,
  resolvedLabel: string,
  weekNum: number,
  activeWeek: number,
  upcomingWeek: number,
): KaskfSeasonFixture[] {
  const tableMatch = html.match(/<table[^>]*class="[^"]*fixtures[^"]*"[^>]*>([\s\S]*?)<\/table>/i);
  if (!tableMatch) return [];

  const tbodyMatch = tableMatch[1].match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
  const body = tbodyMatch ? tbodyMatch[1] : tableMatch[1];

  const items: KaskfSeasonFixture[] = [];
  const trMatches = Array.from(body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi));

  for (const tr of trMatches) {
    const rowHtml = tr[1];
    const homeM = rowHtml.match(/<td[^>]*class="[^"]*home[^"]*"[^>]*>([\s\S]*?)<\/td>/i);
    const awayM = rowHtml.match(/<td[^>]*class="[^"]*away[^"]*"[^>]*>([\s\S]*?)<\/td>/i);
    const statusM = rowHtml.match(/<td[^>]*class="[^"]*status[^"]*"[^>]*>([\s\S]*?)<\/td>/i);
    const scores = Array.from(rowHtml.matchAll(/<td[^>]*class="[^"]*score[^"]*"[^>]*>([\s\S]*?)<\/td>/gi)).map((m) =>
      decodeHtml(m[1]),
    );

    if (!homeM || !awayM) continue;
    const rawHome = decodeHtml(homeM[1]);
    const rawAway = decodeHtml(awayM[1]);
    if (!TEAM_PATTERN.test(rawHome) && !TEAM_PATTERN.test(rawAway)) continue;
    if (rawHome.toUpperCase() === "BAY" || rawAway.toUpperCase() === "BAY") continue;

    const hs = scores.length >= 2 ? parseInt(scores[0], 10) : NaN;
    const as = scores.length >= 2 ? parseInt(scores[1], 10) : NaN;
    const hasScore = !Number.isNaN(hs) && !Number.isNaN(as);

    items.push({
      id: `kaskf-${cfg.id}-h${weekNum}`,
      leagueId: cfg.id,
      ligId: resolvedLigId,
      category: cfg.shortLabel,
      competition: resolvedLabel,
      week: weekNum,
      weekLabel: `${weekNum}. Hafta`,
      upcomingWeek,
      isCurrentWeek: weekNum === activeWeek,
      home: TEAM_PATTERN.test(rawHome) ? "Altınçağ SK" : rawHome,
      away: TEAM_PATTERN.test(rawAway) ? "Altınçağ SK" : rawAway,
      ...(hasScore ? { score: { home: hs, away: as } } : {}),
      statusText: statusM ? decodeHtml(statusM[1]) : undefined,
    });
  }

  return items;
}

/**
 * Takip edilen tüm liglerin KASKF üzerindeki tüm hafta fikstürlerini (oynanan + kalan haftalar)
 * ve henüz başlamamış liglerin (U-15, U-13, 2. Küme) durum bilgisini getirir.
 */
export async function getFullSeasonKaskfFixtures(): Promise<{
  fixtures: KaskfSeasonFixture[];
  leagues: LeagueFixtureSummary[];
}> {
  const baseUrl = "https://www.kaskf.org/PuanDurumuWidget/Detay";
  const site = await getSiteContent();
  const tracked: TrackedLeagueEntry[] = site.trackedLeagues?.length ? site.trackedLeagues : TRACKED_LEAGUES;

  const perLeague = await Promise.all(
    tracked.map(async (cfg) => {
      const resolved = await resolveDynamicLigId(cfg);
      if (!resolved) {
        return {
          summary: {
            id: cfg.id,
            shortLabel: cfg.shortLabel,
            label: cfg.label,
            started: false,
            note: cfg.upcomingNote,
          } satisfies LeagueFixtureSummary,
          fixtures: [] as KaskfSeasonFixture[],
        };
      }

      try {
        const leagueUrl = `${baseUrl}?kategoriId=${cfg.kategoriId}&ligId=${resolved.ligId}`;
        const initialRes = await fetch(leagueUrl, {
          next: { revalidate: 900, tags: ["kaskf"] },
          headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
        });
        if (!initialRes.ok) {
          return {
            summary: { id: cfg.id, shortLabel: cfg.shortLabel, label: resolved.label, started: false },
            fixtures: [] as KaskfSeasonFixture[],
          };
        }

        const initialHtml = await initialRes.text();
        const activeWeekM = initialHtml.match(/hafta=(\d+)"[^>]*class="active"/i);
        const activeWeek = activeWeekM ? Number(activeWeekM[1]) : 1;
        const activeWeekHasScores = tableHasAnyScore(initialHtml);
        const upcomingWeek = activeWeekHasScores ? activeWeek + 1 : activeWeek;
        const weekNums = Array.from(
          new Set(Array.from(initialHtml.matchAll(/hafta=(\d+)/gi)).map((m) => Number(m[1]))),
        ).sort((a, b) => a - b);

        if (weekNums.length === 0) {
          return {
            summary: { id: cfg.id, shortLabel: cfg.shortLabel, label: resolved.label, started: true },
            fixtures: parseWeekFixtures(initialHtml, cfg, resolved.ligId, resolved.label, 1, 1, activeWeekHasScores ? 2 : 1),
          };
        }

        const weekResults = await Promise.all(
          weekNums.map(async (w) => {
            if (w === activeWeek) {
              return parseWeekFixtures(initialHtml, cfg, resolved.ligId, resolved.label, w, activeWeek, upcomingWeek);
            }
            try {
              const r = await fetch(`${leagueUrl}&hafta=${w}`, {
                next: { revalidate: Math.abs(w - activeWeek) <= 2 ? 900 : 3600, tags: ["kaskf"] },
                headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
              });
              if (!r.ok) return [];
              return parseWeekFixtures(await r.text(), cfg, resolved.ligId, resolved.label, w, activeWeek, upcomingWeek);
            } catch {
              return [];
            }
          }),
        );

        return {
          summary: {
            id: cfg.id,
            shortLabel: cfg.shortLabel,
            label: resolved.label,
            started: true,
          } satisfies LeagueFixtureSummary,
          fixtures: weekResults.flat(),
        };
      } catch {
        return {
          summary: { id: cfg.id, shortLabel: cfg.shortLabel, label: resolved.label, started: false },
          fixtures: [] as KaskfSeasonFixture[],
        };
      }
    }),
  );

  return {
    leagues: perLeague.map((p) => p.summary),
    fixtures: perLeague.flatMap((p) => p.fixtures),
  };
}
