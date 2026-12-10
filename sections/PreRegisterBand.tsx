import Link from "next/link";
import { club } from "@/content/site";
import { PreRegisterButton } from "@/components/ui/PreRegisterButton";
import { Reveal } from "@/components/ui/Reveal";

/** Ana sayfadaki yüksek kontrastlı ön kayıt CTA bandı. */
export function PreRegisterBand() {
  return (
    <section aria-label="Ön kayıt çağrısı" className="relative overflow-hidden border-y border-gold/25 bg-pitch-900 py-16 md:py-24">
      <div className="floodlights opacity-70" aria-hidden />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(var(--c-gold)/0.18),transparent_65%)]"
      />
      <div className="container relative">
        <Reveal className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow mb-3">5 Yaştan A Takıma · Futbol Akademisi</p>
            <h2 className="text-5xl sm:text-6xl md:text-7xl">
              FORMANI GİY, <span className="text-gold-gradient">SAHAYA ÇIK.</span>
            </h2>
            <p className="mt-4 text-lg text-chalk/75">
              {club.shortName} 5–14 yaş futbol akademisi ve altyapı/A takım ön kayıtları online alınıyor. Formu birkaç
              dakikada doldur, seni arayalım.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <PreRegisterButton source="band" size="xl" magnetic>
              Ön Kayıt Formuna Git
            </PreRegisterButton>
            <Link href="/on-kayit" className="btn-ghost px-6 py-4">
              Adımlar &amp; QR Kod
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
