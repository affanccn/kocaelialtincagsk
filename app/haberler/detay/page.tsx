import { buildMetadata } from "@/lib/seo";
import { NewsDetailClient } from "@/sections/NewsDetailClient";

export const metadata = buildMetadata({
  title: "Haber Detayı",
  path: "/haberler",
  noIndex: true,
});

export default function NewsFallbackDetailPage() {
  return <NewsDetailClient />;
}
