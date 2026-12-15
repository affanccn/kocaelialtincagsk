"use client";

import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { PreRegisterButton } from "@/components/ui/PreRegisterButton";
import { InstagramIcon, MailIcon, PhoneIcon, PinIcon, TiktokIcon, WhatsappIcon } from "@/components/ui/Icons";

export function ContactStrip({ isFullPage = false }: { isFullPage?: boolean }) {
  const { club } = useSiteContent();
  const { contact, social } = club;
  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(contact.mapQuery)}&output=embed`;

  return (
    <section aria-labelledby="iletisim-baslik" className="section border-t border-chalk/10">
      <div className="container">
        <SectionHeading
          as={isFullPage ? "h1" : "h2"}
          index={isFullPage ? "01" : "07"}
          eyebrow="İletişim"
          title={
            <span id="iletisim-baslik">
              SAHADA <span className="text-gold-gradient">BULUŞALIM</span>
            </span>
          }
        >
          Akademi kayıtları, deneme antrenmanları veya kulüp hakkında sorularınız için bize ulaşın.
        </SectionHeading>

        <div className="grid gap-8 lg:grid-cols-12">
          <Reveal className="card flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
            <ul className="space-y-6">
              <li className="flex gap-4">
                <PinIcon className="mt-1 h-6 w-6 shrink-0 text-gold" />
                <div>
                  <p className="eyebrow">Antrenman &amp; Tesis Adresi</p>
                  <p className="mt-1 text-chalk/90">
                    {contact.address}, {contact.addressLocality} / {contact.addressRegion}
                  </p>
                  <p className="mt-2 text-xs text-chalk/55">
                    <span className="font-semibold text-chalk/75">Resmî Kulüp Adresi:</span> {contact.officialAddress}
                  </p>
                </div>
              </li>

              <li className="flex gap-4">
                <PhoneIcon className="mt-1 h-6 w-6 shrink-0 text-gold" />
                <div>
                  <p className="eyebrow">Telefon</p>
                  <div className="mt-1 space-y-1">
                    {contact.phones.map((p) => (
                      <p key={p.tel}>
                        <a href={`tel:${p.tel}`} className="text-lg font-semibold text-chalk hover:text-gold-light">
                          {p.display}
                        </a>{" "}
                        <span className="text-sm text-chalk/55">· {p.label}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </li>

              <li className="flex gap-4">
                <MailIcon className="mt-1 h-6 w-6 shrink-0 text-gold" />
                <div>
                  <p className="eyebrow">E-posta</p>
                  <a href={`mailto:${contact.email}`} className="mt-1 block break-all text-chalk/85 hover:text-gold-light">
                    {contact.email}
                  </a>
                </div>
              </li>

              <li className="flex gap-4">
                <InstagramIcon className="mt-1 h-6 w-6 shrink-0 text-gold" />
                <div>
                  <p className="eyebrow">Sosyal Medya</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <a
                      href={social.instagram.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-chalk/20 px-4 py-1.5 text-sm text-chalk hover:border-gold hover:text-gold-light"
                    >
                      Instagram (@{social.instagram.handle})
                    </a>
                    <a
                      href={social.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-chalk/20 px-4 py-1.5 text-sm text-chalk hover:border-gold hover:text-gold-light"
                    >
                      <WhatsappIcon className="h-4 w-4 text-gold" />
                      WhatsApp
                    </a>
                    <a
                      href={club.tffUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-chalk/20 px-4 py-1.5 text-sm text-chalk hover:border-gold hover:text-gold-light"
                    >
                      TFF Sayfası
                    </a>
                    {social.tiktok && (
                      <a
                        href={social.tiktok}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-chalk/20 px-4 py-1.5 text-sm text-chalk hover:border-gold hover:text-gold-light"
                      >
                        <TiktokIcon className="h-4 w-4 text-gold" />
                        TikTok
                      </a>
                    )}
                    {social.facebook && (
                      <a
                        href={social.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-chalk/20 px-4 py-1.5 text-sm text-chalk hover:border-gold hover:text-gold-light"
                      >
                        Facebook
                      </a>
                    )}
                    {social.youtube && (
                      <a
                        href={social.youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-chalk/20 px-4 py-1.5 text-sm text-chalk hover:border-gold hover:text-gold-light"
                      >
                        YouTube
                      </a>
                    )}
                    {social.x && (
                      <a
                        href={social.x}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-chalk/20 px-4 py-1.5 text-sm text-chalk hover:border-gold hover:text-gold-light"
                      >
                        X (Twitter)
                      </a>
                    )}
                  </div>
                </div>
              </li>
            </ul>

            <div className="mt-8 border-t border-chalk/10 pt-6">
              <PreRegisterButton source="contact" className="w-full">
                Online Ön Kayıt Yap
              </PreRegisterButton>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="overflow-hidden rounded-2xl border border-chalk/10 bg-pitch-950 lg:col-span-7">
            <iframe
              title={`${club.name} konum haritası`}
              src={mapUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[360px] w-full grayscale-[0.3] contrast-[1.05] lg:h-full lg:min-h-[460px]"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
