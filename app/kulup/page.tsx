import { club, clubFacts, presidentInfo, story, values } from "@/content/site";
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
  description: `${club.officialName} hakkında, değerlerimiz, antrenman tesisimiz ve kulüp başkanı.`,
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
                <p className="mt-4 text-xs text-chalk/55">Renkler: Zümrüt Yeşil &amp; Altın</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Doğrulanmış Kulüp Bilgileri */}
      <section className="section border-t border-chalk/10">
        <div className="container">
          <SectionHeading index="02" eyebrow="Kısaca Biz" title="KULÜP YAPIMIZ" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {clubFacts.map((fact, i) => (
              <Reveal key={fact.title} delay={i * 0.06} className="card p-6">
                <span className="eyebrow">{fact.label}</span>
                <h3 className="mt-3 text-3xl text-chalk">{fact.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-chalk/70">{fact.text}</p>
              </Reveal>
            ))}
          </div>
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

      {/* Kulüp Başkanı (tek kişilik kart) */}
      <section className="section border-t border-chalk/10">
        <div className="container">
          <SectionHeading index="04" eyebrow="Yönetim" title="KULÜP BAŞKANI" />
          <Reveal className="card max-w-xl p-7 sm:p-8">
            <span className="eyebrow">{presidentInfo.role}</span>
            <h3 className="mt-3 text-4xl text-gold-light sm:text-5xl">{presidentInfo.name}</h3>
            {presidentInfo.note && <p className="mt-3 text-sm leading-relaxed text-chalk/75">{presidentInfo.note}</p>}
          </Reveal>
        </div>
      </section>

      <TrainingSchedule />
      <KitShowcase index="05" />
      <PreRegisterBand />
    </div>
  );
}
