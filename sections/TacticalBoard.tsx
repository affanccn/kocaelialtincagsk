"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { categories, formation, players, positionNames, type CategoryId, type Player } from "@/content/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PlaceholderBadge } from "@/components/ui/PlaceholderBadge";
import { ArrowIcon, CloseIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

/**
 * Taktik tahtası: 4-4-2 dizilişinde oyuncular sahaya animasyonla oturur.
 * Hover veya tıklama ile sağdaki (mobilde alttaki) oyuncu kartı güncellenir.
 */
export function TacticalBoard({ showAllLink = true }: { showAllLink?: boolean }) {
  const reduce = useReducedMotion();
  const [category, setCategory] = useState<CategoryId>("a-takim");
  const [selected, setSelected] = useState<Player | null>(null);

  const squad = useMemo(() => players.filter((p) => p.category === category).slice(0, 11), [category]);
  const activePlayer = selected && selected.category === category ? selected : squad[9] ?? squad[0];

  return (
    <section aria-labelledby="taktik-baslik" className="section">
      <div className="container">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            index="03"
            eyebrow={`Taktik Tahtası · ${formation.name}`}
            title={
              <span id="taktik-baslik">
                SAHA <span className="text-gold-gradient">DİZİLİŞİ</span>
              </span>
            }
            className="mb-0"
          >
            Oyuncuların üzerine gel veya tıkla; mevkisini ve bilgilerini gör.
          </SectionHeading>

          {showAllLink && (
            <Link href="/takimlar" className="btn-ghost self-start lg:self-end">
              Tüm Kadro &amp; Teknik Ekip
              <ArrowIcon className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* Kategori filtreleri */}
        <div role="tablist" aria-label="Takım kategorileri" className="mt-8 flex flex-wrap gap-2">
          {categories.map((c) => {
            const active = c.id === category;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCategory(c.id);
                  setSelected(null);
                }}
                className={cn(
                  "rounded-full px-4 py-2 font-condensed text-sm font-bold uppercase tracking-[0.15em] transition-colors",
                  active
                    ? "bg-gold text-night"
                    : "border border-chalk/15 bg-pitch-950/70 text-chalk/75 hover:border-gold/50 hover:text-chalk",
                )}
              >
                {c.label} <span className="opacity-65">· {c.ages}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Saha */}
          <div className="relative overflow-hidden rounded-3xl border border-chalk/15 bg-pitch-900 shadow-2xl lg:col-span-7">
            <div className="grass-stripes relative aspect-[3/4] w-full sm:aspect-[4/5]">
              {/* SVG Saha çizgileri */}
              <svg aria-hidden viewBox="0 0 300 400" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full opacity-30">
                <g fill="none" stroke="rgb(var(--c-chalk))" strokeWidth="1.5">
                  <rect x="12" y="12" width="276" height="376" />
                  <line x1="12" y1="200" x2="288" y2="200" />
                  <circle cx="150" cy="200" r="38" />
                  <circle cx="150" cy="200" r="2.5" fill="rgb(var(--c-chalk))" />
                  <rect x="78" y="12" width="144" height="58" />
                  <rect x="112" y="12" width="76" height="22" />
                  <rect x="78" y="330" width="144" height="58" />
                  <rect x="112" y="366" width="76" height="22" />
                </g>
              </svg>

              {/* Oyuncu düğümleri */}
              {squad.map((p, i) => {
                const pos = formation.positions[i] ?? { x: 50, y: 50 };
                const isSelected = activePlayer?.id === p.id;
                return (
                  <motion.button
                    key={`${category}-${p.id}`}
                    type="button"
                    onClick={() => setSelected(p)}
                    onMouseEnter={() => setSelected(p)}
                    initial={reduce ? false : { left: "50%", top: "50%", opacity: 0, scale: 0.4 }}
                    whileInView={{ left: `${pos.x}%`, top: `${pos.y}%`, opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      type: "spring",
                      stiffness: 190,
                      damping: 20,
                      delay: reduce ? 0 : i * 0.045,
                    }}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    aria-label={`${p.name}, forma ${p.number}, ${positionNames[p.position]}`}
                    aria-pressed={isSelected}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 focus-visible:z-30"
                  >
                    <span
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-full border-2 font-display text-xl transition-transform duration-200 sm:h-12 sm:w-12",
                        isSelected
                          ? "scale-115 border-gold-light bg-gold text-night shadow-[0_0_25px_rgb(var(--c-gold-light)/0.8)]"
                          : "border-chalk/70 bg-night/90 text-chalk group-hover:scale-110 group-hover:border-gold",
                      )}
                    >
                      {p.number}
                    </span>
                    <span className="mt-1 block whitespace-nowrap rounded bg-night/85 px-1.5 py-0.5 font-condensed text-[11px] font-bold uppercase tracking-wider text-chalk">
                      {p.role}
                    </span>
                  </motion.button>
                );
              })}

              {/* Diziliş rozeti */}
              <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-gold/30 bg-night/80 px-3 py-1 font-condensed text-xs font-bold uppercase tracking-[0.25em] text-gold-light">
                {formation.name}
              </div>
            </div>
          </div>

          {/* Seçili Oyuncu Kartı */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              {activePlayer && (
                <motion.div
                  key={activePlayer.id}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.28 }}
                  className="card relative overflow-hidden p-6 sm:p-8"
                >
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -right-4 -top-6 select-none font-display text-[11rem] leading-none text-gold/[0.08]"
                  >
                    {activePlayer.number}
                  </div>

                  <div className="relative flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-gold/15 px-3 py-0.5 font-condensed text-xs font-bold uppercase tracking-[0.2em] text-gold-light">
                          {positionNames[activePlayer.position]} · {activePlayer.role}
                        </span>
                        <PlaceholderBadge show={activePlayer.placeholder} />
                      </div>
                      <h3 className="mt-4 text-5xl text-chalk">{activePlayer.name}</h3>
                    </div>
                    {selected && (
                      <button
                        type="button"
                        onClick={() => setSelected(null)}
                        aria-label="Seçimi sıfırla"
                        className="rounded-full border border-chalk/15 p-2 text-chalk/60 hover:border-gold hover:text-chalk"
                      >
                        <CloseIcon className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <dl className="relative mt-8 grid grid-cols-3 gap-3 border-t border-chalk/10 pt-6">
                    <div>
                      <dt className="font-condensed text-xs uppercase tracking-[0.2em] text-chalk/55">Forma</dt>
                      <dd className="mt-1 font-display text-3xl text-gold-light">#{activePlayer.number}</dd>
                    </div>
                    <div>
                      <dt className="font-condensed text-xs uppercase tracking-[0.2em] text-chalk/55">Mevki</dt>
                      <dd className="mt-1 font-display text-3xl text-chalk">{activePlayer.role}</dd>
                    </div>
                    <div>
                      <dt className="font-condensed text-xs uppercase tracking-[0.2em] text-chalk/55">Ayak</dt>
                      <dd className="mt-1 font-display text-3xl text-chalk">{activePlayer.foot ?? "—"}</dd>
                    </div>
                  </dl>

                  <p className="relative mt-6 text-xs text-chalk/55">
                    Gerçek kadro bilgileri <code className="text-gold/80">content/site.ts</code> dosyasından güncellenebilir.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Kısa liste */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {squad.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelected(p)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors",
                    activePlayer?.id === p.id
                      ? "border-gold bg-gold/15 text-gold-light"
                      : "border-chalk/10 bg-pitch-950/60 text-chalk/75 hover:border-chalk/30",
                  )}
                >
                  <span className="font-display text-base text-gold">#{p.number}</span>
                  <span className="truncate font-medium">{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
