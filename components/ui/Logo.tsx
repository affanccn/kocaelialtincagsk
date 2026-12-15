"use client";

import Image from "@/components/ui/SafeImage";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { cn } from "@/lib/utils";

/** Kulüp logosu: panelden değiştirilirse yeni görseli, yoksa /logo.png'yi kullanır. */
export function Logo({ size = 48, className, priority }: { size?: number; className?: string; priority?: boolean }) {
  const { logoUrl, club } = useSiteContent();
  return (
    <Image
      src={logoUrl || "/logo.png"}
      alt={`${club.name} logosu`}
      width={size}
      height={size}
      priority={priority}
      className={cn("select-none rounded-full object-cover", className)}
    />
  );
}
