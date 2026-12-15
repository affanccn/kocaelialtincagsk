"use client";

import { useEffect, useMemo, useState } from "react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import {
  computeLiveMatches,
  fetchKaskfSnapshot,
  INITIAL_KASKF_SNAPSHOT,
  type KaskfSnapshot,
} from "@/lib/kaskf-client";
import { formatDate, formatTime, formatWeekday } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Countdown } from "@/components/ui/Countdown";
import { Reveal } from "@/components/ui/Reveal";
import { PinIcon } from "@/components/ui/Icons";
import { FullFixtureTable } from "@/sections/FullFixtureTable";
import { StandingsSection } from "@/sections/StandingsSection";

export function MatchesPageClient() {
  const { customMatches } = useSiteContent();
  const [snapshot, setSnapshot] = useState<KaskfSnapshot>(INITIAL_KASKF_SNAPSHOT);
  const [now, setNow] = useState<Date>(() => new Date(INITIAL_KASKF_SNAPSHOT.updatedAt));

  useEffect(() => {
    setNow(new Date());
    let alive = true;
    fetchKaskfSnapshot().then((fresh) => {
      if (alive && fresh) {
        setSnapshot(fresh);
        setNow(new Date());
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const { next, upcoming, played, fullFixtures, leagues, sourceFile, hasFutureExcel } = useMemo(
    () => computeLiveMatches(snapshot, customMatches ?? [], now),
    [snapshot, customMatches, now],
  );

  const nextTwo = upcoming.slice(0, 2);
  const lastTwo = played.slice(0, 2);

  return (
    <div className="pt-[var(--header-h)]">
      <section className="section">
        <div className="container">
          <SectionHeading
            as="h1"
            index="01"
            eyebrow="TFF & KASKF Resmî Ligler"
            title={
              <>
                MAÇLAR &amp; <span className="text-gold-gradient">FİKSTÜR</span>
              </>
            }
          >
            Haftalık maç programı, son sonuçlar ve puan durumu KASKF&apos;den otomatik olarak güncellenir.
            {sourceFile && (
              <span className="mt-2 block font-condensed text-xs uppercase tracking-[0.2em] text-gold">
                {hasFutureExcel
                  ? `Güncel Hafta Programı: KASKF (${sourceFile})`
                  : "Haftalık saatli program bekleniyor · Sezon fikstürü aktif"}
              </span>
            )}
          </SectionHeading>

          {/* Öne çıkan sıradaki maç + geri sayım */}
          {next && (
            <Reveal className="card relative mb-12 overflow-hidden p-6 sm:p-10">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(var(--c-gold)/0.16),transparent_65%)]"
              />
              <div className="relative flex flex-wrap items-center justify-between gap-2">
                <span className="eyebrow">Sıradaki Karşılaşma · {next.competition}</span>
              </div>

              <div className="relative mt-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5 text-center sm:gap-4">
                <p className="break-words font-display text-2xl uppercase leading-tight sm:text-4xl md:text-6xl">
                  {next.home}
                </p>
                <span className="rounded-full border border-gold/40 px-3 py-1 font-condensed text-xs font-bold uppercase text-gold-light sm:px-4 sm:py-1.5 sm:text-base">
                  VS
                </span>
                <p className="break-words font-display text-2xl uppercase leading-tight sm:text-4xl md:text-6xl">
                  {next.away}
                </p>
              </div>

              <div className="relative mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-chalk/75">
                {next.hasExactTime !== false ? (
                  <>
                    <span>
                      {formatDate(next.date)} · {formatWeekday(next.date)} · {formatTime(next.date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <PinIcon className="h-4 w-4 text-gold" />
                      {next.venue}
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      {next.weekLabel ? `${next.weekLabel} · ` : ""}
                      {formatDate(next.date)} · {formatWeekday(next.date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <PinIcon className="h-4 w-4 text-gold" />
                      Saat &amp; stat KASKF haftalık programıyla açıklanacak
                    </span>
                  </>
                )}
              </div>

              <div className="relative mt-8 flex justify-center">
                <Countdown date={next.date} />
              </div>
            </Reveal>
          )}

          {/* 3 Eşit Sütun: Sol (Yaklaşan 2 Maç) · Orta (Son 2 Sonuç) · Sağ (Kaydırılabilir Tüm Fikstür Tablosu) */}
          <div className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
            {/* Sol: Yaklaşan En Yakın 2 Maç */}
            <div className="flex min-w-0 flex-col">
              <h2 className="mb-4 text-3xl xl:text-4xl">YAKLAŞAN MAÇLAR</h2>
              {nextTwo.length === 0 ? (
                <div className="card flex flex-1 items-center p-6 text-sm text-chalk/60 lg:min-h-[380px]">
                  Yaklaşan maç programı bekleniyor.
                </div>
              ) : (
                <div className="flex flex-1 flex-col gap-4 lg:min-h-[380px]">
                  {nextTwo.map((m) => (
                    <Reveal key={m.id} className="card flex flex-1 flex-col justify-between p-5">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-chalk/60">
                        <span className="font-condensed font-bold uppercase tracking-widest text-gold-light">
                          {m.competition}
                        </span>
                        <span>
                          {m.weekLabel
                            ? `${m.weekLabel} · ${formatDate(m.date)}`
                            : `${formatDate(m.date)} · ${formatTime(m.date)}`}
                        </span>
                      </div>
                      <div className="my-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                        <span className="break-words font-display text-lg leading-tight sm:text-xl">{m.home}</span>
                        <span className="font-condensed text-xs uppercase tracking-widest text-gold/70">vs</span>
                        <span className="break-words text-right font-display text-lg leading-tight sm:text-xl">
                          {m.away}
                        </span>
                      </div>
                      <p className="text-xs text-chalk/55">{m.venue}</p>
                    </Reveal>
                  ))}
                </div>
              )}
            </div>

            {/* Orta: En Son Oynanan 2 Maçın Sonuçları */}
            <div className="flex min-w-0 flex-col">
              <h2 className="mb-4 text-3xl xl:text-4xl">SON SONUÇLAR</h2>
              {lastTwo.length === 0 ? (
                <div className="card flex flex-1 items-center p-6 text-sm text-chalk/60 lg:min-h-[380px]">
                  Henüz tamamlanan maç sonucu bulunmuyor.
                </div>
              ) : (
                <div className="flex flex-1 flex-col gap-4 lg:min-h-[380px]">
                  {lastTwo.map((m) => (
                    <Reveal key={m.id} className="card flex flex-1 flex-col justify-between p-5">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-chalk/60">
                        <span className="font-condensed font-bold uppercase tracking-widest text-chalk/80">
                          {m.competition}
                        </span>
                        <span>
                          {m.weekLabel ? `${m.weekLabel} · ${formatDate(m.date)}` : formatDate(m.date)}
                        </span>
                      </div>
                      <div className="my-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                        <span className="break-words font-display text-lg leading-tight sm:text-xl">{m.home}</span>
                        <span className="rounded-lg border border-gold/35 bg-night/85 px-2.5 py-1 font-display text-xl tabular-nums text-gold-light">
                          {m.score ? `${m.score.home} – ${m.score.away}` : "—"}
                        </span>
                        <span className="break-words text-right font-display text-lg leading-tight sm:text-xl">
                          {m.away}
                        </span>
                      </div>
                      <p className="text-xs text-chalk/55">{m.venue}</p>
                    </Reveal>
                  ))}
                </div>
              )}
            </div>

            {/* Sağ: Aşağı Kaydırılabilir Tüm Sezon Fikstür Tablosu */}
            <div className="flex min-w-0 flex-col">
              <h2 className="mb-4 text-3xl xl:text-4xl">TÜM FİKSTÜR</h2>
              <div className="relative flex-1 lg:min-h-[380px]">
                <div className="h-full lg:absolute lg:inset-0">
                  <FullFixtureTable fixtures={fullFixtures} leagues={leagues} />
                </div>
              </div>
            </div>
          </div>

          <StandingsSection showHeading={false} />
        </div>
      </section>
    </div>
  );
}
