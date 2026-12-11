import Link from "next/link";
import Image from "next/image";
import { getSiteContent } from "@/lib/site-store";
import { BallIcon } from "@/components/ui/BallIcon";
import { WhatsappIcon } from "@/components/ui/Icons";

/**
 * Sponsor alanı: Yukarıdaki altın bant gibi sonsuz kayan şerit (marquee).
 * - Sponsor eklenmemişse: panelden düzenlenebilen "Sponsorlarımız Burada Yer Alacak..." metinleri döner.
 * - Panelden sponsor eklendiğinde: eklenen sponsorların logoları ve adları dönmeye başlar.
 */
export async function SponsorsStrip() {
  const { club, sponsorsSection } = await getSiteContent();
  const hasSponsors = sponsorsSection.items.length > 0;

  // Marquee'nin kesintisiz dönmesi için az sayıda eleman varsa çoğalt
  const sponsorItems = hasSponsors
    ? Array.from({ length: Math.max(1, Math.ceil(6 / sponsorsSection.items.length)) }, () => sponsorsSection.items).flat()
    : [];

  const textItems = !hasSponsors
    ? (sponsorsSection.marqueeTexts?.length
        ? sponsorsSection.marqueeTexts
        : ["Sponsorlarımız Burada Yer Alacak", "Kulübümüze Destek Olun", "Sponsorluk İçin Bize Ulaşın"])
    : [];

  const renderRow = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {hasSponsors
        ? sponsorItems.map((sp, i) => {
            const content = (
              <span className="inline-flex items-center gap-4 px-7">
                {sp.logo && (
                  <span className="relative inline-block h-10 w-24 shrink-0 rounded-lg bg-white/90 p-1.5 shadow-sm md:h-12 md:w-28">
                    <Image src={sp.logo} alt={sp.name} fill sizes="112px" className="object-contain p-1" />
                  </span>
                )}
                <span className="whitespace-nowrap font-display text-3xl uppercase text-night md:text-5xl">
                  {sp.name}
                </span>
              </span>
            );
            return (
              <li key={`${sp.id}-${i}`} className="flex items-center">
                {sp.url ? (
                  <a
                    href={sp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={hidden ? -1 : undefined}
                    className="transition-opacity hover:opacity-80"
                  >
                    {content}
                  </a>
                ) : (
                  content
                )}
                <BallIcon className="h-7 w-7 shrink-0 md:h-9 md:w-9" />
              </li>
            );
          })
        : textItems.map((txt, i) => (
            <li key={`${txt}-${i}`} className="flex items-center">
              <span className="whitespace-nowrap px-6 font-display text-3xl uppercase text-night md:text-5xl">
                {txt}
              </span>
              <BallIcon className="h-7 w-7 shrink-0 md:h-9 md:w-9" />
            </li>
          ))}
    </ul>
  );

  return (
    <section aria-label="Sponsorlar" className="border-y border-gold/30 bg-pitch-950">
      {/* Yukarıdaki sarı/altın bant gibi dönen şerit */}
      <div className="relative flex overflow-hidden bg-gold py-4 md:py-5">
        <div
          className="flex w-max animate-marquee motion-reduce:animate-none"
          style={{ ["--marquee-duration" as string]: "30s" }}
        >
          {renderRow(false)}
          {renderRow(true)}
        </div>
      </div>

      {/* Alt bilgi ve sponsorluk başvuru bağlantısı */}
      <div className="container flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs">
        <span className="font-condensed font-semibold uppercase tracking-[0.22em] text-gold-light">
          {sponsorsSection.emptyEyebrow}
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={club.social.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-condensed font-bold uppercase tracking-[0.18em] text-chalk hover:text-gold-light"
          >
            <WhatsappIcon className="h-4 w-4 text-gold" />
            {sponsorsSection.ctaLabel}
          </a>
          <Link
            href="/iletisim"
            className="font-condensed font-bold uppercase tracking-[0.18em] text-gold hover:underline"
          >
            İletişim →
          </Link>
        </div>
      </div>
    </section>
  );
}
