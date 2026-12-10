import Link from "next/link";
import { BallIcon } from "@/components/ui/BallIcon";
import { PreRegisterButton } from "@/components/ui/PreRegisterButton";

export default function NotFound() {
  return (
    <section className="flex min-h-[80vh] flex-col items-center justify-center px-6 pt-[var(--header-h)] text-center">
      <BallIcon className="h-16 w-16 opacity-80" />
      <p className="eyebrow mt-6">404 · Top Auta Çıktı</p>
      <h1 className="mt-3 text-6xl sm:text-8xl">SAYFA BULUNAMADI</h1>
      <p className="mt-4 max-w-md text-chalk/70">Aradığın sayfa taşınmış ya da hiç olmamış olabilir. Oyuna ana sayfadan devam et.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-ghost">
          Ana Sayfaya Dön
        </Link>
        <PreRegisterButton source="footer">Ön Kayıt Yap</PreRegisterButton>
      </div>
    </section>
  );
}
