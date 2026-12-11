import Image from "next/image";
import { club as defaultClub, PRE_REGISTER_QR_FILE } from "@/content/site";
import { findQrImage } from "@/lib/qr";
import { getSiteContent } from "@/lib/site-store";
import { buildMetadata } from "@/lib/seo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PreRegisterButton } from "@/components/ui/PreRegisterButton";
import { Reveal } from "@/components/ui/Reveal";
import { PreRegisterSteps } from "@/sections/PreRegisterSteps";
import { PhoneIcon, WhatsappIcon } from "@/components/ui/Icons";

export const metadata = buildMetadata({
  title: "Ön Kayıt",
  description: `${defaultClub.name} futbol akademisi online ön kayıt süreci, Spor Akademik form bağlantısı ve QR kodu.`,
  path: "/on-kayit",
});

export default async function PreRegisterPage() {
  const { club, preRegisterUrl, qrImageUrl, preRegisterFaq } = await getSiteContent();
  const qrSrc = qrImageUrl.trim() || findQrImage();

  return (
    <div className="pt-[var(--header-h)]">
      {/* Üst bölüm + QR */}
      <section className="section">
        <div className="container">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeading
                as="h1"
                index="01"
                eyebrow="Online Ön Kayıt · Spor Akademik"
                title={
                  <>
                    GELECEĞİN YILDIZI <span className="text-gold-gradient">BURADA BAŞLAR</span>
                  </>
                }
                className="mb-8"
              >
                5–14 yaş futbol akademisi ile U15, U17, U19 ve A Takım kategorilerimiz için ön kayıt formunu birkaç
                dakikada doldurabilirsin. Form, kulübümüzün kullandığı Spor Akademik sisteminde yeni sekmede açılır.
              </SectionHeading>

              <div className="flex flex-wrap items-center gap-4">
                <PreRegisterButton source="on-kayit-page" size="xl" magnetic>
                  Ön Kayıt Formuna Git
                </PreRegisterButton>
                <a
                  href={club.social.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost px-6 py-4"
                >
                  <WhatsappIcon className="h-5 w-5 text-gold" />
                  WhatsApp&apos;tan Sor
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-6 text-sm text-chalk/70">
                {club.contact.phones.map((p) => (
                  <a key={p.tel} href={`tel:${p.tel}`} className="inline-flex items-center gap-2 hover:text-gold-light">
                    <PhoneIcon className="h-4 w-4 text-gold" />
                    <span>
                      {p.display} <span className="text-chalk/45">({p.label})</span>
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* QR Kartı: beyaz zemin + yeterli boşluk (quiet zone) */}
            <Reveal delay={0.1} className="lg:col-span-5">
              <div className="card mx-auto max-w-md p-6 text-center sm:p-8">
                <p className="eyebrow mb-4">Kayıt Formu QR Kodu</p>

                <div className="mx-auto inline-flex items-center justify-center rounded-2xl bg-white p-6 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.75)]">
                  {qrSrc ? (
                    <Image
                      src={qrSrc}
                      alt={`${club.name} ön kayıt formu QR kodu`}
                      width={260}
                      height={260}
                      priority
                      className="h-56 w-56 object-contain sm:h-64 sm:w-64"
                    />
                  ) : (
                    <div className="flex h-56 w-56 flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-5 text-neutral-700 sm:h-64 sm:w-64">
                      <span className="font-display text-2xl uppercase text-neutral-900">QR Görseli Bekleniyor</span>
                      <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                        Ön kayıt QR görselini <code className="rounded bg-neutral-200 px-1 py-0.5 font-mono">public/{PRE_REGISTER_QR_FILE}</code>{" "}
                        yoluna koyduğunuzda burada otomatik görünür.
                      </p>
                    </div>
                  )}
                </div>

                <p className="mt-5 font-condensed text-lg font-bold uppercase tracking-wider text-chalk">
                  Telefonunla okut, formu hemen aç
                </p>
                <p className="mt-2 break-all rounded-lg border border-chalk/10 bg-night/70 px-3 py-2 font-mono text-xs text-gold-light">
                  <a href={preRegisterUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {preRegisterUrl}
                  </a>
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Kayıt adımları */}
      <section className="section border-t border-chalk/10">
        <div className="container">
          <SectionHeading index="02" eyebrow="Nasıl İşler?" title="4 ADIMDA KAYIT" />
          <PreRegisterSteps />
        </div>
      </section>

      {/* Sık sorulanlar */}
      <section className="section border-t border-chalk/10">
        <div className="container max-w-4xl">
          <SectionHeading index="03" eyebrow="Merak Edilenler" title="SIK SORULANLAR" align="center" />
          <div className="space-y-4">
            {preRegisterFaq.map((item) => (
              <Reveal key={item.q} className="card p-6">
                <h3 className="text-2xl text-gold-light">{item.q}</h3>
                <p className="mt-2 text-chalk/75">{item.a}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
