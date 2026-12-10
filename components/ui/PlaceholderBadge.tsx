import { SHOW_PLACEHOLDER_BADGES } from "@/content/site";
import { cn } from "@/lib/utils";

/** content/site.ts içinde placeholder: true olan veriler için küçük "örnek" etiketi. */
export function PlaceholderBadge({ show = true, className }: { show?: boolean; className?: string }) {
  if (!show || !SHOW_PLACEHOLDER_BADGES) return null;
  return (
    <span
      title="Örnek veri: content/site.ts dosyasından gerçek bilgiyle değiştirin"
      className={cn(
        "inline-flex items-center rounded-full border border-dashed border-gold/50 px-2 py-0.5 align-middle font-condensed text-[10px] font-semibold uppercase tracking-widest text-gold/80",
        className,
      )}
    >
      örnek
    </span>
  );
}
