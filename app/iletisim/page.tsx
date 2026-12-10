import { club } from "@/content/site";
import { buildMetadata } from "@/lib/seo";
import { ContactStrip } from "@/sections/ContactStrip";

export const metadata = buildMetadata({
  title: "İletişim",
  description: `${club.name} adres, konum haritası, telefon numaraları ve sosyal medya hesapları.`,
  path: "/iletisim",
});

export default function ContactPage() {
  return (
    <div className="pt-[var(--header-h)]">
      <ContactStrip isFullPage />
    </div>
  );
}
