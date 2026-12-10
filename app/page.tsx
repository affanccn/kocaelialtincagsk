import { marqueeItems, sponsors } from "@/content/site";
import { Hero } from "@/components/hero/Hero";
import { Marquee } from "@/components/ui/Marquee";
import { ClubIntro } from "@/sections/ClubIntro";
import { PreRegisterBand } from "@/sections/PreRegisterBand";
import { MatchCenter } from "@/sections/MatchCenter";
import { StandingsSection } from "@/sections/StandingsSection";
import { TacticalBoard } from "@/sections/TacticalBoard";
import { NewsPreview } from "@/sections/NewsPreview";
import { GalleryMasonry } from "@/sections/GalleryMasonry";
import { InstagramSection } from "@/sections/InstagramSection";
import { ContactStrip } from "@/sections/ContactStrip";

export const revalidate = 3600;

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee items={marqueeItems} duration={28} variant="gold" />
      <ClubIntro />
      <PreRegisterBand />
      <MatchCenter />
      <StandingsSection />
      <TacticalBoard />
      <NewsPreview limit={3} />
      <GalleryMasonry limit={6} />
      <InstagramSection />
      <Marquee items={sponsors.map((s) => s.name)} duration={34} reverse variant="outline" />
      <ContactStrip />
    </>
  );
}
