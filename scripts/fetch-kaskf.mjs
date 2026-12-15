import fs from "node:fs/promises";
import path from "node:path";
import * as XLSX from "xlsx";

const KASKF_PROGRAM_URL = "https://www.kaskf.org/HaftalikProgram";
const KASKF_DOWNLOAD_URL = "https://www.kaskf.org/HaftalikProgram/FileManager1PartialDownload";
const KASKF_STANDINGS_URL = "https://www.kaskf.org/PuanDurumuWidget/Detay";
const TEAM_PATTERN = /ALT[Iİıi]N[CÇcç]A[GĞgğ]/i;

const DAY_MS = 86_400_000;
const TR_OFFSET_MS = 3 * 3_600_000;

const KNOWN_LIG_ANCHORS = {
  "7543": { week: 6, saturdayIso: "2026-12-19T12:00:00Z" },
  "7517": { week: 10, saturdayIso: "2026-12-12T12:00:00Z" },
  "7510": { week: 13, saturdayIso: "2026-12-12T12:00:00Z" },
};

const TRACKED_LEAGUES = [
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

const OUT_PATH = path.join(process.cwd(), "public", "data", "kaskf.json");

function decodeHtml(input) {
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

function toTurkishTitleCase(raw) {
  return raw
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((word) => {
      if (!word) return "";
      if (/^U-?\d+$/i.test(word)) return word.toUpperCase();
      if (/^\d+\.?$/.test(word)) return word;
      const lower = word.toLocaleLowerCase("tr-TR");
      if (lower === "ve" || lower === "ile") return lower;
      return lower.charAt(0).toLocaleUpperCase("tr-TR") + lower.slice(1);
    })
    .join(" ");
}

function extractCategory(rawCategory) {
  const m = rawCategory.match(/U-?\s*\d+/i);
  if (m) return m[0].replace(/[-\s]/g, "").toUpperCase();
  if (/SÜPER|AMATÖR|1\.?\s*KÜME|2\.?\s*KÜME/i.test(rawCategory)) return "A Takım";
  return toTurkishTitleCase(rawCategory).slice(0, 24) || "Lig";
}

function parseDateTime(rawDate, rawTime) {
  const dm = rawDate.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
  if (!dm) return null;
  const dd = dm[1].padStart(2, "0");
  const mm = dm[2].padStart(2, "0");
  const yyyy = dm[3];
  const tm = rawTime.match(/(\d{1,2})[.:](\d{2})/);
  const hh = tm ? tm[1].padStart(2, "0") : "12";
  const min = tm ? tm[2] : "00";
  return `${yyyy}-${mm}-${dd}T${hh}:${min}:00+03:00`;
}

function normCat(s) {
  return s.toLocaleUpperCase("tr-TR").replace(/[^A-Z0-9ÇĞİÖŞÜ]/g, "");
}

function normTeam(s) {
  return s
    .toLocaleLowerCase("tr-TR")
    .trim()
    .replace(/\s+(sk|fk)$/i, "")
    .replace(/[^a-z0-9çğıöşü]/g, "")
    .replace(/kulübü|kulubu|spor/g, "");
}

function getWeekendSaturdayIso(ref) {
  const trDate = new Date(ref.getTime() + TR_OFFSET_MS);
  const y = trDate.getUTCFullYear();
  const m = trDate.getUTCMonth();
  const d = trDate.getUTCDate();
  const day = trDate.getUTCDay();
  const offsetDays = day === 0 ? -1 : 6 - day;
  return new Date(Date.UTC(y, m, d + offsetDays, 12, 0, 0)).toISOString();
}

function parseKaskfExcel(buffer) {
  const wb = XLSX.read(buffer, { type: "buffer" });
  const results = [];
  const seen = new Set();

  for (const sheetName of wb.SheetNames) {
    const sheet = wb.Sheets[sheetName];
    if (!sheet) continue;
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });

    for (const row of rows) {
      if (!Array.isArray(row) || row.length < 5) continue;
      const cells = row.slice(0, 6).map((c) => String(c ?? "").trim());
      const [rawDate, rawCategory, rawHome, rawAway, rawTime, rawVenue] = cells;

      if (!rawHome || !rawAway) continue;
      if (!TEAM_PATTERN.test(rawHome) && !TEAM_PATTERN.test(rawAway)) continue;

      const isoDate = parseDateTime(rawDate, rawTime);
      if (!isoDate) continue;
      if (!/\d{1,2}[.:]\d{2}/.test(rawTime)) continue;

      const home = TEAM_PATTERN.test(rawHome) ? "Altınçağ SK" : toTurkishTitleCase(rawHome);
      const away = TEAM_PATTERN.test(rawAway) ? "Altınçağ SK" : toTurkishTitleCase(rawAway);
      const category = extractCategory(rawCategory);
      const competition = toTurkishTitleCase(rawCategory.replace(/GRUB/gi, "Grup")) || category;
      const venue = toTurkishTitleCase(rawVenue) || "Kocaeli";

      const key = `${isoDate}|${home}|${away}`;
      if (seen.has(key)) continue;
      seen.add(key);

      results.push({
        id: `kaskf-${isoDate.slice(0, 10)}-${category.toLowerCase()}-${results.length + 1}`,
        date: isoDate,
        category,
        competition,
        home,
        away,
        venue,
      });
    }
  }

  return results.sort((a, b) => +new Date(a.date) - +new Date(b.date));
}

