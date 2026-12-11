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

type LeagueConfig = {
  id: string;
  shortLabel: string;
  label: string;
  kategoriId: number;
  ligId: number | null;
  upcomingNote?: string;
};

export const TRACKED_LEAGUES: LeagueConfig[] = [
  { id: "u17", shortLabel: "U-17", label: "U-17 · 7. Grup", kategoriId: 7, ligId: 7517 },
  { id: "u14", shortLabel: "U-14", label: "U-14 · 13. Grup", kategoriId: 9, ligId: 7510 },
  { id: "u19", shortLabel: "U-19", label: "U-19 Ligi · 6. Grup", kategoriId: 31, ligId: 7543 },
  {
    id: "ikinci-kume",
    shortLabel: "2. Küme",
    label: "2. Küme (A Takım)",
    kategoriId: 3,
    ligId: null,
    upcomingNote: "2. Küme sezonu henüz başlamadı. Lig KASKF tarafından açıklandığında puan durumu burada otomatik olarak yayınlanacaktır.",
  },
];

const TEAM_PATTERN = /ALTIN[CÇ]A[GĞ]/i;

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

async function fetchLeagueStandings(cfg: LeagueConfig): Promise<LeagueStandings> {
  const baseUrl = "https://www.kaskf.org/PuanDurumuWidget/Detay";
  const url = cfg.ligId ? `${baseUrl}?kategoriId=${cfg.kategoriId}&ligId=${cfg.ligId}` : `${baseUrl}?kategoriId=${cfg.kategoriId}`;

  if (!cfg.ligId) {
    // 2. Küme gibi henüz başlamamış lig: KASKF'de grup açıldıysa Altınçağ'ın grubunu otomatik bul
    try {
      const res = await fetch(url, {
        next: { revalidate: 3600 },
        headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
      });
      if (res.ok) {
        const html = await res.text();
        const selectMatch = html.match(/<select[^>]*id="ligId"[^>]*>([\s\S]*?)<\/select>/i);
        const options = selectMatch
          ? Array.from(selectMatch[1].matchAll(/<option[^>]*value="(\d+)"[^>]*>([^<]+)<\/option>/gi))
          : [];

        for (const opt of options.slice(0, 12)) {
          const ligId = Number(opt[1]);
          const ligName = decodeHtml(opt[2]);
          const gUrl = `${baseUrl}?kategoriId=${cfg.kategoriId}&ligId=${ligId}`;
          const gRes = await fetch(gUrl, {
            next: { revalidate: 1800 },
            headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
          });
          if (!gRes.ok) continue;
          const rows = parseStandingsHtml(await gRes.text());
          if (rows.some((r) => r.isAltincag)) {
            return {
              id: cfg.id,
              shortLabel: cfg.shortLabel,
              label: ligName || cfg.label,
              kategoriId: cfg.kategoriId,
              ligId,
              rows,
              status: "ok",
              kaskfUrl: gUrl,
            };
          }
        }
      }
    } catch {
      // Sessizce "henüz başlamadı" olarak dön
    }

    return {
      id: cfg.id,
      shortLabel: cfg.shortLabel,
      label: cfg.label,
      kategoriId: cfg.kategoriId,
      ligId: null,
      rows: [],
      status: "not_started",
      note: cfg.upcomingNote,
      kaskfUrl: url,
    };
  }

  try {
    const res = await fetch(url, {
      next: { revalidate: 900 }, // 15 dakikada bir otomatik tazelenir
      headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
    });
    if (!res.ok) {
      return {
        id: cfg.id,
        shortLabel: cfg.shortLabel,
        label: cfg.label,
        kategoriId: cfg.kategoriId,
        ligId: cfg.ligId,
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
      label: cfg.label,
      kategoriId: cfg.kategoriId,
      ligId: cfg.ligId,
      rows,
      status: rows.length > 0 ? "ok" : "not_started",
      note: rows.length === 0 ? "Bu grupta henüz puan durumu oluşmadı." : undefined,
      kaskfUrl: url,
    };
  } catch {
    return {
      id: cfg.id,
      shortLabel: cfg.shortLabel,
      label: cfg.label,
      kategoriId: cfg.kategoriId,
      ligId: cfg.ligId,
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

export type KaskfResultMatch = {
  id: string;
  category: string;
  competition: string;
  weekLabel: string;
  home: string;
  away: string;
  score: { home: number; away: number };
};

function parseFixturesHtml(html: string, cfg: LeagueConfig): KaskfResultMatch[] {
  const tableMatch = html.match(/<table[^>]*class="[^"]*fixtures[^"]*"[^>]*>([\s\S]*?)<\/table>/i);
  if (!tableMatch) return [];

  const weekMatch = html.match(/<a[^>]*class="active"[^>]*>([^<]+)<\/a>/i);
  const weekLabel = weekMatch ? decodeHtml(weekMatch[1]) : "";

  const tbodyMatch = tableMatch[1].match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
  const body = tbodyMatch ? tbodyMatch[1] : tableMatch[1];

  const results: KaskfResultMatch[] = [];
  const trMatches = Array.from(body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi));

  for (const tr of trMatches) {
    const rowHtml = tr[1];
    const homeM = rowHtml.match(/<td[^>]*class="[^"]*home[^"]*"[^>]*>([\s\S]*?)<\/td>/i);
    const awayM = rowHtml.match(/<td[^>]*class="[^"]*away[^"]*"[^>]*>([\s\S]*?)<\/td>/i);
    const scores = Array.from(rowHtml.matchAll(/<td[^>]*class="[^"]*score[^"]*"[^>]*>([\s\S]*?)<\/td>/gi)).map((m) =>
      decodeHtml(m[1]),
    );

    if (!homeM || !awayM || scores.length < 2) continue;
    const rawHome = decodeHtml(homeM[1]);
    const rawAway = decodeHtml(awayM[1]);
    if (!TEAM_PATTERN.test(rawHome) && !TEAM_PATTERN.test(rawAway)) continue;

    const hs = parseInt(scores[0], 10);
    const as = parseInt(scores[1], 10);
    if (Number.isNaN(hs) || Number.isNaN(as)) continue;

    results.push({
      id: `kaskf-res-${cfg.id}-${weekLabel.replace(/\D/g, "") || "cur"}`,
      category: cfg.shortLabel,
      competition: cfg.label,
      weekLabel,
      home: TEAM_PATTERN.test(rawHome) ? "Altınçağ SK" : rawHome,
      away: TEAM_PATTERN.test(rawAway) ? "Altınçağ SK" : rawAway,
      score: { home: hs, away: as },
    });
  }

  return results;
}

/** Takip edilen liglerin KASKF'deki son tamamlanan Altınçağ maç skorlarını otomatik çeker. */
export async function getRecentKaskfResults(): Promise<KaskfResultMatch[]> {
  const baseUrl = "https://www.kaskf.org/PuanDurumuWidget/Detay";
  const site = await getSiteContent();
  const leagues: TrackedLeagueEntry[] = site.trackedLeagues?.length ? site.trackedLeagues : TRACKED_LEAGUES;
  const activeLeagues = leagues.filter((l) => l.ligId !== null);

  const lists = await Promise.all(
    activeLeagues.map(async (cfg) => {
      try {
        const url = `${baseUrl}?kategoriId=${cfg.kategoriId}&ligId=${cfg.ligId}`;
        const res = await fetch(url, {
          next: { revalidate: 3600 },
          headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
        });
        if (!res.ok) return [];
        const html = await res.text();
        let found = parseFixturesHtml(html, cfg);

        // Aktif haftada henüz skor yoksa bir önceki haftaya bak
        if (found.length === 0) {
          const curWeekM = html.match(/hafta=(\d+)[^>]*class="active"/i);
          const curWeek = curWeekM ? Number(curWeekM[1]) : 0;
          if (curWeek > 1) {
            const prevRes = await fetch(`${url}&hafta=${curWeek - 1}`, {
              next: { revalidate: 3600 },
              headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
            });
            if (prevRes.ok) {
              found = parseFixturesHtml(await prevRes.text(), cfg);
            }
          }
        }
        return found;
      } catch {
        return [];
      }
    }),
  );

  return lists.flat();
}
