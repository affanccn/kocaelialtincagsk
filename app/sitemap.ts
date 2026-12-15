import type { MetadataRoute } from "next";
import { news } from "@/content/site";
import { absoluteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes = ["/", "/kulup", "/takimlar", "/maclar", "/haberler", "/galeri", "/on-kayit", "/iletisim", "/gizlilik"];

  return [
    ...staticRoutes.map((route) => ({
      url: absoluteUrl(route),
      lastModified: now,
      changeFrequency: route === "/" || route === "/on-kayit" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "/" ? 1 : route === "/on-kayit" ? 0.95 : 0.8,
    })),
    ...news.map((item) => {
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
