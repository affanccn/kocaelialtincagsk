"use client";

import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { InstagramIcon } from "@/components/ui/Icons";
import { InstagramEmbed } from "./InstagramEmbed";

export function InstagramSection() {
  const { club } = useSiteContent();
  const ig = club.social.instagram;

  return (
    <section aria-labelledby="instagram-baslik" className="section border-t border-chalk/10">
      <div className="container">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              index="06"
              eyebrow="Sosyal Medya"
              title={
                <span id="instagram-baslik">
                  INSTAGRAM&apos;DA <span className="text-gold-gradient">BİZ</span>
                </span>
              }
              className="mb-6"
            >
              Antrenmanlardan görüntüler, maç sonuçları ve akademi duyuruları için bizi takip et.
            </SectionHeading>

            <div className="mt-8">
              <a href={ig.url} target="_blank" rel="noopener noreferrer" className="btn-gold">
                <InstagramIcon className="h-5 w-5" />@{ig.handle}
              </a>
            </div>
          </div>

          <Reveal delay={0.1} className="lg:col-span-7">
            <InstagramEmbed />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
