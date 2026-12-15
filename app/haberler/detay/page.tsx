import { buildMetadata } from "@/lib/seo";
import { NewsDetailClient } from "@/sections/NewsDetailClient";

export const metadata = buildMetadata({
  title: "Haber Detayı",
  path: "/haberler",
});

export default function NewsFallbackDetailPage() {
  return <NewsDetailClient />;
}
