import { club, management, story, timeline, values } from "@/content/site";
import { buildMetadata } from "@/lib/seo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { PlaceholderBadge } from "@/components/ui/PlaceholderBadge";
import { Logo } from "@/components/ui/Logo";
import { PreRegisterBand } from "@/sections/PreRegisterBand";

export const metadata = buildMetadata({
  title: "Kulüp",
  description: `${club.officialName} hikâyesi, tarihçesi, değerleri ve yönetim kurulu.`,
  path: "/kulup",
});

export default function ClubPage() {
  return (
    <div className="pt-[var(--header-h)]">
      {/* Hikâye */}
      <section className="section">
        <div className="container">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <SectionHeading
                as="h1"
                index="01"
                eyebrow={`${club.officialName} · TFF ${club.tffClubCode}`}
                title={
                  <>
                    GEBZE&apos;DEN YÜKSELEN <span className="text-gold-gradient">ALTIN ÇAĞ</span>
                  </>
                }
                className="mb-8"
              />
              <div className="space-y-5 text-lg leading-relaxed text-chalk/80">
                {story.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>

            <Reveal delay={0.1} className="flex flex-col items-center lg:col-span-4">
              <div className="card flex flex-col items-center p-10 text-center">
                <Logo size={140} className="shadow-[0_0_60px_rgb(var(--c-gold)/0.3)]" />
                <p className="mt-6 font-display text-3xl uppercase text-gold-light">{club.shortName}</p>
                <p className="mt-1 font-condensed text-xs uppercase tracking-[0.28em] text-chalk/60">
                  {club.district} · {club.city}
                </p>
                <p className="mt-4 text-xs text-chalk/55">
                  Renkler: Zümrüt Yeşil &amp; Altın
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Tarihçe Zaman Çizelgesi */}
      <section className="section border-t border-chalk/10">
        <div className="container max-w-4xl">
          <SectionHeading index="02" eyebrow="Tarihçe" title="ZAMAN ÇİZELGESİ" />
          <ol className="relative space-y-8 border-l border-gold/30 pl-8">
            {timeline.map((item, i) => (
              <Reveal key={`${item.year}-${i}`} as="li" delay={i * 0.06} className="relative">
                <span
                  aria-hidden
                  className="absolute -left-[39px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-gold bg-night"
                />
                <div className="card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-2xl text-gold-light">{item.year}</span>
                    <PlaceholderBadge show={item.placeholder} />
                  </div>
                  <h3 className="mt-2 text-3xl text-chalk">{item.title}</h3>
                  <p className="mt-2 text-chalk/70">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Değerler */}
      <section className="section border-t border-chalk/10">
        <div className="container">
          <SectionHeading index="03" eyebrow="İlkelerimiz" title="KULÜP DEĞERLERİ" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.07}>
                <TiltCard className="card h-full p-6">
                  <span className="font-display text-xl text-gold/70">0{i + 1}</span>
                  <h3 className="mt-3 text-3xl">{v.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-chalk/70">{v.text}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Yönetim Kurulu */}
      <section className="section border-t border-chalk/10">
        <div className="container">
          <SectionHeading index="04" eyebrow="Yönetim" title="YÖNETİM KURULU" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {management.map((person, i) => (
              <Reveal key={`${person.role}-${i}`} delay={i * 0.07} className="card p-6">
                <div className="flex items-start justify-between gap-2">
                  <span className="eyebrow">{person.role}</span>
                  <PlaceholderBadge show={person.placeholder} />
                </div>
                <h3 className="mt-4 text-3xl text-chalk">{person.name}</h3>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <PreRegisterBand />
    </div>
  );
}
