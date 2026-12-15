import type { Metadata } from "next";
import { news as staticNews } from "@/content/site";
import { breadcrumbJsonLd, buildMetadata, newsArticleJsonLd } from "@/lib/seo";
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
    image: item.image,
    type: "article",
    publishedTime: item.date,
  });
}

export default function NewsDetailPage({ params }: { params: { slug: string } }) {
  const item = staticNews.find((n) => n.slug === params.slug);
  const breadcrumb = breadcrumbJsonLd([
    { name: "Ana Sayfa", path: "/" },
    { name: "Haberler", path: "/haberler" },
    ...(item ? [{ name: item.title, path: `/haberler/${item.slug}` }] : []),
  ]);
  const article = item ? newsArticleJsonLd(item) : null;

  return (
    <>
      <NewsDetailClient initialSlug={params.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      {article && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />}
    </>
  );
}
