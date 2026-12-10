import { BallIcon } from "@/components/ui/BallIcon";
import { Logo } from "@/components/ui/Logo";

/**
 * İlk yükleme ekranı: logo + zıplayan top.
 * Tamamen CSS ile çalışır ve ~2 sn sonra kendiliğinden kaybolur (JS beklemez,
 * LCP'yi bloklamaz). Hareket azaltma açıksa hiç gösterilmez.
 */
export function Loader() {
  return (
    <div className="site-loader" aria-hidden>
      <div className="flex flex-col items-center">
        <Logo size={112} priority className="shadow-[0_0_60px_rgb(var(--c-gold)/0.35)]" />
        <div className="relative mt-10 flex h-16 flex-col items-center justify-end">
          <BallIcon className="site-loader__ball h-9 w-9" />
          <span className="site-loader__shadow mt-1 h-1.5 w-8 rounded-full bg-black" />
        </div>
        <p className="mt-4 font-condensed text-xs font-semibold uppercase tracking-[0.4em] text-gold/80">Isınma turu…</p>
      </div>
    </div>
  );
}
