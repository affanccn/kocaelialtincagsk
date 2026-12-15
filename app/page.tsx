import dynamic from "next/dynamic";
import { Hero } from "@/components/hero/Hero";
import { HomeMarquee } from "@/sections/HomeMarquee";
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

export default function HomePage() {
  return (
    <>
      <Hero />
      <HomeMarquee />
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
