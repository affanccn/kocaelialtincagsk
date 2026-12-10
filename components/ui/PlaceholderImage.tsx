import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

/**
 * Gerçek fotoğraf yokken kullanılan logo tabanlı şık yer tutucu.
 */
export function PlaceholderImage({
  label,
  className,
  variant = 0,
}: {
  label?: string;
  className?: string;
  variant?: number;
}) {
  const angles = [135, 200, 25, 300];
  const angle = angles[variant % angles.length];
  return (
    <div
      role="img"
      aria-label={label ? `Altınçağ SK — ${label}` : "Altınçağ SK"}
      className={cn("relative isolate overflow-hidden bg-pitch-900", className)}
      style={{
        backgroundImage: `linear-gradient(${angle}deg, rgb(var(--c-pitch-800)) 0%, rgb(var(--c-pitch-950)) 70%), repeating-linear-gradient(90deg, rgb(255 255 255 / 0.03) 0 24px, transparent 24px 48px)`,
        backgroundBlendMode: "overlay",
      }}
    >
      <svg aria-hidden viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full opacity-[0.12]">
        <g fill="none" stroke="currentColor" strokeWidth="1.2" className="text-chalk">
          <circle cx="100" cy="100" r="34" />
          <line x1="0" y1="100" x2="200" y2="100" />
          <rect x="55" y="-1" width="90" height="38" />
          <rect x="55" y="163" width="90" height="38" />
        </g>
      </svg>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(var(--c-gold)/0.2),transparent_55%)]" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-2.5 text-center text-chalk/60">
          <Logo size={56} className="opacity-85 shadow-[0_0_24px_rgb(var(--c-gold)/0.25)]" />
          {label && <span className="font-condensed text-xs font-semibold uppercase tracking-[0.25em] text-gold-light/80">{label}</span>}
        </div>
      </div>
    </div>
  );
}