async function fetchLatestExcelMatches() {
  const pageRes = await fetch(KASKF_PROGRAM_URL, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
  });
  if (!pageRes.ok) throw new Error(`KASKF program HTTP ${pageRes.status}`);

  const html = await pageRes.text();
  const cookies = pageRes.headers.getSetCookie?.().map((c) => c.split(";")[0]).join("; ") ?? "";
  const itemMatches = Array.from(html.matchAll(/'n':'([^']+\.xlsx?)','id':'([^']+)'/gi));
  if (itemMatches.length === 0) return { sourceFile: null, excelMatches: [] };

  let latest = itemMatches[itemMatches.length - 1];
  let bestWeek = -1;
  for (const m of itemMatches) {
    const nm = m[1].match(/(\d+)/);
    const w = nm ? parseInt(nm[1], 10) : 0;
    if (w >= bestWeek) {
      bestWeek = w;
      latest = m;
    }
  }

  const fileName = latest[1];
  const fileId = latest[2];
  const dlArg = `DOWNLOAD|${JSON.stringify({ items: [{ name: fileName, id: fileId, isFolder: false }] })}`;
  const body = new URLSearchParams({ DXMVCFileManagerDownloadArgument: dlArg });

  const dlRes = await fetch(KASKF_DOWNLOAD_URL, {
    method: "POST",
    body: body.toString(),
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)",
      ...(cookies ? { Cookie: cookies } : {}),
    },
  });
  if (!dlRes.ok) throw new Error(`KASKF download HTTP ${dlRes.status}`);

  const buf = Buffer.from(await dlRes.arrayBuffer());
  return { sourceFile: fileName, excelMatches: parseKaskfExcel(buf) };
}

function parseStandingsHtml(html) {
  const tableMatch = html.match(/<table[^>]*class="[^"]*standings[^"]*"[^>]*>([\s\S]*?)<\/table>/i);
  if (!tableMatch) return [];

  const tbodyMatch = tableMatch[1].match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
  const body = tbodyMatch ? tbodyMatch[1] : tableMatch[1];

  const rows = [];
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

function tableHasAnyScore(html) {
  const tableMatch = html.match(/<table[^>]*class="[^"]*fixtures[^"]*"[^>]*>([\s\S]*?)<\/table>/i);
  if (!tableMatch) return false;
  const scores = Array.from(tableMatch[1].matchAll(/<td[^>]*class="[^"]*score[^"]*"[^>]*>([\s\S]*?)<\/td>/gi)).map(
    (m) => decodeHtml(m[1]),
  );
  return scores.some((s) => /^\d+$/.test(s));
}

function parseWeekFixtures(html, cfg, resolvedLigId, resolvedLabel, weekNum, activeWeek, upcomingWeek) {
  const tableMatch = html.match(/<table[^>]*class="[^"]*fixtures[^"]*"[^>]*>([\s\S]*?)<\/table>/i);
  if (!tableMatch) return [];

  const tbodyMatch = tableMatch[1].match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
  const body = tbodyMatch ? tbodyMatch[1] : tableMatch[1];

  const items = [];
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
      ...(statusM ? { statusText: decodeHtml(statusM[1]) } : {}),
    });
  }

  return items;
}

