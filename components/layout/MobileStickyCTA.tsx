"use client";

import { usePathname } from "next/navigation";
import { PreRegisterButton } from "@/components/ui/PreRegisterButton";
import { BallIcon } from "@/components/ui/BallIcon";

/** Mobilde ekranın altında sabit duran ön kayıt butonu. */
export function MobileStickyCTA() {
  const pathname = usePathname();
  return (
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
  );
}
