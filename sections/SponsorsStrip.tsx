import Link from "next/link";
import { club } from "@/content/site";
import { WhatsappIcon } from "@/components/ui/Icons";

/** Sponsor alanı: şık tek kart/şerit + sponsorluk iletişim bağlantısı. */
export function SponsorsStrip() {
  return (
    <section aria-label="Sponsorlar" className="border-y border-chalk/10 bg-pitch-950/80 py-10">
      <div className="container">
        <div className="card flex flex-col items-center justify-between gap-5 px-6 py-7 text-center sm:flex-row sm:px-8 sm:text-left">
          <div>
            <p className="eyebrow">Destekçilerimiz</p>
            <p className="mt-1 font-display text-3xl uppercase text-chalk sm:text-4xl">
              Sponsorlarımız <span className="text-gold-gradient">Yakında</span>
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
              Sponsor olmak için bize ulaşın
            </a>
            <Link
              href="/iletisim"
              className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-gold hover:underline"
            >
              İletişim →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
