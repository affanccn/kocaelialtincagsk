"use client";

import { useState } from "react";
import type { LeagueStandings } from "@/lib/kaskf-standings";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

export function StandingsTabs({ leagues, showHeading = true }: { leagues: LeagueStandings[]; showHeading?: boolean }) {
  const [activeId, setActiveId] = useState(leagues[0]?.id ?? "u17");
  const current = leagues.find((l) => l.id === activeId) ?? leagues[0];

  return (
    <section aria-labelledby="puan-durumu-baslik" className={showHeading ? "section border-t border-chalk/10" : "mt-16"}>
      <div className={showHeading ? "container" : ""}>
        {showHeading ? (
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <SectionHeading
              index="03"
              eyebrow="KASKF Canlı Puan Durumu"
              title={
                <span id="puan-durumu-baslik">
                  PUAN <span className="text-gold-gradient">DURUMU</span>
                </span>
              }
              className="mb-0"
            />
            {current && (
              <a
                href={current.kaskfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start font-condensed text-xs font-bold uppercase tracking-[0.22em] text-gold hover:underline md:self-end"
              >
                Kaynak: KASKF Resmî Tablo ↗
              </a>
            )}
          </div>
        ) : (
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">KASKF Canlı Veri</p>
              <h2 id="puan-durumu-baslik" className="mt-1 text-4xl sm:text-5xl">
                PUAN DURUMU
              </h2>
            </div>
            {current && (
              <a
                href={current.kaskfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-gold hover:underline"
              >
                KASKF Resmî Tablo ↗
              </a>
            )}
          </div>
        )}

        {/* Lig sekmeleri */}
        <div role="tablist" aria-label="Lig seçimi" className="mt-6 flex flex-wrap gap-2 sm:mt-8">
          {leagues.map((l) => {
            const active = l.id === current?.id;
            return (
              <button
                key={l.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(l.id)}
                className={cn(
                  "rounded-full px-3.5 py-2 font-condensed text-xs font-bold uppercase tracking-[0.14em] transition-colors sm:px-5 sm:py-2.5 sm:text-sm sm:tracking-[0.16em]",
                  active
                    ? "bg-gold text-night"
                    : "border border-chalk/15 bg-pitch-950/70 text-chalk/80 hover:border-gold/50 hover:text-chalk",
                )}
              >
                {l.label}
              </button>
            );
          })}
        </div>

        {/* Tablo */}
        {current && (
          <div className="card mt-6 overflow-hidden">
            {current.rows.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-chalk/10 bg-night/70 font-condensed text-[11px] uppercase tracking-[0.16em] text-gold sm:text-xs sm:tracking-[0.2em]">
                      <th className="w-9 px-2 py-3 text-center sm:w-12 sm:px-4 sm:py-3.5">#</th>
                      <th className="px-2 py-3 sm:px-4 sm:py-3.5">Takım</th>
                      <th className="px-2 py-3 text-center sm:px-3 sm:py-3.5" title="Oynanan">O</th>
                      <th className="hidden px-3 py-3.5 text-center sm:table-cell" title="Galibiyet">G</th>
                      <th className="hidden px-3 py-3.5 text-center sm:table-cell" title="Beraberlik">B</th>
                      <th className="hidden px-3 py-3.5 text-center sm:table-cell" title="Mağlubiyet">M</th>
                      <th className="hidden px-3 py-3.5 text-center md:table-cell" title="Atılan Gol">A</th>
                      <th className="hidden px-3 py-3.5 text-center md:table-cell" title="Yenilen Gol">Y</th>
                      <th className="px-2 py-3 text-center sm:px-3 sm:py-3.5" title="Averaj">AV</th>
                      <th className="px-2.5 py-3 text-center sm:px-4 sm:py-3.5" title="Puan">P</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-chalk/10">
                    {current.rows.map((r) => (
                      <tr
                        key={`${current.id}-${r.team}`}
                        className={cn(
                          "transition-colors",
                          r.isAltincag
                            ? "bg-gold/15 text-gold-light"
                            : "hover:bg-chalk/[0.03]",
                        )}
                      >
                        <td className="px-2 py-3 text-center font-display text-base tabular-nums sm:px-4 sm:py-3.5 sm:text-lg">
                          {r.rank}
                        </td>
                        <td className="px-2 py-3 font-medium sm:px-4 sm:py-3.5">
                          <span className={cn("line-clamp-2", r.isAltincag && "font-bold text-gold-light")}>
                            {r.team}
                          </span>
                        </td>
                        <td className="px-2 py-3 text-center tabular-nums text-chalk/80 sm:px-3 sm:py-3.5">{r.played}</td>
                        <td className="hidden px-3 py-3.5 text-center tabular-nums text-chalk/80 sm:table-cell">{r.won}</td>
                        <td className="hidden px-3 py-3.5 text-center tabular-nums text-chalk/80 sm:table-cell">{r.drawn}</td>
                        <td className="hidden px-3 py-3.5 text-center tabular-nums text-chalk/80 sm:table-cell">{r.lost}</td>
                        <td className="hidden px-3 py-3.5 text-center tabular-nums text-chalk/80 md:table-cell">{r.goalsFor}</td>
                        <td className="hidden px-3 py-3.5 text-center tabular-nums text-chalk/80 md:table-cell">{r.goalsAgainst}</td>
                        <td className="px-2 py-3 text-center tabular-nums text-chalk/80 sm:px-3 sm:py-3.5">
                          {r.goalDiff > 0 ? `+${r.goalDiff}` : r.goalDiff}
                        </td>
                        <td className="px-2.5 py-3 text-center font-display text-xl tabular-nums text-gold-light sm:px-4 sm:py-3.5 sm:text-2xl">
                          {r.points}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center">
                <p className="font-display text-3xl uppercase text-gold-light">{current.label}</p>
                <p className="mx-auto mt-2 max-w-lg text-sm text-chalk/70">
                  {current.note ?? "Bu lig için puan durumu henüz yayınlanmadı."}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
