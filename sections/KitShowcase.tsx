"use client";

import { useState } from "react";
import Image from "@/components/ui/SafeImage";
import { AnimatePresence, motion } from "framer-motion";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import type { KitEntry } from "@/lib/site-content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TiltCard } from "@/components/ui/TiltCard";
import { Reveal } from "@/components/ui/Reveal";
import { CloseIcon } from "@/components/ui/Icons";

/** Maç ve Antrenman formalarını 3D Tilt kartlarla sergileyen vitrin bölümü. */
export function KitShowcase({ index = "02" }: { index?: string }) {
  const { kits } = useSiteContent();
  const [zoomed, setZoomed] = useState<KitEntry | null>(null);

  if (kits.length === 0) return null;

  return (
    <section aria-labelledby="formalar-baslik" className="section border-t border-chalk/10">
      <div className="container">
        <SectionHeading
          index={index}
          eyebrow="Kulüp Renklerimiz · Daima Daha İleriye"
          title={
            <span id="formalar-baslik">
              SEZON <span className="text-gold-gradient">FORMALARIMIZ</span>
            </span>
          }
        >
          Sahada ve antrenmanda gururla taşıdığımız Altınçağ formaları. Detaylı görmek için formanın üzerine dokunun.
        </SectionHeading>

        <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
          {kits.map((kit, i) => (
            <Reveal key={kit.id} delay={i * 0.08}>
              <TiltCard className="card group overflow-hidden border-gold/20">
                <button
                  type="button"
                  onClick={() => setZoomed(kit)}
                  aria-label={`${kit.title} görselini büyüt`}
                  className="block w-full text-left focus-visible:outline-none"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-night">
                    <Image
                      src={kit.image}
                      alt={`Kocaeli Altınçağ SK — ${kit.title}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-gold/40 bg-night/85 px-3.5 py-1 font-condensed text-xs font-bold uppercase tracking-[0.22em] text-gold-light backdrop-blur-sm">
                      {kit.badge}
                    </span>
                  </div>
                  <div className="p-6 sm:p-7">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-3xl text-chalk transition-colors group-hover:text-gold-light sm:text-4xl">
                        {kit.title}
                      </h3>
                      <span className="font-condensed text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                        {kit.subtitle}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-chalk/75">{kit.description}</p>
                  </div>
                </button>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Tam ekran büyütme */}
      <AnimatePresence>
        {zoomed && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={zoomed.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomed(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-night/95 p-4 backdrop-blur-md sm:p-8"
          >
            <button
              type="button"
              onClick={() => setZoomed(null)}
              aria-label="Kapat"
              className="fixed right-4 top-4 z-10 grid h-12 w-12 place-items-center rounded-full border border-chalk/25 bg-night/80 text-chalk hover:border-gold hover:text-gold-light"
            >
              <CloseIcon className="h-6 w-6" />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative aspect-square w-full max-w-2xl overflow-hidden rounded-2xl border border-gold/30 bg-night shadow-2xl"
            >
              <Image src={zoomed.image} alt={zoomed.title} fill sizes="90vw" className="object-contain" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
