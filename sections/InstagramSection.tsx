import { club } from "@/content/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { InstagramIcon } from "@/components/ui/Icons";

export function InstagramSection() {
  const ig = club.social.instagram;
  const embedUrl = `https://www.instagram.com/${ig.handle}/embed/`;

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

            <Reveal className="flex items-center gap-6">
              <div>
                <p className="font-display text-4xl text-gold-light">{ig.followers}</p>
                <p className="font-condensed text-xs uppercase tracking-[0.2em] text-chalk/60">Takipçi</p>
              </div>
              <span className="h-10 w-px bg-chalk/15" aria-hidden />
              <div>
                <p className="font-display text-4xl text-chalk">{ig.posts}</p>
                <p className="font-condensed text-xs uppercase tracking-[0.2em] text-chalk/60">Gönderi</p>
              </div>
            </Reveal>

            <div className="mt-8">
              <a href={ig.url} target="_blank" rel="noopener noreferrer" className="btn-gold">
                <InstagramIcon className="h-5 w-5" />@{ig.handle}
              </a>
            </div>
          </div>

          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-gold/25 bg-white shadow-[0_25px_70px_-20px_rgba(0,0,0,0.85)]">
              <iframe
                title={`@${ig.handle} Instagram gönderileri`}
                src={embedUrl}
                loading="lazy"
                allowTransparency
                className="h-[480px] w-full border-0 sm:h-[540px]"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
