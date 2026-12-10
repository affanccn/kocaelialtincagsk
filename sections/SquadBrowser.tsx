"use client";

import { useMemo, useState } from "react";
import { categories, players, positionNames, technicalStaff, type CategoryId } from "@/content/site";
import { TiltCard } from "@/components/ui/TiltCard";
import { PlaceholderBadge } from "@/components/ui/PlaceholderBadge";
import { cn } from "@/lib/utils";

export function SquadBrowser() {
  const [category, setCategory] = useState<CategoryId>("a-takim");
  const list = useMemo(() => players.filter((p) => p.category === category), [category]);

  return (
    <div className="space-y-20">
      <div>
        <div role="tablist" aria-label="Yaş kategorisi filtresi" className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const active = c.id === category;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(c.id)}
                className={cn(
                  "rounded-full px-5 py-2.5 font-condensed text-sm font-bold uppercase tracking-[0.16em] transition-colors",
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

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => (
            <TiltCard key={p.id} className="card relative overflow-hidden p-6">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-2 -top-4 select-none font-display text-8xl leading-none text-gold/[0.08]"
              >
                {p.number}
              </div>
              <div className="relative flex items-center justify-between gap-2">
                <span className="rounded-full bg-gold/15 px-3 py-0.5 font-condensed text-xs font-bold uppercase tracking-[0.18em] text-gold-light">
                  {positionNames[p.position]} · {p.role}
                </span>
                <PlaceholderBadge show={p.placeholder} />
              </div>
              <p className="relative mt-5 font-display text-3xl text-chalk">{p.name}</p>
              <div className="relative mt-4 flex items-center justify-between border-t border-chalk/10 pt-3 text-xs text-chalk/60">
                <span>Forma #{p.number}</span>
                <span>Ayak: {p.foot ?? "—"}</span>
              </div>
            </TiltCard>
          ))}
        </div>
      </div>

      {/* Teknik Ekip */}
      <div className="border-t border-chalk/10 pt-16">
        <p className="eyebrow mb-3">Teknik Kadro</p>
        <h2 className="text-4xl sm:text-5xl">TEKNİK EKİP</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {technicalStaff.map((staff, i) => (
            <div key={`${staff.role}-${i}`} className="card p-6">
              <div className="flex items-start justify-between gap-2">
                <span className="eyebrow">{staff.role}</span>
                <PlaceholderBadge show={staff.placeholder} />
              </div>
              <p className="mt-3 font-display text-3xl text-chalk">{staff.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
