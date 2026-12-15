import { club as defaultClub } from "@/content/site";
import { buildMetadata } from "@/lib/seo";
import { PrivacyPageClient } from "@/sections/PrivacyPageClient";

export const metadata = buildMetadata({
  title: "Gizlilik Politikası",
  description: `${defaultClub.name} web sitesi gizlilik, çerezler, ön kayıt yönlendirmesi ve sporcu fotoğrafları bilgilendirmesi.`,
  path: "/gizlilik",
});

export default function PrivacyPage() {
  return <PrivacyPageClient />;
}
