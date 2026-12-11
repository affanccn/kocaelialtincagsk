import Link from "next/link";
import Image from "next/image";
import { getSiteContent } from "@/lib/site-store";
import { WhatsappIcon } from "@/components/ui/Icons";

/** Sponsor alanı: sponsor eklenmişse sponsor kartlarını, yoksa şık yakında şeridini gösterir. */
export async function SponsorsStrip() {
  const { club, sponsorsSection } = await getSiteContent();
  const hasSponsors = sponsorsSection.items.length > 0;

  return (
    <section aria-label="Sponsorlar" className="border-y border-chalk/10 bg-pitch-950/80 py-12">
      <div className="container">
        {hasSponsors ? (
          <div className="space-y-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">{sponsorsSection.emptyEyebrow}</p>
                <h2 className="mt-1 text-4xl uppercase text-chalk sm:text-5xl">
                  KULÜP <span className="text-gold-gradient">SPONSORLARIMIZ</span>
                </h2>
              </div>
              <a
                href={club.social.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost px-5 py-2.5 text-sm"
              >
                <WhatsappIcon className="h-4 w-4 text-gold" />
                {sponsorsSection.ctaLabel}
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {sponsorsSection.items.map((sp) => {
                const inner = (
                  <div className="card flex h-32 flex-col items-center justify-center gap-2 p-5 text-center transition-colors hover:border-gold/50">
                    {sp.logo ? (
                      <div className="relative h-14 w-full max-w-[160px]">
                        <Image src={sp.logo} alt={sp.name} fill sizes="160px" className="object-contain" />
                      </div>
                    ) : (
                      <span className="font-display text-2xl uppercase text-chalk">{sp.name}</span>
                    )}
                    {sp.logo && <span className="text-xs text-chalk/65">{sp.name}</span>}
                  </div>
                );
                return sp.url ? (
                  <a key={sp.id} href={sp.url} target="_blank" rel="noopener noreferrer">
                    {inner}
                  </a>
                ) : (
                  <div key={sp.id}>{inner}</div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="card flex flex-col items-center justify-between gap-5 px-6 py-7 text-center sm:flex-row sm:px-8 sm:text-left">
            <div>
              <p className="eyebrow">{sponsorsSection.emptyEyebrow}</p>
              <p className="mt-1 font-display text-3xl uppercase text-chalk sm:text-4xl">
                {sponsorsSection.emptyTitleWhite}{" "}
                <span className="text-gold-gradient">{sponsorsSection.emptyTitleGold}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={club.social.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost px-5 py-2.5 text-sm"
              >
                <WhatsappIcon className="h-4 w-4 text-gold" />
                {sponsorsSection.ctaLabel}
              </a>
              <Link
                href="/iletisim"
                className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-gold hover:underline"
              >
                İletişim →
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
