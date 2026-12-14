"use client";

import { useEffect, useState } from "react";
import { pad } from "@/lib/utils";

function diff(target: number) {
  const raw = target - Date.now();
  const elapsed = -raw;
  const ms = Math.max(0, raw);
  return {
    done: ms === 0,
    finished: elapsed >= 4 * 3_600_000,
    d: Math.floor(ms / 86_400_000),
    h: Math.floor((ms / 3_600_000) % 24),
    m: Math.floor((ms / 60_000) % 60),
    s: Math.floor((ms / 1000) % 60),
  };
}

/** Sonraki maça geri sayım (skorbord stili). */
export function Countdown({ date, compact = false }: { date: string; compact?: boolean }) {
  const target = new Date(date).getTime();
  const [t, setT] = useState<ReturnType<typeof diff> | null>(null);

  useEffect(() => {
    setT(diff(target));
    const id = window.setInterval(() => setT(diff(target)), 1000);
    return () => window.clearInterval(id);
  }, [target]);

  const units = [
    { k: "Gün", v: t?.d },
    { k: "Saat", v: t?.h },
    { k: "Dakika", v: t?.m },
    { k: "Saniye", v: t?.s },
  ];

  if (t?.done) {
    return (
      <p className="font-display text-2xl uppercase text-gold-light sm:text-3xl">
        {t.finished ? "Maç tamamlandı · Sonuç bekleniyor" : "Maç günü!"}
      </p>
    );
  }

  return (
    <div className="flex flex-wrap justify-center gap-2 sm:gap-3" role="timer" aria-live="off" aria-label="Maça kalan süre">
      {units.map((u) => (
        <div
          key={u.k}
          className={`flex flex-col items-center rounded-xl border border-gold/20 bg-night/70 ${compact ? "min-w-[54px] px-2 py-2" : "min-w-[60px] px-2.5 py-2.5 sm:min-w-[84px] sm:px-3 sm:py-3"}`}
        >
          <span className={`font-display tabular-nums text-gold-light ${compact ? "text-2xl" : "text-3xl sm:text-5xl"}`}>
            {u.v === undefined ? "--" : pad(u.v)}
          </span>
          <span className="mt-1 font-condensed text-[10px] uppercase tracking-[0.2em] text-chalk/60 sm:text-xs">{u.k}</span>
        </div>
      ))}
    </div>
  );
}
