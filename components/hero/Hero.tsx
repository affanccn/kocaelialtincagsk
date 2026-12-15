"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { PreRegisterButton } from "@/components/ui/PreRegisterButton";
import { BallIcon } from "@/components/ui/BallIcon";
import { usePitchEngine } from "./usePitchEngine";
import type { Side } from "@/lib/physics/PitchEngine";

function SplitWord({ text, className, letterClassName }: { text: string; className?: string; letterClassName?: string }) {
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      {Array.from(text).map((ch, i) => (
        <span
          key={`${ch}-${i}`}
          data-letter
          aria-hidden
          className={`inline-block will-change-transform transition-[filter] duration-150 data-[hit]:brightness-125 ${letterClassName ?? ""}`}
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const { hero } = useSiteContent();
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  const [goals, setGoals] = useState(0);
  const [goalBanner, setGoalBanner] = useState<{ id: number; side: Side } | null>(null);
  const timerRef = useRef<number | null>(null);

  const handleGoal = useCallback((side: Side) => {
    setGoals((g) => g + 1);
    const id = Date.now();
    setGoalBanner({ id, side });
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setGoalBanner(null), 1700);
  }, []);

  const { shoot } = usePitchEngine({
    containerRef,
    canvasRef,
    onGoal: handleGoal,
  });

  return (
    <section
      ref={containerRef}
      aria-label="Giriş sahası"
      className="grass-stripes relative flex min-h-[100svh] select-none flex-col justify-center overflow-hidden pt-[var(--header-h)] touch-pan-y"
    >
      {/* Stadyum ışıkları */}
      <div className="floodlights" aria-hidden />

      {/* Çim saha çizgileri (SVG) */}
      <svg
        aria-hidden
        viewBox="0 0 1440 820"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16]"
      >
        <g fill="none" stroke="rgb(var(--c-chalk))" strokeWidth="2">
          <rect x="44" y="44" width="1352" height="732" />
          <line x1="720" y1="44" x2="720" y2="776" />
          <circle cx="720" cy="410" r="118" />
          <circle cx="720" cy="410" r="5" fill="rgb(var(--c-chalk))" />
          {/* Sol ceza sahası */}
          <rect x="44" y="190" width="210" height="440" />
          <rect x="44" y="300" width="76" height="220" />
          <path d="M254 316 A118 118 0 0 1 254 504" />
          {/* Sağ ceza sahası */}
          <rect x="1186" y="190" width="210" height="440" />
          <rect x="1320" y="300" width="76" height="220" />
          <path d="M1186 316 A118 118 0 0 0 1186 504" />
        </g>
      </svg>

      <div className="vignette" aria-hidden />

      {/* Gol sayacı (sağ üst) */}
      <div className="pointer-events-none absolute right-3 top-[calc(var(--header-h)+0.75rem)] z-20 sm:right-4 md:right-8">
        <div
          aria-live="polite"
          className="flex items-center gap-2 rounded-full border border-gold/30 bg-night/75 px-3 py-1.5 backdrop-blur-md sm:gap-3 sm:px-4 sm:py-2"
        >
          <BallIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          <span className="font-condensed text-[11px] font-semibold uppercase tracking-[0.2em] text-chalk/70 sm:text-xs">Gol</span>
          <span className="font-display text-xl leading-none tabular-nums text-gold-light sm:text-2xl">{goals}</span>
        </div>
      </div>

      {/* Ana içerik */}
      <div className="container relative z-10 flex flex-col items-center pb-28 pt-14 text-center sm:py-16">
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="eyebrow mb-4 rounded-full border border-gold/30 bg-night/55 px-3.5 py-1 text-[11px] tracking-[0.18em] backdrop-blur-sm sm:px-4 sm:py-1.5 sm:text-sm sm:tracking-[0.28em]"
        >
          {hero.eyebrow}
        </motion.p>

        <h1 className="flex flex-col items-center text-[clamp(3.4rem,15.5vw,12.5rem)] leading-[0.86]">
          <span className="sr-only">Kocaeli Altınçağ Spor Kulübü — </span>
          <SplitWord text={hero.titleTop} letterClassName="text-gold-gradient drop-shadow-[0_12px_35px_rgba(0,0,0,0.6)]" />
          <SplitWord text={hero.titleBottom} className="text-chalk drop-shadow-[0_12px_35px_rgba(0,0,0,0.6)]" />
        </h1>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mt-6 max-w-xl text-base text-chalk/80 sm:text-lg md:text-xl"
        >
          {hero.lead}
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28 }}
          className="mt-7 flex w-full max-w-md flex-wrap items-center justify-center gap-2.5 sm:mt-8 sm:max-w-none sm:gap-4"
        >
          <PreRegisterButton source="hero" size="lg" magnetic>
            Ön Kayıt Yap
          </PreRegisterButton>
          <Link href="/on-kayit" className="btn-ghost px-5 py-3.5 text-sm sm:px-6 sm:py-4 sm:text-base">
            Kayıt Süreci &amp; QR
          </Link>
          {!reduce && (
            <button
              type="button"
              onClick={shoot}
              className="btn-ghost border-gold/35 px-4 py-3.5 text-sm text-gold-light hover:bg-gold/10 sm:px-5 sm:py-4 sm:text-base"
              aria-label="Topa şut çek"
            >
              <BallIcon className="h-5 w-5" />
              Şut Çek
            </button>
          )}
        </motion.div>

        {!reduce && (
          <p className="mt-6 font-condensed text-xs font-semibold uppercase tracking-[0.26em] text-chalk/50">
            {hero.hint}
          </p>
        )}
      </div>

      {/* Fizik tuvali: top, kaleler, ağ, konfeti */}
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-20" />

      {/* GOL! kutlama ekranı */}
      <AnimatePresence>
        {goalBanner && (
          <motion.div
            key={goalBanner.id}
            role="status"
            aria-live="assertive"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: goalBanner.side === "left" ? -10 : 10 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.2 }}
            transition={{ type: "spring", stiffness: 320, damping: 18 }}
            className="pointer-events-none absolute inset-0 z-30 grid place-items-center"
          >
            <div className="flex flex-col items-center">
              <span className="font-display text-[clamp(5.5rem,22vw,16rem)] uppercase leading-none text-gold-gradient drop-shadow-[0_18px_50px_rgba(0,0,0,0.85)]">
                GOL!
              </span>
              <span className="mt-2 rounded-full border border-gold/50 bg-night/85 px-5 py-1.5 font-condensed text-sm font-bold uppercase tracking-[0.3em] text-chalk">
                Altınçağ {goals} · 0
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Aşağı kaydır ipucu */}
      <div aria-hidden className="pointer-events-none absolute bottom-4 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
        <span className="font-condensed text-[11px] uppercase tracking-[0.3em] text-chalk/45">Kaydır</span>
        <span className="h-7 w-px bg-gradient-to-b from-gold to-transparent" />
      </div>
    </section>
  );
}
