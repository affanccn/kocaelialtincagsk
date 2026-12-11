"use client";

import type { SiteContent } from "@/lib/site-content";
import { CloseIcon } from "@/components/ui/Icons";
import { ImageField } from "./ImageField";
import { inputCls, labelCls } from "./panel-utils";

export function HomeAndClubTab({
  site,
  onChange,
}: {
  site: SiteContent;
  onChange: (updater: (prev: SiteContent) => SiteContent) => void;
}) {
  return (
    <div className="space-y-8">
      {/* HERO */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div>
          <p className="eyebrow">Ana Sayfa Giriş</p>
          <h2 className="mt-1 text-3xl">HERO SAHASI METİNLERİ</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Üst Rozet</label>
            <input
              type="text"
              value={site.hero.eyebrow}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, hero: { ...prev.hero, eyebrow: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Dev Başlık — Üst Satır (Altın)</label>
            <input
              type="text"
              value={site.hero.titleTop}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, hero: { ...prev.hero, titleTop: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Dev Başlık — Alt Satır (Beyaz)</label>
            <input
              type="text"
              value={site.hero.titleBottom}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, hero: { ...prev.hero, titleBottom: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Alt Açıklama</label>
            <textarea
              rows={2}
              value={site.hero.lead}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, hero: { ...prev.hero, lead: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Oyun İpucu Satırı</label>
            <input
              type="text"
              value={site.hero.hint}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, hero: { ...prev.hero, hint: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* KAYAN ŞERİT */}
      <div className="card space-y-4 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow">Marquee</p>
            <h2 className="mt-1 text-3xl">KAYAN ŞERİT YAZILARI</h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({ ...prev, marqueeItems: [...prev.marqueeItems, "Yeni Slogan"] }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Madde Ekle
          </button>
        </div>

        <div className="space-y-2">
          {site.marqueeItems.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={item}
                onChange={(e) =>
                  onChange((prev) => {
                    const next = [...prev.marqueeItems];
                    next[idx] = e.target.value;
                    return { ...prev, marqueeItems: next };
                  })
                }
                className={inputCls}
              />
              {site.marqueeItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      marqueeItems: prev.marqueeItems.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Sil"
                  className="mt-1.5 grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-red-400/30 text-red-300 hover:bg-red-500/20"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* İSTATİSTİK SAYAÇLARI */}
      <div className="card space-y-4 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow">Rakamlar</p>
            <h2 className="mt-1 text-3xl">İSTATİSTİK SAYAÇLARI</h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                stats: [...prev.stats, { label: "Yeni İstatistik", value: 10, suffix: "+" }],
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Sayaç Ekle
          </button>
        </div>

        <div className="space-y-3">
          {site.stats.map((st, idx) => (
            <div key={idx} className="rounded-xl border border-chalk/10 bg-night/55 p-3.5">
              <div className="grid gap-3 sm:grid-cols-[1.5fr_90px_80px_80px_1fr_36px]">
                <div>
                  <label className={labelCls}>Başlık</label>
                  <input
                    type="text"
                    value={st.label}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.stats];
                        next[idx] = { ...st, label: e.target.value };
                        return { ...prev, stats: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Sayı</label>
                  <input
                    type="number"
                    value={st.value}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.stats];
                        next[idx] = { ...st, value: Number(e.target.value) || 0 };
                        return { ...prev, stats: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Ön Ek</label>
                  <input
                    type="text"
                    placeholder="5–"
                    value={st.prefix ?? ""}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.stats];
                        next[idx] = { ...st, prefix: e.target.value };
                        return { ...prev, stats: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Son Ek</label>
                  <input
                    type="text"
                    placeholder="+"
                    value={st.suffix ?? ""}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.stats];
                        next[idx] = { ...st, suffix: e.target.value };
                        return { ...prev, stats: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Alt Not</label>
                  <input
                    type="text"
                    placeholder="Takım başına"
                    value={st.sublabel ?? ""}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.stats];
                        next[idx] = { ...st, sublabel: e.target.value };
                        return { ...prev, stats: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      stats: prev.stats.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Sayacı sil"
                  className="self-end grid h-10 w-9 place-items-center rounded-lg border border-red-400/30 text-red-300 hover:bg-red-500/20"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ÖN KAYIT ÇAĞRI BANDI */}
      <div className="card space-y-4 p-5 sm:p-7">
        <div>
          <p className="eyebrow">Çağrı Alanı</p>
          <h2 className="mt-1 text-3xl">ÖN KAYIT BANDI</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Üst Etiket</label>
            <input
              type="text"
              value={site.preRegisterBand.eyebrow}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  preRegisterBand: { ...prev.preRegisterBand, eyebrow: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Başlık (Beyaz Kısım)</label>
            <input
              type="text"
              value={site.preRegisterBand.titleWhite}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  preRegisterBand: { ...prev.preRegisterBand, titleWhite: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Başlık (Altın Kısım)</label>
            <input
              type="text"
              value={site.preRegisterBand.titleGold}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  preRegisterBand: { ...prev.preRegisterBand, titleGold: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Açıklama</label>
            <textarea
              rows={2}
              value={site.preRegisterBand.description}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  preRegisterBand: { ...prev.preRegisterBand, description: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* KULÜP HİKÂYESİ (/kulup) */}
      <div className="card space-y-4 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow">/kulup Sayfası</p>
            <h2 className="mt-1 text-3xl">KULÜP HİKÂYESİ</h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                story: { ...prev.story, paragraphs: [...prev.story.paragraphs, "Yeni paragraf..."] },
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Paragraf Ekle
          </button>
        </div>

        <div>
          <label className={labelCls}>Sayfa Başlığı</label>
          <input
            type="text"
            value={site.story.title}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, story: { ...prev.story, title: e.target.value } }))
            }
            className={inputCls}
          />
        </div>

        <div className="space-y-3">
          {site.story.paragraphs.map((p, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <textarea
                rows={3}
                value={p}
                onChange={(e) =>
                  onChange((prev) => {
                    const next = [...prev.story.paragraphs];
                    next[idx] = e.target.value;
                    return { ...prev, story: { ...prev.story, paragraphs: next } };
                  })
                }
                className={inputCls}
              />
              {site.story.paragraphs.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      story: {
                        ...prev.story,
                        paragraphs: prev.story.paragraphs.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  aria-label="Paragrafı sil"
                  className="mt-2 grid h-10 w-9 shrink-0 place-items-center rounded-lg border border-red-400/30 text-red-300 hover:bg-red-500/20"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* BAŞKAN & YÖNETİM */}
      <div className="card space-y-4 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow">Yönetim</p>
            <h2 className="mt-1 text-3xl">KULÜP BAŞKANI / YÖNETİM</h2>
            <p className="mt-1 text-xs text-chalk/55">
              Tek kişi varsa sitede &ldquo;Kulüp Başkanı&rdquo;, birden fazla kişi eklerseniz &ldquo;Yönetim Kurulu&rdquo; olarak görünür.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                management: [...prev.management, { name: "Yeni İsim", role: "Yönetim Kurulu Üyesi", note: "" }],
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Kişi Ekle
          </button>
        </div>

        <div className="space-y-4">
          {site.management.map((person, idx) => (
            <div key={idx} className="space-y-3 rounded-xl border border-chalk/10 bg-night/55 p-4">
              <div className="flex items-center justify-between">
                <span className="font-condensed text-xs font-bold uppercase tracking-wider text-gold">
                  Yönetici #{idx + 1}
                </span>
                {site.management.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        management: prev.management.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-xs text-red-300 hover:underline"
                  >
                    Kaldır
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Ad Soyad</label>
                  <input
                    type="text"
                    value={person.name}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.management];
                        next[idx] = { ...person, name: e.target.value };
                        return { ...prev, management: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Görev / Ünvan</label>
                  <input
                    type="text"
                    value={person.role}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.management];
                        next[idx] = { ...person, role: e.target.value };
                        return { ...prev, management: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Kısa Açıklama (İsteğe Bağlı)</label>
                  <input
                    type="text"
                    value={person.note ?? ""}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.management];
                        next[idx] = { ...person, note: e.target.value };
                        return { ...prev, management: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
              </div>
              <ImageField
                label="Fotoğraf (İsteğe Bağlı)"
                value={person.photo ?? ""}
                onChange={(url) =>
                  onChange((prev) => {
                    const next = [...prev.management];
                    next[idx] = { ...person, photo: url || undefined };
                    return { ...prev, management: next };
                  })
                }
                folder="staff"
              />
            </div>
          ))}
        </div>
      </div>

      {/* KULÜP YAPIMIZ KARTLARI & DEĞERLER */}
      <div className="card space-y-4 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow">/kulup Kartları</p>
            <h2 className="mt-1 text-3xl">KULÜP YAPIMIZ (KISACA BİZ)</h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                clubFacts: [...prev.clubFacts, { label: "Etiket", title: "Başlık", text: "Açıklama" }],
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Kart Ekle
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {site.clubFacts.map((f, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-chalk/10 bg-night/55 p-3.5">
              <div className="flex items-center justify-between">
                <input
                  type="text"
                  value={f.label}
                  onChange={(e) =>
                    onChange((prev) => {
                      const next = [...prev.clubFacts];
                      next[idx] = { ...f, label: e.target.value };
                      return { ...prev, clubFacts: next };
                    })
                  }
                  placeholder="Üst etiket"
                  className={`${inputCls} mt-0 text-xs`}
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      clubFacts: prev.clubFacts.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Sil"
                  className="ml-2 grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-red-400/30 text-red-300"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={f.title}
                onChange={(e) =>
                  onChange((prev) => {
                    const next = [...prev.clubFacts];
                    next[idx] = { ...f, title: e.target.value };
                    return { ...prev, clubFacts: next };
                  })
                }
                placeholder="Başlık"
                className={inputCls}
              />
              <textarea
                rows={2}
                value={f.text}
                onChange={(e) =>
                  onChange((prev) => {
                    const next = [...prev.clubFacts];
                    next[idx] = { ...f, text: e.target.value };
                    return { ...prev, clubFacts: next };
                  })
                }
                placeholder="Açıklama"
                className={inputCls}
              />
            </div>
          ))}
        </div>
      </div>

      {/* KULÜP DEĞERLERİ */}
      <div className="card space-y-4 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow">İlkelerimiz</p>
            <h2 className="mt-1 text-3xl">KULÜP DEĞERLERİ</h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                values: [...prev.values, { title: "Yeni Değer", text: "Açıklama..." }],
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Değer Ekle
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {site.values.map((v, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-chalk/10 bg-night/55 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={v.title}
                  onChange={(e) =>
                    onChange((prev) => {
                      const next = [...prev.values];
                      next[idx] = { ...v, title: e.target.value };
                      return { ...prev, values: next };
                    })
                  }
                  className={`${inputCls} mt-0`}
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      values: prev.values.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Sil"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-red-400/30 text-red-300"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={v.text}
                onChange={(e) =>
                  onChange((prev) => {
                    const next = [...prev.values];
                    next[idx] = { ...v, text: e.target.value };
                    return { ...prev, values: next };
                  })
                }
                className={inputCls}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ÖN KAYIT ADIMLARI & SSS (/on-kayit) */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow">/on-kayit Sayfası</p>
            <h2 className="mt-1 text-3xl">KAYIT ADIMLARI &amp; SIK SORULANLAR</h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                preRegisterSteps: [...prev.preRegisterSteps, { title: "Yeni Adım", text: "Açıklama..." }],
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Adım Ekle
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {site.preRegisterSteps.map((st, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-chalk/10 bg-night/55 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-lg text-gold">0{idx + 1}</span>
                <input
                  type="text"
                  value={st.title}
                  onChange={(e) =>
                    onChange((prev) => {
                      const next = [...prev.preRegisterSteps];
                      next[idx] = { ...st, title: e.target.value };
                      return { ...prev, preRegisterSteps: next };
                    })
                  }
                  className={`${inputCls} mt-0`}
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      preRegisterSteps: prev.preRegisterSteps.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Adımı sil"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-red-400/30 text-red-300"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={st.text}
                onChange={(e) =>
                  onChange((prev) => {
                    const next = [...prev.preRegisterSteps];
                    next[idx] = { ...st, text: e.target.value };
                    return { ...prev, preRegisterSteps: next };
                  })
                }
                className={inputCls}
              />
            </div>
          ))}
        </div>

        <div className="border-t border-chalk/10 pt-5">
          <div className="mb-3 flex items-center justify-between">
            <span className={labelCls}>Sık Sorulan Sorular (SSS)</span>
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  preRegisterFaq: [...prev.preRegisterFaq, { q: "Yeni Soru?", a: "Cevap..." }],
                }))
              }
              className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
            >
              + Soru Ekle
            </button>
          </div>

          <div className="space-y-3">
            {site.preRegisterFaq.map((faq, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-chalk/10 bg-night/55 p-3.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={faq.q}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.preRegisterFaq];
                        next[idx] = { ...faq, q: e.target.value };
                        return { ...prev, preRegisterFaq: next };
                      })
                    }
                    placeholder="Soru"
                    className={`${inputCls} mt-0`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        preRegisterFaq: prev.preRegisterFaq.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Soruyu sil"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-red-400/30 text-red-300"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.a}
                  onChange={(e) =>
                    onChange((prev) => {
                      const next = [...prev.preRegisterFaq];
                      next[idx] = { ...faq, a: e.target.value };
                      return { ...prev, preRegisterFaq: next };
                    })
                  }
                  placeholder="Cevap"
                  className={inputCls}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
