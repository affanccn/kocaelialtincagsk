import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { MatchesPageClient } from "@/sections/MatchesPageClient";

export const metadata = buildMetadata({
  title: "Maçlar, Fikstür & KASKF Puan Durumu",
  description:
    "Kocaeli Altınçağ Spor Kulübü (Kocaeli Altınçağ Eğitimspor) güncel KASKF puan durumu, haftalık maç programı, yaklaşan maçlar ve son skorlar.",
  path: "/maclar",
  keywords: [
    "Kocaeli Altınçağ puan durumu",
    "Kocaeli Altınçağ fikstür",
    "Kocaeli Altınçağ Eğitimspor KASKF",
    "Gebze amatör futbol maçları",
  ],
});

export default function MatchesPage() {
  const breadcrumb = breadcrumbJsonLd([
    { name: "Ana Sayfa", path: "/" },
    { name: "Maçlar", path: "/maclar" },
  ]);

  return (
    <>
      <MatchesPageClient />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </>
  );
}
