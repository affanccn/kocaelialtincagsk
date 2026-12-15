"use client";

import Link from "next/link";
import { navigation } from "@/content/site";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { Logo } from "@/components/ui/Logo";
import { PreRegisterButton } from "@/components/ui/PreRegisterButton";
import { InstagramIcon, PhoneIcon, MailIcon, PinIcon, TiktokIcon } from "@/components/ui/Icons";

export function Footer() {
  const { club } = useSiteContent();
  const year = new Date().getFullYear();
  const { contact, social } = club;
  return (
    <footer className="relative overflow-hidden border-t border-chalk/10 bg-pitch-950 pb-28 pt-20 md:pb-10">
      <div className="container relative grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-4">
            <Logo size={72} />
            <div>
              <p className="font-display text-3xl uppercase leading-none">Altınçağ</p>
              <p className="font-condensed text-xs font-semibold uppercase tracking-[0.3em] text-gold">
                Spor Kulübü · {club.city}
              </p>
            </div>
          </div>
          <p className="mt-6 max-w-md text-chalk/60">{club.tagline}</p>
          <div className="mt-8">
            <PreRegisterButton source="footer">Ön Kayıt Yap</PreRegisterButton>
          </div>
        </div>

        <nav aria-label="Alt menü" className="md:col-span-3">
          <p className="eyebrow mb-5">Menü</p>
          <ul className="grid grid-cols-2 gap-y-3 md:grid-cols-1">
            {[
              { href: "/", label: "Ana Sayfa" },
              ...navigation,
              { href: "/on-kayit", label: "Ön Kayıt" },
              { href: "/gizlilik", label: "Gizlilik" },
            ].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-chalk/70 transition-colors hover:text-gold-light">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="eyebrow mb-5">İletişim</p>
          <ul className="space-y-4 text-chalk/70">
            <li className="flex gap-3">
              <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div>
                <p>
                  {contact.address}, {contact.addressLocality} / {contact.addressRegion}
                </p>
                <p className="mt-1 text-xs text-chalk/50">
                  Resmî Kulüp Adresi: {contact.officialAddress}
                </p>
              </div>
            </li>
            {contact.phones.map((p) => (
              <li key={p.tel} className="flex gap-3">
                <PhoneIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <a href={`tel:${p.tel}`} className="hover:text-gold-light">
                  {p.display} <span className="text-chalk/65">· {p.label}</span>
                </a>
              </li>
            ))}
            <li className="flex gap-3">
              <MailIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <a href={`mailto:${contact.email}`} className="break-all hover:text-gold-light">
                {contact.email}
              </a>
            </li>
            <li className="flex gap-3">
              <InstagramIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <a href={social.instagram.url} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">
                @{social.instagram.handle}
              </a>
            </li>
            {social.tiktok && (
              <li className="flex gap-3">
                <TiktokIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <a href={social.tiktok} target="_blank" rel="noopener noreferrer" className="break-all hover:text-gold-light">
                  {social.tiktok.match(/tiktok\.com\/(@[^/?#]+)/i)?.[1] ?? "TikTok"}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="container relative mt-16 flex flex-col gap-3 border-t border-chalk/10 pt-6 text-sm text-chalk/60 md:flex-row md:items-center md:justify-between">
        <p>
          © {year} {club.officialName}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/gizlilik" className="hover:text-gold-light">
            Gizlilik Politikası
          </Link>
          <span aria-hidden className="text-chalk/25">·</span>
          <a href={club.tffUrl} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">
            TFF Kulüp Kodu: {club.tffClubCode}
          </a>
        </div>
      </div>
    </footer>
  );
}
