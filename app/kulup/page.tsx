import Image from "next/image";
import { club as defaultClub } from "@/content/site";
import { getSiteContent } from "@/lib/site-store";
import { buildMetadata } from "@/lib/seo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { Logo } from "@/components/ui/Logo";
import { KitShowcase } from "@/sections/KitShowcase";
import { TrainingSchedule } from "@/sections/TrainingSchedule";
import { PreRegisterBand } from "@/sections/PreRegisterBand";

export const metadata = buildMetadata({
  title: "Kulüp",
  description: `${defaultClub.officialName} hakkında, değerlerimiz, antrenman tesisimiz ve kulüp yönetimi.`,
  path: "/kulup",
});

export default async function ClubPage() {
  const { club, clubFacts, management, story, values } = await getSiteContent();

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
                eyebrow={`${club.officialName} · TFF ${club.tffClubCode}${club.foundedYear ? ` · ${club.foundedYear}` : ""}`}
                title={<span className="text-gold-gradient">{story.title}</span>}
                className="mb-8"
              />
              <div className="space-y-5 text-lg leading-relaxed text-chalk/80">
                {story.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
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
                {club.foundedYear && (
                  <p className="mt-2 font-condensed text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                    Kuruluş: {club.foundedYear}
                  </p>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Doğrulanmış Kulüp Bilgileri */}
      {clubFacts.length > 0 && (
        <section className="section border-t border-chalk/10">
          <div className="container">
            <SectionHeading index="02" eyebrow="Kısaca Biz" title="KULÜP YAPIMIZ" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {clubFacts.map((fact, i) => (
                <Reveal key={`${fact.title}-${i}`} delay={i * 0.06} className="card p-6">
                  <span className="eyebrow">{fact.label}</span>
                  <h3 className="mt-3 text-3xl text-chalk">{fact.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-chalk/70">{fact.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Değerler */}
      {values.length > 0 && (
        <section className="section border-t border-chalk/10">
          <div className="container">
            <SectionHeading index="03" eyebrow="İlkelerimiz" title="KULÜP DEĞERLERİ" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((v, i) => (
                <Reveal key={`${v.title}-${i}`} delay={i * 0.07}>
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
      )}

      {/* Yönetim / Kulüp Başkanı */}
      {management.length > 0 && (
        <section className="section border-t border-chalk/10">
          <div className="container">
            <SectionHeading
              index="04"
              eyebrow="Yönetim"
              title={management.length === 1 ? "KULÜP BAŞKANI" : "YÖNETİM KURULU"}
            />
            {management.length === 1 ? (
              <Reveal className="card flex max-w-xl items-center gap-6 p-7 sm:p-8">
                {management[0].photo && (
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-gold/50 bg-night">
                    <Image src={management[0].photo} alt={management[0].name} fill sizes="80px" className="object-cover" />
                  </div>
                )}
                <div>
                  <span className="eyebrow">{management[0].role}</span>
                  <h3 className="mt-2 text-4xl text-gold-light sm:text-5xl">{management[0].name}</h3>
                  {management[0].note && (
                    <p className="mt-3 text-sm leading-relaxed text-chalk/75">{management[0].note}</p>
                  )}
                </div>
              </Reveal>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {management.map((person, i) => (
                  <Reveal key={`${person.name}-${i}`} delay={i * 0.06} className="card flex items-center gap-4 p-6">
                    {person.photo && (
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-gold/45 bg-night">
                        <Image src={person.photo} alt={person.name} fill sizes="64px" className="object-cover" />
                      </div>
                    )}
                    <div>
                      <span className="eyebrow">{person.role}</span>
                      <h3 className="mt-2 text-3xl text-chalk">{person.name}</h3>
                      {person.note && <p className="mt-1.5 text-xs text-chalk/70">{person.note}</p>}
                    </div>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <TrainingSchedule />
      <KitShowcase index="05" />
      <PreRegisterBand />
    </div>
  );
}
