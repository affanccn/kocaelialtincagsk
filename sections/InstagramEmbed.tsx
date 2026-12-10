"use client";

import { useEffect, useState } from "react";
import { club } from "@/content/site";
import { Logo } from "@/components/ui/Logo";
import { InstagramIcon } from "@/components/ui/Icons";

/**
 * Instagram embed yüklenmezse veya tarayıcı/Instagram tarafından engellenirse
 * şık kulüp yedek görünümüne geçer.
 */
export function InstagramEmbed() {
  const ig = club.social.instagram;
  const embedUrl = `https://www.instagram.com/${ig.handle}/embed/`;
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setLoaded((isLoaded) => {
        if (!isLoaded) setFailed(true);
        return isLoaded;
      });
    }, 6500);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="card overflow-hidden border-gold/25 bg-pitch-950/95 p-3 shadow-[0_25px_70px_-20px_rgba(0,0,0,0.9)] sm:p-4">
      <div className="mb-3 flex items-center justify-between px-2">
        <span className="inline-flex items-center gap-2 font-condensed text-xs font-bold uppercase tracking-[0.22em] text-gold-light">
          <InstagramIcon className="h-4 w-4" />@{ig.handle}
        </span>
        <a
          href={ig.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-condensed text-xs uppercase tracking-[0.18em] text-chalk/60 hover:text-gold-light"
        >
          Instagram&apos;da Aç ↗
        </a>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-chalk/10 bg-night">
        {failed ? (
          <div className="grass-stripes flex min-h-[380px] flex-col items-center justify-center px-6 py-12 text-center sm:min-h-[440px]">
            <Logo size={96} className="shadow-[0_0_50px_rgb(var(--c-gold)/0.35)]" />
            <p className="mt-5 font-display text-3xl uppercase text-gold-light sm:text-4xl">@{ig.handle}</p>
            <p className="mt-2 max-w-sm text-sm text-chalk/75">
              Antrenman kareleri, maç günleri ve akademi duyurularını Instagram hesabımızdan takip edebilirsiniz.
            </p>
            <a href={ig.url} target="_blank" rel="noopener noreferrer" className="btn-gold mt-6">
              <InstagramIcon className="h-5 w-5" />
              Instagram&apos;da Aç
            </a>
          </div>
        ) : (
          <iframe
            title={`@${ig.handle} Instagram gönderileri`}
            src={embedUrl}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            style={{ colorScheme: "dark" }}
            className="h-[460px] w-full border-0 brightness-[0.9] contrast-[1.04] sm:h-[520px]"
          />
        )}
      </div>
    </div>
  );
}
