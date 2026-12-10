import { club } from "@/content/site";
import { buildMetadata } from "@/lib/seo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GalleryMasonry } from "@/sections/GalleryMasonry";

export const metadata = buildMetadata({
  title: "Galeri",
  description: `${club.name} antrenman, maç ve turnuva fotoğrafları.`,
  path: "/galeri",
});

export default function GalleryPage() {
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
    </div>
  );
}
