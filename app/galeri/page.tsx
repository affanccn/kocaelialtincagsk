import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GalleryMasonry } from "@/sections/GalleryMasonry";

export const metadata = buildMetadata({
  title: "Fotoğraf Galerisi",
  description:
    "Kocaeli Altınçağ Spor Kulübü Gebze Pelitli Stadyumu antrenman, maç, forma ve turnuva fotoğrafları.",
  path: "/galeri",
  keywords: [
    "Kocaeli Altınçağ Spor Kulübü fotoğrafları",
    "Pelitli Stadyumu antrenman",
    "Altınçağ SK forma",
  ],
});

export default function GalleryPage() {
  const breadcrumb = breadcrumbJsonLd([
    { name: "Ana Sayfa", path: "/" },
    { name: "Galeri", path: "/galeri" },
  ]);

  return (
    <div className="pt-[var(--header-h)]">
      <section className="section">
        <div className="container">
          <SectionHeading
            as="h1"
            index="01"
            eyebrow="Sahadan Kareler"
            title={
              <>
                FOTOĞRAF <span className="text-gold-gradient">GALERİSİ</span>
              </>
            }
          >
            Fotoğraflara tıklayarak tam ekran inceleyebilirsiniz. Antrenman, maç ve turnuvalardan en güncel kareler.
          </SectionHeading>
          <GalleryMasonry showHeader={false} />
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </div>
  );
}
