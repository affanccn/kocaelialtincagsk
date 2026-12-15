import dynamic from "next/dynamic";
import { getSiteContent } from "@/lib/site-store";
import { Hero } from "@/components/hero/Hero";
import { Marquee } from "@/components/ui/Marquee";
import { ClubIntro } from "@/sections/ClubIntro";
import { KitShowcase } from "@/sections/KitShowcase";
import { PreRegisterBand } from "@/sections/PreRegisterBand";
import { MatchCenter } from "@/sections/MatchCenter";
import { StandingsSection } from "@/sections/StandingsSection";
import { NewsPreview } from "@/sections/NewsPreview";
import { InstagramSection } from "@/sections/InstagramSection";
import { SponsorsStrip } from "@/sections/SponsorsStrip";
import { ContactStrip } from "@/sections/ContactStrip";

const TacticalBoard = dynamic(() => import("@/sections/TacticalBoard").then((m) => m.TacticalBoard));
const GalleryMasonry = dynamic(() => import("@/sections/GalleryMasonry").then((m) => m.GalleryMasonry));

export const revalidate = 3600;

export default async function HomePage() {
  const { marqueeItems } = await getSiteContent();
  return (
    <>
      <Hero />
      <Marquee items={marqueeItems} duration={28} variant="gold" />
      <ClubIntro />
      <KitShowcase />
      <PreRegisterBand />
      <MatchCenter />
      <StandingsSection />
      <TacticalBoard />
      <NewsPreview limit={3} />
      <GalleryMasonry limit={6} />
      <InstagramSection />
      <SponsorsStrip />
      <ContactStrip />
    </>
  );
}
