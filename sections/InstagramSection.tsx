import { club } from "@/content/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { InstagramIcon } from "@/components/ui/Icons";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";

export function InstagramSection() {
  const ig = club.social.instagram;
  const highlights = ["Antrenman", "Maç Günü", "Akademi", "Gol Anları"];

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

          <div className="grid grid-cols-2 gap-4 lg:col-span-7">
            {highlights.map((label, i) => (
              <Reveal key={label} delay={i * 0.07}>
                <a
                  href={ig.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block aspect-square overflow-hidden rounded-2xl border border-chalk/10"
                >
                  <PlaceholderImage label={`@${ig.handle} · ${label}`} variant={i + 1} className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-night/75 text-gold-light backdrop-blur-sm">
                    <InstagramIcon className="h-4 w-4" />
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
