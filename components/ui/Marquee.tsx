import { cn } from "@/lib/utils";
import { BallIcon } from "./BallIcon";

/** Sonsuz kayan şerit. İçerik iki kez basılır, CSS ile -50% kaydırılır. */
export function Marquee({
  items,
  className,
  reverse = false,
  duration = 30,
  variant = "gold",
}: {
  items: string[];
  className?: string;
  reverse?: boolean;
  duration?: number;
  variant?: "gold" | "outline";
}) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="flex items-center">
          <span
            className={cn(
              "whitespace-nowrap px-6 font-display text-4xl uppercase md:text-6xl",
              variant === "gold" ? "text-night" : "text-outline",
            )}
          >
            {item}
          </span>
          <BallIcon className="h-7 w-7 shrink-0 md:h-10 md:w-10" />
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className={cn(
        "relative flex overflow-hidden py-4 md:py-5",
        variant === "gold" ? "bg-gold" : "border-y border-chalk/10 bg-night",
        className,
      )}
    >
      <div
        className="flex w-max animate-marquee motion-reduce:animate-none"
        style={{ ["--marquee-duration" as string]: `${duration}s`, animationDirection: reverse ? "reverse" : "normal" }}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
