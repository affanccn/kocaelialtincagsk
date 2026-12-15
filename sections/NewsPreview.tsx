"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "@/components/ui/SafeImage";
import { news as staticNews, type NewsItem } from "@/content/site";
import { fetchAllNewsFromFirestore } from "@/lib/firestore-client";
import { formatDate } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TiltCard } from "@/components/ui/TiltCard";
import { Reveal } from "@/components/ui/Reveal";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { ArrowIcon } from "@/components/ui/Icons";

const INITIAL_NEWS: NewsItem[] = [...staticNews].sort((a, b) => +new Date(b.date) - +new Date(a.date));

export function NewsPreview({ limit = 3 }: { limit?: number }) {
  const [all, setAll] = useState<NewsItem[]>(INITIAL_NEWS);

  useEffect(() => {
    let alive = true;
    fetchAllNewsFromFirestore()
      .then((items) => {
        if (alive && items.length > 0) setAll(items);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const items = all.slice(0, limit);

  return (
    <section aria-labelledby="haberler-baslik" className="section">
      <div className="container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            index="04"
            eyebrow="Kulüpten"
            title={
              <span id="haberler-baslik">
                HABERLER &amp; <span className="text-gold-gradient">DUYURULAR</span>
              </span>
            }
            className="mb-0"
          />
          <Link href="/haberler" className="btn-ghost self-start md:self-end">
            Tüm Haberler
            <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {items.map((item, i) => (
            <Reveal key={item.slug} delay={i * 0.08}>
              <TiltCard className="card group flex h-full flex-col overflow-hidden">
                <Link href={`/haberler/${item.slug}`} className="flex h-full flex-col">
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <PlaceholderImage label={item.category} variant={i} className="h-full w-full" />
                    )}
                    <span className="absolute left-4 top-4 rounded-full bg-night/80 px-3 py-1 font-condensed text-xs font-bold uppercase tracking-[0.2em] text-gold-light backdrop-blur-sm">
                      {item.category}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 text-xs text-chalk/55">
                      <time dateTime={item.date}>{formatDate(item.date)}</time>
                    </div>
                    <h3 className="mt-3 text-3xl text-chalk transition-colors group-hover:text-gold-light">
                      {item.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-chalk/70">{item.excerpt}</p>
                    <span className="mt-5 inline-flex items-center gap-2 font-condensed text-sm font-bold uppercase tracking-[0.18em] text-gold">
                      Devamını Oku
                      <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
