import { club } from "@/content/site";
import { getLiveMatches } from "@/lib/matches-store";
import { buildMetadata } from "@/lib/seo";
import { formatDate, formatTime, formatWeekday } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Countdown } from "@/components/ui/Countdown";
import { Reveal } from "@/components/ui/Reveal";
import { PlaceholderBadge } from "@/components/ui/PlaceholderBadge";
import { PinIcon } from "@/components/ui/Icons";
import { StandingsSection } from "@/sections/StandingsSection";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Maçlar & Fikstür",
  description: `${club.name} maç takvimi, sıradaki maç geri sayımı ve oynanan maç sonuçları.`,
  path: "/maclar",
});

export default async function MatchesPage() {
  const { next, upcoming, played, sourceFile } = await getLiveMatches();

  return (
    <div className="pt-[var(--header-h)]">
      <section className="section">
        <div className="container">
          <SectionHeading
            as="h1"
            index="01"
            eyebrow="TFF Resmî Ligler"
            title={
              <>
                MAÇLAR &amp; <span className="text-gold-gradient">FİKSTÜR</span>
              </>
            }
          >
            Haftalık fikstür ve son maç skorları KASKF&apos;den otomatik olarak güncellenir.
            {sourceFile && (
              <span className="mt-2 block font-condensed text-xs uppercase tracking-[0.2em] text-gold">
                Kaynak: KASKF ({sourceFile})
              </span>
            )}
          </SectionHeading>

          {/* Öne çıkan sonraki maç */}
          {next && (
            <Reveal className="card relative mb-14 overflow-hidden p-7 sm:p-10">
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(var(--c-gold)/0.16),transparent_65%)]" />
              <div className="relative flex flex-wrap items-center justify-between gap-2">
                <span className="eyebrow">Sıradaki Karşılaşma · {next.competition}</span>
                <PlaceholderBadge show={next.placeholder} />
              </div>

              <div className="relative mt-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5 text-center sm:gap-4">
                <p className="break-words font-display text-2xl uppercase leading-tight sm:text-4xl md:text-6xl">{next.home}</p>
                <span className="rounded-full border border-gold/40 px-3 py-1 font-condensed text-xs font-bold uppercase text-gold-light sm:px-4 sm:py-1.5 sm:text-base">
                  VS
                </span>
                <p className="break-words font-display text-2xl uppercase leading-tight sm:text-4xl md:text-6xl">{next.away}</p>
              </div>

              <div className="relative mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-chalk/75">
                <span>
                  {formatDate(next.date)} · {formatWeekday(next.date)} · {formatTime(next.date)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <PinIcon className="h-4 w-4 text-gold" />
                  {next.venue}
                </span>
              </div>

              <div className="relative mt-8 flex justify-center">
                <Countdown date={next.date} />
              </div>
            </Reveal>
          )}

          {/* İki sütun: Fikstür & Sonuçlar */}
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="mb-6 text-4xl">YAKLAŞAN MAÇLAR</h2>
              <div className="space-y-4">
                {upcoming.map((m) => (
                  <Reveal key={m.id} className="card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-chalk/60">
                      <span className="font-condensed font-bold uppercase tracking-widest text-gold-light">
                        {m.category} · {m.competition}
                      </span>
                      <div className="flex items-center gap-2">
                        <span>
                          {formatDate(m.date)} · {formatTime(m.date)}
                        </span>
                        <PlaceholderBadge show={m.placeholder} />
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                      <span className="break-words font-display text-lg leading-tight sm:text-2xl">{m.home}</span>
                      <span className="font-condensed text-xs uppercase tracking-widest text-gold/70">vs</span>
                      <span className="break-words text-right font-display text-lg leading-tight sm:text-2xl">{m.away}</span>
                    </div>
                    <p className="mt-2 text-xs text-chalk/55">{m.venue}</p>
                  </Reveal>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-6 text-4xl">SONUÇLAR</h2>
              <div className="space-y-4">
                {played.map((m) => (
                  <Reveal key={m.id} className="card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-chalk/60">
                      <span className="font-condensed font-bold uppercase tracking-widest text-chalk/75">
                        {m.category} · {m.competition}
                      </span>
                      <div className="flex items-center gap-2">
                        <span>{m.weekLabel || formatDate(m.date)}</span>
                        <PlaceholderBadge show={m.placeholder} />
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                      <span className="break-words font-display text-lg leading-tight sm:text-2xl">{m.home}</span>
                      <span className="rounded-lg border border-gold/30 bg-night/80 px-2.5 py-1 font-display text-xl tabular-nums text-gold-light sm:px-3 sm:text-2xl">
                        {m.score ? `${m.score.home} – ${m.score.away}` : "—"}
                      </span>
                      <span className="break-words text-right font-display text-lg leading-tight sm:text-2xl">{m.away}</span>
                    </div>
                    <p className="mt-2 text-xs text-chalk/55">{m.venue}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>

          <StandingsSection showHeading={false} />
        </div>
      </section>
    </div>
  );
}
