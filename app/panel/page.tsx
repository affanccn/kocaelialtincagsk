import type { Metadata } from "next";
import { club } from "@/content/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GalleryPanel } from "@/sections/GalleryPanel";

export const metadata: Metadata = {
  title: `Galeri Paneli | ${club.shortName}`,
  robots: { index: false, follow: false },
};

export default function PanelPage() {
  return (
    <div className="pt-[var(--header-h)]">
      <section className="section">
        <div className="container max-w-4xl">
          <SectionHeading
            as="h1"
            eyebrow="Yönetim · Mobil Uyumlu"
            title={
              <>
                GALERİ <span className="text-gold-gradient">PANELİ</span>
              </>
            }
          />
          <GalleryPanel />
        </div>
      </section>
    </div>
  );
}
