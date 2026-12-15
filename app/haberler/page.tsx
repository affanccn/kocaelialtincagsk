import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { NewsListClient } from "@/sections/NewsListClient";

export const metadata = buildMetadata({
  title: "Haberler & Kulüp Duyuruları",
  description:
    "Kocaeli Altınçağ Spor Kulübü güncel haberleri, Gebze futbol akademisi kayıt duyuruları ve maç bilgilendirmeleri.",
  path: "/haberler",
  keywords: [
    "Kocaeli Altınçağ Spor Kulübü haberler",
    "Altınçağ SK duyurular",
    "Gebze futbol akademisi kayıt duyurusu",
  ],
});

export default function NewsPage() {
  const breadcrumb = breadcrumbJsonLd([
    { name: "Ana Sayfa", path: "/" },
    { name: "Haberler", path: "/haberler" },
  ]);

  return (
    <>
      <NewsListClient />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </>
  );
}
