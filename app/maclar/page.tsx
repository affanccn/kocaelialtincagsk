import { club } from "@/content/site";
import { buildMetadata } from "@/lib/seo";
import { MatchesPageClient } from "@/sections/MatchesPageClient";

export const metadata = buildMetadata({
  title: "Maçlar, Fikstür & Puan Durumu",
  description: `${club.name} maç takvimi, sıradaki maç geri sayımı, son sonuçlar, tüm sezon fikstürü ve KASKF canlı puan durumu.`,
  path: "/maclar",
});

export default function MatchesPage() {
  return <MatchesPageClient />;
}
