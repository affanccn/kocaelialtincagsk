import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

/** Dergi tarzı bölüm başlığı: numara + üst başlık + dev başlık. */
export function SectionHeading({
  index,
  eyebrow,
  title,
  children,
  align = "left",
  className,
  as: Tag = "h2",
}: {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <Reveal className={cn("mb-12 md:mb-16", align === "center" && "mx-auto text-center", className)}>
      <div className={cn("mb-4 flex items-center gap-4", align === "center" && "justify-center")}>
        {index && <span className="font-display text-lg text-gold/70">{index}</span>}
        <span className="h-px w-10 bg-gold/60" aria-hidden />
        <p className="eyebrow">{eyebrow}</p>
      </div>
      <Tag className="break-words text-4xl sm:text-6xl md:text-7xl lg:text-8xl">{title}</Tag>
      {children && (
        <div className={cn("mt-4 max-w-2xl text-base text-chalk/70 sm:mt-6 sm:text-lg", align === "center" && "mx-auto")}>{children}</div>
      )}
    </Reveal>
  );
}
