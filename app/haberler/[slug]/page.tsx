import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { news } from "@/content/site";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { PlaceholderBadge } from "@/components/ui/PlaceholderBadge";
import { PreRegisterButton } from "@/components/ui/PreRegisterButton";

export function generateStaticParams() {
  return news.map((n) => ({ slug: n.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const item = news.find((n) => n.slug === params.slug);
  if (!item) return buildMetadata({ title: "Haber Bulunamadı", path: "/haberler" });
  return buildMetadata({
    title: item.title,
    description: item.excerpt,
    path: `/haberler/${item.slug}`,
  });
}

export default function NewsDetailPage({ params }: { params: { slug: string } }) {
  const item = news.find((n) => n.slug === params.slug);
  if (!item) notFound();

  return (
    <article className="pt-[var(--header-h)]">
      <div className="section">
        <div className="container max-w-3xl">
          <Link href="/haberler" className="inline-flex items-center gap-2 font-condensed text-sm font-bold uppercase tracking-[0.2em] text-gold hover:underline">
            ← Tüm Haberler
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-gold/15 px-3 py-1 font-condensed text-xs font-bold uppercase tracking-[0.2em] text-gold-light">
              {item.category}
            </span>
            <time dateTime={item.date} className="text-sm text-chalk/60">
              {formatDate(item.date)}
            </time>
            <PlaceholderBadge show={item.placeholder} />
          </div>

          <h1 className="mt-4 text-5xl sm:text-6xl md:text-7xl">{item.title}</h1>

          <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-chalk/10">
            {item.image ? (
              <Image src={item.image} alt={item.title} fill priority sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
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
