"use client";

import { usePathname } from "next/navigation";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { PreRegisterButton } from "@/components/ui/PreRegisterButton";
import { BallIcon } from "@/components/ui/BallIcon";
import { WhatsappIcon } from "@/components/ui/Icons";

/** Mobilde ekranın altında sabit ön kayıt butonu + sağ üstünde çakışmayan küçük WhatsApp butonu. */
export function MobileStickyCTA() {
  const { club } = useSiteContent();
  const pathname = usePathname();
  if (pathname?.startsWith("/panel")) return null;
  return (
    <>
      {/* Sağ altta, sticky CTA'nın hemen üstünde küçük WhatsApp butonu */}
      <a
        href={club.social.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp ile iletişime geç"
        className="fixed bottom-[calc(5.2rem+env(safe-area-inset-bottom))] right-4 z-40 grid h-12 w-12 place-items-center rounded-full border border-gold/45 bg-pitch-800 text-gold-light shadow-[0_8px_28px_rgba(0,0,0,0.65)] transition-transform active:scale-95 md:hidden"
      >
        <WhatsappIcon className="h-6 w-6" />
      </a>

      <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night via-night/80 to-transparent" />
        <PreRegisterButton
          source={pathname === "/on-kayit" ? "on-kayit-page" : "mobile-sticky"}
          size="lg"
          className="relative w-full"
        >
          <BallIcon className="h-6 w-6" />
          Ön Kayıt Yap
        </PreRegisterButton>
      </div>
    </>
  );
}
