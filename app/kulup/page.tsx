import { club as defaultClub } from "@/content/site";
import { buildMetadata } from "@/lib/seo";
import { ClubPageClient } from "@/sections/ClubPageClient";

export const metadata = buildMetadata({
  title: "Kulüp",
  description: `${defaultClub.officialName} hakkında, değerlerimiz, antrenman tesisimiz ve kulüp yönetimi.`,
  path: "/kulup",
});

export default function ClubPage() {
  return <ClubPageClient />;
}
