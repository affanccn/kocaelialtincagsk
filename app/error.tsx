"use client";

import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="flex min-h-[80vh] flex-col items-center justify-center px-6 pt-[var(--header-h)] text-center">
      <Logo size={88} className="shadow-[0_0_50px_rgb(var(--c-gold)/0.3)]" />
      <p className="eyebrow mt-6">Beklenmeyen Bir Hata Oluştu</p>
      <h1 className="mt-3 text-5xl sm:text-7xl">OYUN KISA SÜRELİĞİNE DURDU</h1>
      <p className="mt-4 max-w-md text-chalk/70">
        Sayfa yüklenirken geçici bir sorun yaşandı. Tekrar deneyebilir ya da ana sayfaya dönebilirsiniz.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn-gold">
          Tekrar Dene
        </button>
        <Link href="/" className="btn-ghost">
          Ana Sayfaya Dön
        </Link>
      </div>
    </section>
  );
}
