import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { ContactStrip } from "@/sections/ContactStrip";

export const metadata = buildMetadata({
  title: "İletişim & Tesis Konumu",
  description:
    "Kocaeli Altınçağ Spor Kulübü iletişim bilgileri, telefon (0542 410 69 69), Gebze Pelitli Stadyumu harita konumu ve sosyal medya hesapları.",
  path: "/iletisim",
  keywords: [
    "Kocaeli Altınçağ Spor Kulübü iletişim",
    "Kocaeli Altınçağ telefon",
    "Pelitli Stadyumu yol tarifi",
    "Gebze futbol kulübü iletişim",
  ],
});

export default function ContactPage() {
  const breadcrumb = breadcrumbJsonLd([
    { name: "Ana Sayfa", path: "/" },
    { name: "İletişim", path: "/iletisim" },
  ]);

  return (
    <div className="pt-[var(--header-h)]">
      <ContactStrip isFullPage />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </div>
  );
}
