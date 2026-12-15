import { club } from "@/content/site";
import { buildMetadata } from "@/lib/seo";
import { NewsListClient } from "@/sections/NewsListClient";

export const metadata = buildMetadata({
  title: "Haberler & Duyurular",
  description: `${club.name} haberleri, akademi duyuruları ve maç özetleri.`,
  path: "/haberler",
});

export default function NewsPage() {
  return <NewsListClient />;
}
