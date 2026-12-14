import * as XLSX from "xlsx";
import type { Match } from "@/content/site";

const KASKF_URL = "https://www.kaskf.org/HaftalikProgram";
const KASKF_DOWNLOAD_URL = "https://www.kaskf.org/HaftalikProgram/FileManager1PartialDownload";

const TEAM_PATTERN = /ALT[Iİıi]N[CÇcç]A[GĞgğ]/i;

/** "KOCAELİ ALTINÇAĞ EĞİTİM SPOR" -> "Kocaeli Altınçağ Eğitim Spor" */
function toTurkishTitleCase(raw: string): string {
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

function extractCategory(rawCategory: string): string {
  const m = rawCategory.match(/U-?\s*\d+/i);
  if (m) return m[0].replace(/[-\s]/g, "").toUpperCase();
  if (/SÜPER|AMATÖR|1\.?\s*KÜME|2\.?\s*KÜME/i.test(rawCategory)) return "A Takım";
  return toTurkishTitleCase(rawCategory).slice(0, 24) || "Lig";
}

function parseDateTime(rawDate: string, rawTime: string): string | null {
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

/**
 * KASKF haftalık program Excel dosyasından (Buffer) Altınçağ maçlarını ayıklar.
 * Beklenen sütunlar: [TARİH, KATEGORİ, EV SAHİBİ, MİSAFİR, MAÇ SAATİ, STAD ADI]
 */
export function parseKaskfExcel(buffer: Buffer): Match[] {
  const wb = XLSX.read(buffer, { type: "buffer" });
  const results: Match[] = [];
  const seen = new Set<string>();

  for (const sheetName of wb.SheetNames) {
    const sheet = wb.Sheets[sheetName];
    if (!sheet) continue;
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "" });

    for (const row of rows) {
      if (!Array.isArray(row) || row.length < 5) continue;
      const cells = row.slice(0, 6).map((c) => String(c ?? "").trim());
      const [rawDate, rawCategory, rawHome, rawAway, rawTime, rawVenue] = cells;

      // Yalnızca gerçek maç satırlarını al (tarih + saat + iki takım olmalı; BAY geçenler hariç)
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

      const id = `kaskf-${isoDate.slice(0, 10)}-${category.toLowerCase()}-${results.length + 1}`;
      results.push({
        id,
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

/**
 * KASKF HaftalıkProgram sayfasındaki en güncel Excel dosyasını otomatik indirir
 * ve içindeki Altınçağ maçlarını döndürür.
 */
export async function fetchLatestKaskfMatches(): Promise<{
  fileName: string;
  matches: Match[];
}> {
  const pageRes = await fetch(KASKF_URL, {
    next: { revalidate: 3600, tags: ["kaskf"] },
    headers: { "User-Agent": "Mozilla/5.0 (compatible; AltincagSK/1.0)" },
  });
  if (!pageRes.ok) {
    throw new Error(`KASKF sayfasına ulaşılamadı (HTTP ${pageRes.status}).`);
  }

  const html = await pageRes.text();
  const cookies = pageRes.headers.getSetCookie?.().map((c) => c.split(";")[0]).join("; ") ?? "";

  // DevExpress FileManager itemsInfo içindeki .xls / .xlsx dosyalarını bul
  const itemMatches = Array.from(html.matchAll(/'n':'([^']+\.xlsx?)','id':'([^']+)'/gi));
  if (itemMatches.length === 0) {
    throw new Error("KASKF ana klasöründe bu haftanın Excel dosyası bulunamadı. Excel'i indirip manuel yükleyebilirsiniz.");
  }

  // En yüksek hafta numaralı Excel'i seç (eşitlikte son öğeyi koru)
  let latest = itemMatches[itemMatches.length - 1];
  let bestWeek = -1;
  for (const m of itemMatches) {
    const numMatch = m[1].match(/(\d+)/);
    const weekNum = numMatch ? parseInt(numMatch[1], 10) : 0;
    if (weekNum >= bestWeek) {
      bestWeek = weekNum;
      latest = m;
    }
  }
  const fileName = latest[1];
  const fileId = latest[2];

  const dlArg = `DOWNLOAD|${JSON.stringify({
    items: [{ name: fileName, id: fileId, isFolder: false }],
  })}`;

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

  if (!dlRes.ok) {
    throw new Error(`KASKF Excel dosyası indirilemedi (HTTP ${dlRes.status}).`);
  }

  const buf = Buffer.from(await dlRes.arrayBuffer());
  const matches = parseKaskfExcel(buf);
  return { fileName, matches };
}
