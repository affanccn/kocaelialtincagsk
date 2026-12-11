"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { trackPreRegister, type PreRegisterSource } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { Magnetic } from "./Magnetic";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "target" | "rel"> & {
  /** Analitik için tıklamanın geldiği yer */
  source: PreRegisterSource;
  variant?: "gold" | "ghost" | "unstyled";
  size?: "sm" | "md" | "lg" | "xl";
  magnetic?: boolean;
  children?: ReactNode;
  showArrow?: boolean;
};

const sizes = {
  sm: "px-4 py-2 text-sm",
  md: "px-5 py-3 text-sm sm:px-6 sm:text-base",
  lg: "px-6 py-3.5 text-base sm:px-8 sm:py-4 sm:text-lg",
  xl: "px-6 py-4 text-lg sm:px-10 sm:py-5 sm:text-xl md:text-2xl",
};

/**
 * Sitedeki TÜM ön kayıt bağlantıları bu bileşeni kullanır.
 * Link content/site.ts > PRE_REGISTER_URL; analitik lib/analytics.ts > trackPreRegister.
 */
export function PreRegisterButton({
  source,
  variant = "gold",
  size = "md",
  magnetic = false,
  showArrow = true,
  className,
  children = "Ön Kayıt",
  onClick,
  ...rest
}: Props) {
  const { preRegisterUrl } = useSiteContent();
  const link = (
    <a
      {...rest}
      href={preRegisterUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="grow"
      onClick={(e) => {
        trackPreRegister(source);
        onClick?.(e);
      }}
      className={cn(
        variant === "gold" && "btn-gold",
        variant === "ghost" && "btn-ghost",
        variant !== "unstyled" && sizes[size],
        "group",
        className,
      )}
    >
      {children}
      {showArrow && (
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="h-[1.1em] w-[1.1em] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <span className="sr-only"> (yeni sekmede açılır)</span>
    </a>
  );
  return magnetic ? <Magnetic>{link}</Magnetic> : link;
}
