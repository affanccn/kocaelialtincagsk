"use client";

import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { Marquee } from "@/components/ui/Marquee";

export function HomeMarquee() {
  const { marqueeItems } = useSiteContent();
  return <Marquee items={marqueeItems} duration={28} variant="gold" />;
}
