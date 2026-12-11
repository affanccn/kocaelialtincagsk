"use client";

import type { SiteContent } from "@/lib/site-content";
import { CloseIcon } from "@/components/ui/Icons";
import { ImageField } from "./ImageField";
import { inputCls, labelCls } from "./panel-utils";

export function GeneralSettingsTab({
  site,
  onChange,
}: {
  site: SiteContent;
  onChange: (updater: (prev: SiteContent) => SiteContent) => void;
}) {
  const updateClub = (patch: Partial<SiteContent["club"]>) =>
    onChange((prev) => ({ ...prev, club: { ...prev.club, ...patch } }));

  const updateContact = (patch: Partial<SiteContent["club"]["contact"]>) =>
    onChange((prev) => ({
      ...prev,
      club: { ...prev.club, contact: { ...prev.club.contact, ...patch } },
    }));

  const updateSocial = (patch: Partial<SiteContent["club"]["social"]>) =>
    onChange((prev) => ({
      ...prev,
      club: { ...prev.club, social: { ...prev.club.social, ...patch } },
    }));

  return (
    <div className="space-y-8">
      {/* Marka & Kulüp Kimliği */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div>
          <p className="eyebrow">Marka &amp; Kimlik</p>
          <h2 className="mt-1 text-3xl">KULÜP BİLGİLERİ</h2>
        </div>

        <ImageField
          label="Kulüp Logosu"
          value={site.logoUrl}
          onChange={(url) => onChange((prev) => ({ ...prev, logoUrl: url || "/logo.png" }))}
          folder="brand"
          preserveAlpha
          allowClear={false}
          hint="Header, footer, yükleme ekranı ve kadro kurucuda kullanılır."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Kulüp Adı</label>
            <input
              type="text"
              value={site.club.name}
              onChange={(e) => updateClub({ name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Kısa Ad</label>
            <input
              type="text"
              value={site.club.shortName}
              onChange={(e) => updateClub({ shortName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>TFF Resmî Tescilli Adı</label>
            <input
              type="text"
              value={site.club.officialName}
              onChange={(e) => updateClub({ officialName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Kulüp Başkanı Adı</label>
            <input
              type="text"
              value={site.club.president}
              onChange={(e) => updateClub({ president: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Kuruluş Yılı (İsteğe Bağlı)</label>
            <input
              type="number"
              placeholder="Örn. 1989"
              value={site.club.foundedYear ?? ""}
              onChange={(e) =>
                updateClub({
                  foundedYear: e.target.value.trim() ? Number(e.target.value) : null,
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>TFF Kulüp Kodu</label>
            <input
              type="text"
              value={site.club.tffClubCode}
              onChange={(e) => updateClub({ tffClubCode: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>TFF Sayfa Linki</label>
            <input
              type="url"
              value={site.club.tffUrl}
              onChange={(e) => updateClub({ tffUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>İlçe</label>
            <input
              type="text"
              value={site.club.district}
              onChange={(e) => {
                updateClub({ district: e.target.value });
                updateContact({ addressLocality: e.target.value });
              }}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Şehir</label>
            <input
              type="text"
              value={site.club.city}
              onChange={(e) => {
                updateClub({ city: e.target.value });
                updateContact({ addressRegion: e.target.value });
              }}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Slogan</label>
            <input
              type="text"
              value={site.club.slogan}
              onChange={(e) => updateClub({ slogan: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Kısa Tanıtım (Footer &amp; Alt Başlık)</label>
            <input
              type="text"
              value={site.club.tagline}
              onChange={(e) => updateClub({ tagline: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Ana Tanıtım Metni</label>
            <textarea
              rows={3}
              value={site.club.description}
              onChange={(e) => updateClub({ description: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* Ön Kayıt Linki & QR */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div>
          <p className="eyebrow">Spor Akademik</p>
          <h2 className="mt-1 text-3xl">ÖN KAYIT &amp; QR KODU</h2>
        </div>

        <div>
          <label className={labelCls}>Ön Kayıt Formu Linki (Tüm Butonlar Buraya Gider)</label>
          <input
            type="url"
            value={site.preRegisterUrl}
            onChange={(e) => onChange((prev) => ({ ...prev, preRegisterUrl: e.target.value }))}
            className={inputCls}
          />
        </div>

        <ImageField
          label="Ön Kayıt QR Kodu Görseli"
          value={site.qrImageUrl || "/kayit-formu-qr.png"}
          onChange={(url) => onChange((prev) => ({ ...prev, qrImageUrl: url }))}
          folder="brand"
          preserveAlpha
          hint="Yeni bir QR görseli yüklerseniz /on-kayit sayfasında anında güncellenir."
        />
      </div>

      {/* İletişim, Adres & Harita */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div>
          <p className="eyebrow">İletişim &amp; Konum</p>
          <h2 className="mt-1 text-3xl">TESİS ADRESİ, TELEFON &amp; HARİTA</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Antrenman / Tesis Adresi (Ana Adres)</label>
            <input
              type="text"
              value={site.club.contact.address}
              onChange={(e) => updateContact({ address: e.target.value, facilityName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Resmî Kulüp Adresi (İkinci Satır)</label>
            <input
              type="text"
              value={site.club.contact.officialAddress}
              onChange={(e) => updateContact({ officialAddress: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Google Harita Arama Sorgusu (Harita Pin&apos;i)</label>
            <input
              type="text"
              value={site.club.contact.mapQuery}
              onChange={(e) => updateContact({ mapQuery: e.target.value })}
              placeholder="Örn. Pelitli Stadı Gebze Kocaeli"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>E-posta</label>
            <input
              type="email"
              value={site.club.contact.email}
              onChange={(e) => updateContact({ email: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>WhatsApp Linki</label>
            <input
              type="url"
              value={site.club.social.whatsapp}
              onChange={(e) => updateSocial({ whatsapp: e.target.value })}
              placeholder="https://wa.me/905424106969"
              className={inputCls}
            />
          </div>
        </div>

        {/* Telefon Numaraları */}
        <div>
          <div className="flex items-center justify-between">
            <span className={labelCls}>Telefon Numaraları</span>
            <button
              type="button"
              onClick={() =>
                updateContact({
                  phones: [
                    ...site.club.contact.phones,
                    { label: "İletişim", display: "05XX XXX XX XX", tel: "+905" },
                  ],
                })
              }
              className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
            >
              + Numara Ekle
            </button>
          </div>
          <div className="mt-2 space-y-2.5">
            {site.club.contact.phones.map((p, idx) => (
              <div
                key={idx}
                className="grid gap-2 rounded-xl border border-chalk/10 bg-night/55 p-3 sm:grid-cols-[1fr_1fr_1fr_36px]"
              >
                <input
                  type="text"
                  placeholder="Etiket (Kulüp Hattı)"
                  value={p.label}
                  onChange={(e) => {
                    const next = [...site.club.contact.phones];
                    next[idx] = { ...p, label: e.target.value };
                    updateContact({ phones: next });
                  }}
                  className={inputCls}
                />
                <input
                  type="text"
                  placeholder="Görünür No (0542 410 69 69)"
                  value={p.display}
                  onChange={(e) => {
                    const display = e.target.value;
                    const digits = display.replace(/\D/g, "");
                    const autoTel = digits.startsWith("0")
                      ? `+9${digits}`
                      : digits.startsWith("90")
                        ? `+${digits}`
                        : p.tel;
                    const next = [...site.club.contact.phones];
                    next[idx] = { ...p, display, tel: autoTel };
                    updateContact({ phones: next });
                  }}
                  className={inputCls}
                />
                <input
                  type="text"
                  placeholder="Arama Kodu (+905424106969)"
                  value={p.tel}
                  onChange={(e) => {
                    const next = [...site.club.contact.phones];
                    next[idx] = { ...p, tel: e.target.value };
                    updateContact({ phones: next });
                  }}
                  className={inputCls}
                />
                {site.club.contact.phones.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateContact({
                        phones: site.club.contact.phones.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label="Numarayı sil"
                    className="mt-1.5 grid h-10 w-9 place-items-center rounded-lg border border-red-400/30 text-red-300 hover:bg-red-500/20"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sosyal Medya */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div>
          <p className="eyebrow">Hesaplar</p>
          <h2 className="mt-1 text-3xl">SOSYAL MEDYA</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Instagram Kullanıcı Adı (@ olmadan)</label>
            <input
              type="text"
              value={site.club.social.instagram.handle}
              onChange={(e) => {
                const handle = e.target.value.replace(/^@/, "").trim();
                updateSocial({
                  instagram: {
                    handle,
                    url: handle ? `https://www.instagram.com/${handle}/` : site.club.social.instagram.url,
                  },
                });
              }}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Instagram Profil Linki</label>
            <input
              type="url"
              value={site.club.social.instagram.url}
              onChange={(e) =>
                updateSocial({
                  instagram: { ...site.club.social.instagram, url: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Facebook Linki (Boşsa gizlenir)</label>
            <input
              type="url"
              value={site.club.social.facebook}
              onChange={(e) => updateSocial({ facebook: e.target.value })}
              placeholder="https://facebook.com/..."
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>YouTube Linki (Boşsa gizlenir)</label>
            <input
              type="url"
              value={site.club.social.youtube}
              onChange={(e) => updateSocial({ youtube: e.target.value })}
              placeholder="https://youtube.com/..."
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>TikTok Hesabı (Boşsa gizlenir)</label>
            <input
              type="text"
              value={site.club.social.tiktok ?? ""}
              onChange={(e) => {
                const raw = e.target.value.trim();
                // Sadece kullanıcı adı yazılırsa (@altincag veya altincag) linke çevir
                const tiktok =
                  raw && !/^https?:\/\//i.test(raw) && !raw.includes("tiktok.com")
                    ? `https://www.tiktok.com/@${raw.replace(/^@/, "")}`
                    : raw;
                updateSocial({ tiktok });
              }}
              placeholder="@kullaniciadi veya https://www.tiktok.com/@..."
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>X / Twitter Linki (Boşsa gizlenir)</label>
            <input
              type="url"
              value={site.club.social.x}
              onChange={(e) => updateSocial({ x: e.target.value })}
              placeholder="https://x.com/..."
              className={inputCls}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
