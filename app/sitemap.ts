import type { MetadataRoute } from "next";
import { getAllNews } from "@/lib/news-store";
import { absoluteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes = ["/", "/kulup", "/takimlar", "/maclar", "/haberler", "/galeri", "/on-kayit", "/iletisim", "/gizlilik"];
  const allNews = await getAllNews();

  return [
    ...staticRoutes.map((route) => ({
      url: absoluteUrl(route),
      lastModified: now,
      changeFrequency: route === "/" || route === "/on-kayit" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "/" ? 1 : route === "/on-kayit" ? 0.95 : 0.8,
    })),
    ...allNews.map((item) => {
      const d = new Date(item.date);
      return {
        url: absoluteUrl(`/haberler/${item.slug}`),
        lastModified: Number.isNaN(d.getTime()) ? now : d,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      };
    }),
  ];
}
