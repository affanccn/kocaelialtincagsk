import Image from "next/image";
import { club } from "@/content/site";
import { cn } from "@/lib/utils";

/** Kulüp logosu: public/logo.png (120×120). Daha yüksek çözünürlüklü logo gelirse aynı adla değiştirin. */
export function Logo({ size = 48, className, priority }: { size?: number; className?: string; priority?: boolean }) {
  return (
    <Image
      src="/logo.png"
      alt={`${club.name} logosu`}
      width={size}
      height={size}
      priority={priority}
      className={cn("select-none rounded-full", className)}
    />
  );
}