async function resolveDynamicLigId(cfg) {
  if (cfg.ligId) return { ligId: cfg.ligId, label: cfg.label };
  try {
    const res = await fetch(`${KASKF_STANDINGS_URL}?kategoriId=${cfg.kategoriId}`, {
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
      const gRes = await fetch(`${KASKF_STANDINGS_URL}?kategoriId=${cfg.kategoriId}&ligId=${ligId}`, {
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

async function fetchLeagueAll(cfg) {
  const resolved = await resolveDynamicLigId(cfg);
  if (!resolved) {
    return {
      standing: {
        id: cfg.id,
        shortLabel: cfg.shortLabel,
        label: cfg.label,
        kategoriId: cfg.kategoriId,
        ligId: null,
        rows: [],
        status: "not_started",
        note: cfg.upcomingNote,
        kaskfUrl: `${KASKF_STANDINGS_URL}?kategoriId=${cfg.kategoriId}`,
      },
      summary: {
        id: cfg.id,
        shortLabel: cfg.shortLabel,
        label: cfg.label,
        started: false,
        note: cfg.upcomingNote,
      },
      fixtures: [],
    };
  }

  const leagueUrl = `${KASKF_STANDINGS_URL}?kategoriId=${cfg.kategoriId}&ligId=${resolved.ligId}`;
  const res = await fetch(leagueUrl, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
  });
  if (!res.ok) throw new Error(`KASKF widget HTTP ${res.status} (${cfg.shortLabel})`);

  const initialHtml = await res.text();
  const rows = parseStandingsHtml(initialHtml);
  const standing = {
    id: cfg.id,
    shortLabel: cfg.shortLabel,
    label: resolved.label,
    kategoriId: cfg.kategoriId,
    ligId: resolved.ligId,
    rows,
    status: rows.length > 0 ? "ok" : "not_started",
    ...(rows.length === 0 ? { note: "Bu grupta henüz puan durumu oluşmadı." } : {}),
    kaskfUrl: leagueUrl,
  };

  const activeWeekM = initialHtml.match(/hafta=(\d+)"[^>]*class="active"/i);
  const activeWeek = activeWeekM ? Number(activeWeekM[1]) : 1;
  const activeWeekHasScores = tableHasAnyScore(initialHtml);
  const upcomingWeek = activeWeekHasScores ? activeWeek + 1 : activeWeek;
  const weekNums = Array.from(
    new Set(Array.from(initialHtml.matchAll(/hafta=(\d+)/gi)).map((m) => Number(m[1]))),
  ).sort((a, b) => a - b);

  let fixtures = [];
  if (weekNums.length === 0) {
    fixtures = parseWeekFixtures(initialHtml, cfg, resolved.ligId, resolved.label, 1, 1, activeWeekHasScores ? 2 : 1);
  } else {
    const perWeek = await Promise.all(
      weekNums.map(async (w) => {
        if (w === activeWeek) {
          return parseWeekFixtures(initialHtml, cfg, resolved.ligId, resolved.label, w, activeWeek, upcomingWeek);
        }
        try {
          const r = await fetch(`${leagueUrl}&hafta=${w}`, {
            headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
          });
          if (!r.ok) return [];
          return parseWeekFixtures(await r.text(), cfg, resolved.ligId, resolved.label, w, activeWeek, upcomingWeek);
        } catch {
          return [];
        }
      }),
    );
    fixtures = perWeek.flat();
  }

  return {
    standing,
    summary: {
      id: cfg.id,
      shortLabel: cfg.shortLabel,
      label: resolved.label,
      started: true,
    },
    fixtures,
  };
}

async function readExistingSnapshot() {
  try {
    const raw = await fs.readFile(OUT_PATH, "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function main() {
  const existing = await readExistingSnapshot();
  const anchors = {
    ...KNOWN_LIG_ANCHORS,
    ...(existing?.anchors ?? {}),
  };

  let sourceFile = existing?.sourceFile ?? null;
  let excelMatches = existing?.excelMatches ?? [];
  try {
    const excelRes = await fetchLatestExcelMatches();
    sourceFile = excelRes.sourceFile;
    if (excelRes.excelMatches.length > 0 || excelRes.sourceFile) {
      excelMatches = excelRes.excelMatches;
    }
  } catch (err) {
    console.warn("[fetch-kaskf] Excel alınamadı, mevcut veri korunuyor:", err.message);
  }

  let standings = existing?.standings ?? [];
  let leagues = existing?.leagues ?? [];
  let seasonFixtures = existing?.seasonFixtures ?? [];

  try {
    const perLeague = await Promise.all(TRACKED_LEAGUES.map(fetchLeagueAll));
    standings = perLeague.map((p) => p.standing);
    leagues = perLeague.map((p) => p.summary);
    seasonFixtures = perLeague.flatMap((p) => p.fixtures);

    for (const ex of excelMatches) {
      const exCat = normCat(ex.category);
      const exHome = normTeam(ex.home);
      const exAway = normTeam(ex.away);
      const candidates = seasonFixtures.filter(
        (f) => normCat(f.category) === exCat && normTeam(f.home) === exHome && normTeam(f.away) === exAway,
      );
      const matched = candidates.find((f) => !f.score) ?? candidates[0];
      if (matched) {
        anchors[String(matched.ligId)] = {
          week: matched.week,
          saturdayIso: getWeekendSaturdayIso(new Date(ex.date)),
        };
      }
    }
  } catch (err) {
    console.warn("[fetch-kaskf] Puan durumu/fikstür alınamadı, mevcut veri korunuyor:", err.message);
  }

  const snapshot = {
    updatedAt: new Date().toISOString(),
    sourceFile,
    excelMatches,
    standings,
    leagues,
    seasonFixtures,
    anchors,
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, JSON.stringify(snapshot, null, 2), "utf8");
  console.log(
    `[fetch-kaskf] Tamamlandı -> Excel: ${excelMatches.length} maç (${sourceFile ?? "yok"}), Sezon: ${seasonFixtures.length} maç, Lig: ${standings.length}`,
  );
}

main().catch((err) => {
  console.error("[fetch-kaskf] Kritik hata:", err);
  process.exit(1);
});
