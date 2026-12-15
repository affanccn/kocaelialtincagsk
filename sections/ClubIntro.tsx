"use client";

import Link from "next/link";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Counter } from "@/components/ui/Counter";
import { Reveal } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { PlaceholderBadge } from "@/components/ui/PlaceholderBadge";
import { ArrowIcon } from "@/components/ui/Icons";

export function ClubIntro() {
  const { club, stats, values } = useSiteContent();
  return (
    <section aria-labelledby="kulup-tanitim" className="section">
      <div className="container">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionHeading
              index="01"
              eyebrow={`${club.district} · ${club.city}`}
              title={
                <span id="kulup-tanitim">
                  ÖNCE İYİ İNSAN, <span className="text-gold-gradient">SONRA İYİ FUTBOLCU</span>
                </span>
              }
              className="mb-0"
            >
              {club.description}
            </SectionHeading>
          </div>
          <Reveal delay={0.1} className="lg:col-span-5 lg:text-right">
            <Link href="/kulup" className="btn-ghost">
              Kulüp Hikâyesi
              <ArrowIcon className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        {/* Sayaçlar */}
        <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06} className="card flex flex-col justify-between p-5 md:p-6">
              <div className="flex items-start justify-between gap-2">
                <p className="font-display text-4xl text-gold-light sm:text-5xl">
                  <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} />
                </p>
                <PlaceholderBadge show={s.placeholder} />
              </div>
              <p className="mt-3 font-condensed text-sm font-semibold uppercase tracking-[0.16em] text-chalk/70">
                {s.label}
              </p>
              {s.sublabel && <p className="mt-0.5 text-xs text-chalk/45">{s.sublabel}</p>}
            </Reveal>
          ))}
        </div>

        {/* Değerler */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.08}>
              <TiltCard className="card h-full p-6">
                <span className="font-display text-lg text-gold/70">0{i + 1}</span>
                <h3 className="mt-2 text-3xl text-chalk">{v.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-chalk/70">{v.text}</p>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
