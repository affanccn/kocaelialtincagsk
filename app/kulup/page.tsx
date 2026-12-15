import { club as defaultClub } from "@/content/site";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { ClubPageClient } from "@/sections/ClubPageClient";

export const metadata = buildMetadata({
  title: "Kulüp Hakkında & Yönetim",
  description: `${defaultClub.officialName} (TFF ${defaultClub.tffClubCode}) hakkında, Kulüp Başkanı ${defaultClub.president}, değerlerimiz ve Gebze Pelitli Stadyumu tesis bilgilerimiz.`,
  path: "/kulup",
  keywords: [
    "Kocaeli Altınçağ Eğitim Spor Kulübü",
    "Kocaeli Altınçağ Spor Kulübü yönetimi",
    "Şamil Ayyıldız Altınçağ",
    "Pelitli Stadyumu Gebze",
    "TFF 012740",
  ],
});

export default function ClubPage() {
  const breadcrumb = breadcrumbJsonLd([
    { name: "Ana Sayfa", path: "/" },
    { name: "Kulüp", path: "/kulup" },
  ]);

  return (
    <>
      <ClubPageClient />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </>
  );
}
