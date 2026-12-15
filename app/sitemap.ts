import type { MetadataRoute } from "next";
import { news } from "@/content/site";
import { absoluteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "daily", priority: 1.0 },
    { path: "/on-kayit", changeFrequency: "weekly", priority: 0.95 },
    { path: "/maclar", changeFrequency: "daily", priority: 0.9 },
    { path: "/haberler", changeFrequency: "weekly", priority: 0.85 },
    { path: "/takimlar", changeFrequency: "monthly", priority: 0.8 },
    { path: "/kulup", changeFrequency: "monthly", priority: 0.8 },
    { path: "/galeri", changeFrequency: "monthly", priority: 0.8 },
    { path: "/iletisim", changeFrequency: "monthly", priority: 0.8 },
    { path: "/gizlilik", changeFrequency: "yearly", priority: 0.3 },
  ];

  return [
    ...staticRoutes.map(({ path, changeFrequency, priority }) => ({
      url: absoluteUrl(path),
      lastModified: now,
      changeFrequency,
      priority,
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
