import type { Metadata } from "next";
import { club } from "@/content/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GalleryPanel } from "@/sections/GalleryPanel";

export const metadata: Metadata = {
  title: { absolute: `Yönetim Paneli | ${club.shortName}` },
  robots: { index: false, follow: false },
};

export default function PanelPage() {
  return (
    <div className="pt-[var(--header-h)]">
      <section className="section">
        <div className="container max-w-5xl">
          <SectionHeading
            as="h1"
            eyebrow="Kulüp Yönetim Sistemi · Mobil & Masaüstü"
            title={
              <>
                YÖNETİM <span className="text-gold-gradient">PANELİ</span>
              </>
            }
          >
            Kulüp bilgileri, iletişim, kategoriler, antrenörler, haftalık antrenman programı, formalar, sponsorlar,
            haberler ve fotoğraf galerisini tek ekrandan yönetin.
          </SectionHeading>
          <GalleryPanel />
        </div>
      </section>
    </div>
  );
}
