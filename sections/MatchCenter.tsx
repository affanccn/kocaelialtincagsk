"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
import { PlaceholderBadge } from "@/components/ui/PlaceholderBadge";
import { ArrowIcon, PinIcon } from "@/components/ui/Icons";

export function MatchCenter() {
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

  const { next, last } = useMemo(
    () => computeLiveMatches(snapshot, customMatches ?? [], now),
    [snapshot, customMatches, now],
  );

  return (
    <section aria-labelledby="mac-merkezi" className="section">
      <div className="container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            index="02"
            eyebrow="Maç Merkezi"
            title={
              <span id="mac-merkezi">
                SIRADAKİ VE <span className="text-gold-gradient">SON MAÇ</span>
              </span>
            }
            className="mb-0"
          />
          <Link href="/maclar" className="btn-ghost self-start md:self-end">
            Tüm Fikstür
            <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Sıradaki Maç */}
          <Reveal className="card relative overflow-hidden p-6 sm:p-8 lg:col-span-7">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gold/10 blur-3xl"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="eyebrow">Sıradaki Maç</span>
              <div className="flex items-center gap-2">
                {next && (
                  <span className="rounded-full bg-gold/15 px-3 py-0.5 font-condensed text-xs font-bold uppercase tracking-widest text-gold-light">
                    {next.competition}
                  </span>
                )}
                <PlaceholderBadge show={next?.placeholder} />
              </div>
            </div>

            {next ? (
              <>
                <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5 text-center sm:gap-4">
                  <p className="break-words font-display text-xl uppercase leading-tight sm:text-3xl md:text-4xl">
                    {next.home}
                  </p>
                  <span className="rounded-full border border-gold/40 px-2.5 py-1 font-condensed text-xs font-bold uppercase text-gold-light sm:px-3 sm:text-sm">
                    VS
                  </span>
                  <p className="break-words font-display text-xl uppercase leading-tight sm:text-3xl md:text-4xl">
                    {next.away}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-chalk/70">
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
                        Saat &amp; stat KASKF ile açıklanacak
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-7 flex justify-center">
                  <Countdown date={next.date} />
                </div>
              </>
            ) : (
              <p className="mt-6 text-chalk/70">Planlanmış maç bulunmuyor. Fikstür yakında eklenecek.</p>
            )}
          </Reveal>

          {/* Son Maç */}
          <Reveal delay={0.1} className="card flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="eyebrow">Son Maç</span>
                <div className="flex items-center gap-2">
                  {last && (
                    <span className="rounded-full border border-chalk/15 px-3 py-0.5 font-condensed text-xs font-bold uppercase tracking-widest text-chalk/70">
                      {last.competition}
                    </span>
                  )}
                  <PlaceholderBadge show={last?.placeholder} />
                </div>
              </div>

              {last && last.score ? (
                <div className="mt-8">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5 text-center sm:gap-3">
                    <p className="break-words font-display text-xl uppercase leading-tight sm:text-2xl md:text-3xl">
                      {last.home}
                    </p>
                    <div className="rounded-2xl border border-gold/30 bg-night/80 px-3 py-1.5 font-display text-3xl tabular-nums text-gold-light sm:px-4 sm:py-2 sm:text-5xl">
                      {last.score.home} – {last.score.away}
                    </div>
                    <p className="break-words font-display text-xl uppercase leading-tight sm:text-2xl md:text-3xl">
                      {last.away}
                    </p>
                  </div>
                  <p className="mt-6 text-center text-sm text-chalk/60">
                    {(() => {
                      const d = formatDate(last.date);
                      return d ? `${d} · ${last.venue}` : last.venue;
                    })()}
                  </p>
                </div>
              ) : (
                <p className="mt-6 text-chalk/70">Sonuç bilgisi yakında eklenecek.</p>
              )}
            </div>

            <div className="mt-8 border-t border-chalk/10 pt-5 text-center">
              <Link
                href="/maclar"
                className="inline-flex items-center gap-2 font-condensed text-sm font-bold uppercase tracking-[0.2em] text-gold-light hover:underline"
              >
                Tüm Sonuçlar &amp; Fikstür
                <ArrowIcon className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
