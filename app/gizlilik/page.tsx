import { club as defaultClub } from "@/content/site";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { PrivacyPageClient } from "@/sections/PrivacyPageClient";

export const metadata = buildMetadata({
  title: "Gizlilik Politikası",
  description: `${defaultClub.name} web sitesi gizlilik, çerezler, ön kayıt yönlendirmesi ve sporcu fotoğrafları bilgilendirmesi.`,
  path: "/gizlilik",
});

export default function PrivacyPage() {
  const breadcrumb = breadcrumbJsonLd([
    { name: "Ana Sayfa", path: "/" },
    { name: "Gizlilik Politikası", path: "/gizlilik" },
  ]);

  return (
    <>
      <PrivacyPageClient />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </>
  );
}
