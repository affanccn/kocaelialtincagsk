import type { Metadata } from "next";
import { news as staticNews } from "@/content/site";
import { buildMetadata } from "@/lib/seo";
import { NewsDetailClient } from "@/sections/NewsDetailClient";

export function generateStaticParams() {
  return staticNews.map((item) => ({ slug: item.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const item = staticNews.find((n) => n.slug === params.slug);
  if (!item) return buildMetadata({ title: "Haber Detayı", path: "/haberler" });
  return buildMetadata({
    title: item.title,
    description: item.excerpt,
    path: `/haberler/${item.slug}`,
  });
}

export default function NewsDetailPage({ params }: { params: { slug: string } }) {
  return <NewsDetailClient initialSlug={params.slug} />;
}
