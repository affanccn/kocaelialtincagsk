"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "@/components/ui/SafeImage";
import { news as staticNews, type NewsItem } from "@/content/site";
import { fetchNewsBySlugFromFirestore } from "@/lib/firestore-client";
import { formatDate } from "@/lib/utils";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { PreRegisterButton } from "@/components/ui/PreRegisterButton";

export function NewsDetailClient({ initialSlug }: { initialSlug?: string }) {
  const initial = initialSlug ? staticNews.find((n) => n.slug === initialSlug) ?? null : null;
  const [item, setItem] = useState<NewsItem | null>(initial);
  const [loaded, setLoaded] = useState(Boolean(initial));

  useEffect(() => {
    const rawSlug =
      initialSlug ??
      window.location.pathname
        .replace(/^\/haberler\/?/, "")
        .replace(/\/$/, "");
    if (!rawSlug || rawSlug === "detay") {
      setLoaded(true);
      return;
    }

    let alive = true;
    fetchNewsBySlugFromFirestore(rawSlug)
      .then((found) => {
        if (alive) {
          if (found) setItem(found);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [initialSlug]);

  if (!loaded) {
    return (
      <div className="pt-[var(--header-h)]">
        <div className="section">
          <div className="container max-w-3xl">
            <div className="card p-8 text-center text-chalk/70">Haber yükleniyor…</div>
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="pt-[var(--header-h)]">
        <div className="section">
          <div className="container max-w-3xl text-center">
            <p className="eyebrow">404</p>
            <h1 className="mt-3 text-5xl sm:text-6xl">HABER BULUNAMADI</h1>
            <p className="mt-4 text-chalk/70">Aradığınız haber kaldırılmış veya bağlantısı değişmiş olabilir.</p>
            <Link href="/haberler" className="btn-gold mt-8">
              Tüm Haberlere Dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="pt-[var(--header-h)]">
      <div className="section">
        <div className="container max-w-3xl">
          <Link
            href="/haberler"
            className="inline-flex items-center gap-2 font-condensed text-sm font-bold uppercase tracking-[0.2em] text-gold hover:underline"
          >
            ← Tüm Haberler
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-gold/15 px-3 py-1 font-condensed text-xs font-bold uppercase tracking-[0.2em] text-gold-light">
              {item.category}
            </span>
            <time dateTime={item.date} className="text-sm text-chalk/60">
              {formatDate(item.date)}
            </time>
          </div>

          <h1 className="mt-4 text-5xl sm:text-6xl md:text-7xl">{item.title}</h1>

          <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-chalk/10">
            {item.image ? (
              <Image
                src={item.image}
                alt={item.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            ) : (
              <PlaceholderImage label={item.category} className="h-full w-full" />
            )}
          </div>

          <div className="mt-8 space-y-5 text-lg leading-relaxed text-chalk/80">
            {item.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <div className="card mt-12 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="eyebrow">Futbol Akademisi</p>
              <p className="mt-1 font-display text-2xl">Ön kayıt formunu hemen doldur.</p>
            </div>
            <PreRegisterButton source="news">Ön Kayıt Yap</PreRegisterButton>
          </div>
        </div>
      </div>
    </article>
  );
}
