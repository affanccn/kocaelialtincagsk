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

            <div className="mt-8">
              <a href={ig.url} target="_blank" rel="noopener noreferrer" className="btn-gold">
                <InstagramIcon className="h-5 w-5" />@{ig.handle}
              </a>
            </div>
          </div>

          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="card overflow-hidden border-gold/25 bg-pitch-950/95 p-3 shadow-[0_25px_70px_-20px_rgba(0,0,0,0.9)] sm:p-4">
              <div className="mb-3 flex items-center justify-between px-2">
                <span className="inline-flex items-center gap-2 font-condensed text-xs font-bold uppercase tracking-[0.22em] text-gold-light">
                  <InstagramIcon className="h-4 w-4" />@{ig.handle}
                </span>
                <a
                  href={ig.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-condensed text-xs uppercase tracking-[0.18em] text-chalk/60 hover:text-gold-light"
                >
                  Profili Aç ↗
                </a>
              </div>
              <div className="overflow-hidden rounded-2xl border border-chalk/10 bg-night">
                <iframe
                  title={`@${ig.handle} Instagram gönderileri`}
                  src={embedUrl}
                  loading="lazy"
                  style={{ colorScheme: "dark" }}
                  className="h-[460px] w-full border-0 brightness-[0.9] contrast-[1.04] sm:h-[520px]"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
