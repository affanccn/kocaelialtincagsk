"use client";

import { useMemo, useState } from "react";
import Image from "@/components/ui/SafeImage";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { TiltCard } from "@/components/ui/TiltCard";
import { cn } from "@/lib/utils";

/**
 * Yaş kategorileri, varsa panelden eklenmiş oyuncu kartları ve sorumlu teknik ekip görünümü.
 * Oyuncu listesi boşsa oyuncu bölümü hiç gösterilmez.
 */
export function SquadBrowser() {
  const { categories, technicalStaff, players } = useSiteContent();
  const [filter, setFilter] = useState<string>("all");

  const visibleCategories = useMemo(
    () => (filter === "all" ? categories : categories.filter((c) => c.id === filter)),
    [filter, categories],
  );

  const visiblePlayers = useMemo(
    () => (filter === "all" ? players : players.filter((p) => p.categoryId === filter)),
    [filter, players],
  );

  const categoryLabelMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.label])),
    [categories],
  );

  return (
    <div className="space-y-20">
      <div>
        <div role="tablist" aria-label="Yaş kategorisi filtresi" className="flex flex-wrap gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            onClick={() => setFilter("all")}
            className={cn(
              "rounded-full px-4 py-2 font-condensed text-xs font-bold uppercase tracking-[0.16em] transition-colors sm:px-5 sm:py-2.5 sm:text-sm",
              filter === "all"
                ? "bg-gold text-night"
                : "border border-chalk/15 bg-pitch-950/70 text-chalk/75 hover:border-gold/50 hover:text-chalk",
            )}
          >
            Tümü ({categories.length})
          </button>
          {categories.map((c) => {
            const active = c.id === filter;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(c.id)}
                className={cn(
                  "rounded-full px-4 py-2 font-condensed text-xs font-bold uppercase tracking-[0.16em] transition-colors sm:px-5 sm:py-2.5 sm:text-sm",
                  active
                    ? "bg-gold text-night"
                    : "border border-chalk/15 bg-pitch-950/70 text-chalk/75 hover:border-gold/50 hover:text-chalk",
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleCategories.map((cat) => (
            <TiltCard key={cat.id} className="card relative flex h-full flex-col justify-between overflow-hidden p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-gold/15 px-3 py-0.5 font-condensed text-xs font-bold uppercase tracking-[0.18em] text-gold-light">
                    {cat.groupType}
                  </span>
                  <span className="font-condensed text-xs font-semibold uppercase tracking-widest text-chalk/55">
                    {cat.ages}
                  </span>
                </div>
                <h2 className="mt-4 text-4xl text-chalk">{cat.label}</h2>
                <p className="mt-3 text-sm leading-relaxed text-chalk/70">{cat.summary}</p>
              </div>

              <div className="mt-6 border-t border-chalk/10 pt-4">
                <p className="font-condensed text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  {cat.coachRole}
                </p>
                <p className="mt-1 font-display text-2xl text-chalk">{cat.coach}</p>
              </div>
            </TiltCard>
          ))}
        </div>
      </div>

      {/* İsteğe Bağlı Oyuncu Kartları (yalnızca panelden oyuncu eklenmişse görünür) */}
      {visiblePlayers.length > 0 && (
        <div className="border-t border-chalk/10 pt-16">
          <p className="eyebrow mb-3">Sporcularımız</p>
          <h2 className="text-4xl sm:text-5xl">OYUNCU KADROSU</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {visiblePlayers.map((p) => (
              <TiltCard key={p.id} className="card overflow-hidden">
                {p.photo && (
                  <div className="relative aspect-[4/4] w-full bg-night">
                    <Image src={p.photo} alt={p.name} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover" />
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-gold/15 px-2.5 py-0.5 font-condensed text-xs font-bold uppercase tracking-wider text-gold-light">
                      {p.position || "Oyuncu"}
                    </span>
                    <span className="font-condensed text-xs text-chalk/55">
                      {categoryLabelMap.get(p.categoryId) ?? p.categoryId}
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <h3 className="text-2xl text-chalk">{p.name}</h3>
                    {p.number && <span className="font-display text-3xl text-gold-light">#{p.number}</span>}
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      )}

      {/* Teknik Ekip */}
      <div className="border-t border-chalk/10 pt-16">
        <p className="eyebrow mb-3">Teknik Kadro</p>
        <h2 className="text-4xl sm:text-5xl">TEKNİK EKİP</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {technicalStaff.map((staff, idx) => (
            <div key={`${staff.name}-${staff.role}-${idx}`} className="card flex items-center gap-4 p-6">
              {staff.photo && (
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-gold/40 bg-night">
                  <Image src={staff.photo} alt={staff.name} fill sizes="64px" className="object-cover" />
                </div>
              )}
              <div>
                <span className="eyebrow">{staff.role}</span>
                <p className="mt-2 font-display text-3xl text-chalk">{staff.name}</p>
                {staff.note && <p className="mt-1 text-xs text-chalk/65">{staff.note}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
