"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { gallery, type GalleryItem } from "@/content/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { Lightbox } from "@/components/ui/Lightbox";
import { ArrowIcon } from "@/components/ui/Icons";

export function GalleryMasonry({ limit, showHeader = true }: { limit?: number; showHeader?: boolean }) {
  const [uploaded, setUploaded] = useState<GalleryItem[]>([]);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/gallery", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data: { items?: GalleryItem[] }) => {
        if (alive && Array.isArray(data.items)) {
          setUploaded(data.items);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // Panelden fotoğraf yüklendiyse onları öne çıkar (gerçek fotoğraflar varsa placeholder'ları gizle)
  const combined = uploaded.length > 0 ? [...uploaded, ...gallery.filter((g) => Boolean(g.src))] : gallery;
  const items = limit ? combined.slice(0, limit) : combined;

  return (
    <section aria-labelledby="galeri-baslik" className={showHeader ? "section" : ""}>
      <div className={showHeader ? "container" : ""}>
        {showHeader && (
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              index="05"
              eyebrow="Sahadan Kareler"
              title={
                <span id="galeri-baslik">
                  FOTOĞRAF <span className="text-gold-gradient">GALERİSİ</span>
                </span>
              }
              className="mb-0"
            />
            {limit && (
              <Link href="/galeri" className="btn-ghost self-start md:self-end">
                Tüm Galeri
                <ArrowIcon className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}

        <div className={showHeader ? "masonry mt-10" : "masonry"}>
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(i)}
              className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-chalk/10 bg-pitch-950 text-left focus-visible:ring-2 focus-visible:ring-gold"
              style={{ aspectRatio: String(item.ratio) }}
            >
              {item.src ? (
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <PlaceholderImage
                  label={item.caption}
                  variant={i}
                  className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-night/90 via-night/50 to-transparent p-4">
                <span className="font-condensed text-sm font-bold uppercase tracking-wider text-chalk">
                  {item.caption}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <Lightbox items={items} index={active} onClose={() => setActive(null)} onChange={setActive} />
    </section>
  );
}
