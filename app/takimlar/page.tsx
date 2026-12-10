import { club } from "@/content/site";
import { buildMetadata } from "@/lib/seo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TacticalBoard } from "@/sections/TacticalBoard";
import { SquadBrowser } from "@/sections/SquadBrowser";
import { PreRegisterBand } from "@/sections/PreRegisterBand";

export const metadata = buildMetadata({
  title: "Takımlar & Kadro",
  description: `${club.name} A takım, U19, U17, U14, U12 ve 5–10 yaş futbol akademisi kadroları ve teknik ekip.`,
  path: "/takimlar",
});

export default function TeamsPage() {
  return (
    <div className="pt-[var(--header-h)]">
      <section className="section pb-8">
        <div className="container">
          <SectionHeading
            as="h1"
            index="01"
            eyebrow="Kadro & Akademi"
            title={
              <>
                TAKIMLAR &amp; <span className="text-gold-gradient">KADRO</span>
              </>
            }
          >
            5–14 yaş altyapı gruplarından A takıma kadar tüm kategorilerimiz.
          </SectionHeading>
          <SquadBrowser />
        </div>
      </section>

      <TacticalBoard showAllLink={false} />
      <PreRegisterBand />
    </div>
  );
}
