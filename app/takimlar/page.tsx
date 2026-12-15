import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TacticalBoard } from "@/sections/TacticalBoard";
import { SquadBrowser } from "@/sections/SquadBrowser";
import { TrainingSchedule } from "@/sections/TrainingSchedule";
import { PreRegisterBand } from "@/sections/PreRegisterBand";

export const metadata = buildMetadata({
  title: "Takımlar, Teknik Ekip & Antrenman Programı",
  description:
    "Kocaeli Altınçağ Spor Kulübü A Takım, U19, U17, U15, U14, U13, U11/U12 ve 5–10 yaş Gebze futbol akademisi kategorileri, teknik kadro ve haftalık antrenman programı.",
  path: "/takimlar",
  keywords: [
    "Kocaeli Altınçağ takımlar",
    "Gebze futbol akademisi",
    "Gebze altyapı futbol antrenman programı",
    "Kocaeli Altınçağ teknik ekip",
  ],
});

export default function TeamsPage() {
  const breadcrumb = breadcrumbJsonLd([
    { name: "Ana Sayfa", path: "/" },
    { name: "Takımlar", path: "/takimlar" },
  ]);

  return (
    <div className="pt-[var(--header-h)]">
      <section className="section pb-8">
        <div className="container">
          <SectionHeading
            as="h1"
            index="01"
            eyebrow="8 Aktif Kategori · 5 Yaştan A Takıma"
            title={
              <>
                TAKIMLAR &amp; <span className="text-gold-gradient">TEKNİK EKİP</span>
              </>
            }
          >
            5–10 yaş futbol akademisinden A takıma kadar 8 aktif kategorimiz ve sorumlu teknik kadromuz.
          </SectionHeading>
          <SquadBrowser />
        </div>
      </section>

      <TrainingSchedule />
      <TacticalBoard showAllLink={false} />
      <PreRegisterBand />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </div>
  );
}
