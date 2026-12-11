"use client";

import { useMemo, useState } from "react";
import type { LeagueFixtureSummary } from "@/lib/kaskf-standings";
import type { FullFixtureRow } from "@/lib/matches-store";
import { cn } from "@/lib/utils";

export function FullFixtureTable({
  fixtures,
  leagues,
}: {
  fixtures: FullFixtureRow[];
  leagues: LeagueFixtureSummary[];
}) {
  const [filter, setFilter] = useState<string>("all");

  // Filtre sekmeleri: Takip edilen tüm ligler (U-19, U-17, U-15, U-14, U-13, 2. Küme) + varsa U12 vb. ekstra kategoriler
  const filterTabs = useMemo(() => {
    const toNorm = (s: string) => s.toLocaleUpperCase("tr-TR").replace(/[^A-Z0-9ÇĞİÖŞÜ]/g, "");
    const base = leagues.map((l) => ({
      key: l.shortLabel,
      norm: toNorm(l.shortLabel),
      started: l.started,
      note: l.note,
    }));
    const knownNorms = new Set(base.map((b) => b.norm));
    for (const f of fixtures) {
      const n = toNorm(f.category);
      if (!knownNorms.has(n)) {
        knownNorms.add(n);
        base.push({ key: f.category, norm: n, started: true, note: undefined });
      }
    }
    return base;
  }, [leagues, fixtures]);

  const activeLeagueInfo = useMemo(
    () => filterTabs.find((t) => t.norm === filter),
    [filterTabs, filter],
  );

  const visibleRows = useMemo(() => {
    if (filter === "all") return fixtures;
    return fixtures.filter(
      (f) => f.category.toLocaleUpperCase("tr-TR").replace(/[^A-Z0-9ÇĞİÖŞÜ]/g, "") === filter,
    );
  }, [fixtures, filter]);

  return (
    <div className="card flex h-full flex-col overflow-hidden">
      {/* Kategori sekmeleri */}
      <div className="flex flex-wrap gap-1.5 border-b border-chalk/10 bg-night/70 p-3">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={cn(
            "rounded-full px-3 py-1 font-condensed text-xs font-bold uppercase tracking-wider transition-colors",
            filter === "all"
              ? "bg-gold text-night"
              : "border border-chalk/15 text-chalk/75 hover:border-gold/50 hover:text-chalk",
          )}
        >
          Tümü ({fixtures.length})
        </button>
        {filterTabs.map((t) => (
          <button
            key={t.norm}
            type="button"
            onClick={() => setFilter(t.norm)}
            className={cn(
              "rounded-full px-3 py-1 font-condensed text-xs font-bold uppercase tracking-wider transition-colors",
              filter === t.norm
                ? "bg-gold text-night"
                : "border border-chalk/15 text-chalk/75 hover:border-gold/50 hover:text-chalk",
            )}
          >
            {t.key}
          </button>
        ))}
      </div>

      {/* Aşağı kaydırılabilir tablo */}
      <div className="max-h-[420px] min-h-0 flex-1 overflow-y-auto lg:max-h-none">
        {visibleRows.length === 0 ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center p-6 text-center">
            <p className="font-display text-2xl uppercase text-gold-light">
              {activeLeagueInfo?.key ?? "Fikstür"}
            </p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-chalk/70">
              {activeLeagueInfo?.note ??
                "Bu kategori için henüz KASKF fikstürü yayınlanmadı. Lig başladığında tüm haftalar otomatik görünecektir."}
            </p>
          </div>
        ) : (
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 border-b border-chalk/10 bg-night/95 font-condensed text-[11px] uppercase tracking-[0.16em] text-gold backdrop-blur-sm">
              <tr>
                <th className="px-2.5 py-2.5">Hafta / Tarih</th>
                <th className="px-2 py-2.5 text-right">Ev Sahibi</th>
                <th className="px-1.5 py-2.5 text-center">Skor</th>
                <th className="px-2 py-2.5">Deplasman</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-chalk/10">
              {visibleRows.map((row) => {
                const homeIsUs = /ALT[Iİıi]N[CÇcç]A[GĞgğ]/i.test(row.home);
                const awayIsUs = /ALT[Iİıi]N[CÇcç]A[GĞgğ]/i.test(row.away);
                return (
                  <tr
                    key={row.id}
                    className={cn(
                      "transition-colors hover:bg-chalk/[0.03]",
                      row.isCurrentWeek && "bg-gold/[0.07]",
                    )}
                  >
                    <td className="whitespace-nowrap px-2.5 py-2.5 align-middle">
                      <span className="block font-condensed text-[11px] font-bold uppercase tracking-wider text-gold-light">
                        {row.category}
                      </span>
                      <span className="block text-[11px] font-medium text-chalk/75">{row.weekLabel}</span>
                      {row.dateText && (
                        <span className="mt-0.5 block text-[10px] text-chalk/50">{row.dateText}</span>
                      )}
                    </td>
                    <td
                      className={cn(
                        "px-2 py-2.5 text-right align-middle",
                        homeIsUs ? "font-bold text-gold-light" : "text-chalk/85",
                      )}
                    >
                      {row.home}
                    </td>
                    <td className="whitespace-nowrap px-1.5 py-2.5 text-center align-middle">
                      {row.score ? (
                        <span className="inline-block rounded-md border border-gold/35 bg-night px-2 py-0.5 font-display text-sm tabular-nums text-gold-light">
                          {row.score.home} – {row.score.away}
                        </span>
                      ) : (
                        <span className="inline-block rounded-md border border-chalk/15 px-2 py-0.5 font-condensed text-[10px] uppercase tracking-widest text-chalk/50">
                          v
                        </span>
                      )}
                    </td>
                    <td
                      className={cn(
                        "px-2 py-2.5 align-middle",
                        awayIsUs ? "font-bold text-gold-light" : "text-chalk/85",
                      )}
                    >
                      {row.away}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
