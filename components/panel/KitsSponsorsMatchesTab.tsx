"use client";

import type { SiteContent } from "@/lib/site-content";
import { CloseIcon } from "@/components/ui/Icons";
import { ImageField } from "./ImageField";
import { inputCls, labelCls } from "./panel-utils";

export function KitsSponsorsMatchesTab({
  site,
  onChange,
}: {
  site: SiteContent;
  onChange: (updater: (prev: SiteContent) => SiteContent) => void;
}) {
  return (
    <div className="space-y-8">
      {/* SEZON FORMALARIMIZ */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow">Vitrin</p>
            <h2 className="mt-1 text-3xl">SEZON FORMALARIMIZ ({site.kits.length})</h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                kits: [
                  ...prev.kits,
                  {
                    id: `kit-${Date.now().toString(36)}`,
                    badge: "Yeni Sezon",
                    title: "Yeni Forma",
                    subtitle: "Renk Bilgisi",
                    description: "Forma açıklaması...",
                    image: "/macforma.jpg",
                  },
                ],
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Forma Ekle
          </button>
        </div>

        <div className="space-y-4">
          {site.kits.map((kit, idx) => (
            <div key={kit.id} className="space-y-3 rounded-xl border border-chalk/10 bg-night/55 p-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl text-gold-light">{kit.title}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      kits: prev.kits.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-xs text-red-300 hover:underline"
                >
                  Formayı Sil
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>Üst Rozet</label>
                  <input
                    type="text"
                    value={kit.badge}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.kits];
                        next[idx] = { ...kit, badge: e.target.value };
                        return { ...prev, kits: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Forma Adı</label>
                  <input
                    type="text"
                    value={kit.title}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.kits];
                        next[idx] = { ...kit, title: e.target.value };
                        return { ...prev, kits: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Alt Başlık (Renk)</label>
                  <input
                    type="text"
                    value={kit.subtitle}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.kits];
                        next[idx] = { ...kit, subtitle: e.target.value };
                        return { ...prev, kits: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className={labelCls}>Açıklama</label>
                  <textarea
                    rows={2}
                    value={kit.description}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.kits];
                        next[idx] = { ...kit, description: e.target.value };
                        return { ...prev, kits: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
              </div>
              <ImageField
                label="Forma Görseli"
                value={kit.image}
                onChange={(url) =>
                  onChange((prev) => {
                    const next = [...prev.kits];
                    next[idx] = { ...kit, image: url || "/macforma.jpg" };
                    return { ...prev, kits: next };
                  })
                }
                folder="kits"
                allowClear={false}
              />
            </div>
          ))}
        </div>
      </div>

      {/* SPONSORLAR */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow">Destekçilerimiz</p>
            <h2 className="mt-1 text-3xl">SPONSORLAR ({site.sponsorsSection.items.length})</h2>
            <p className="mt-1 text-xs text-chalk/55">
              Sponsor eklediğiniz anda &ldquo;Sponsorlarımız Yakında&rdquo; yazısı yerine sponsor kartları ve logoları gösterilir.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                sponsorsSection: {
                  ...prev.sponsorsSection,
                  items: [
                    ...prev.sponsorsSection.items,
                    { id: `sp-${Date.now().toString(36)}`, name: "Sponsor Adı", url: "" },
                  ],
                },
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Sponsor Ekle
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Üst Etiket</label>
            <input
              type="text"
              value={site.sponsorsSection.emptyEyebrow}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  sponsorsSection: { ...prev.sponsorsSection, emptyEyebrow: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Buton Yazısı</label>
            <input
              type="text"
              value={site.sponsorsSection.ctaLabel}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  sponsorsSection: { ...prev.sponsorsSection, ctaLabel: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
        </div>

        {/* Sponsor yokken sarı bantta dönecek yazılar */}
        <div className="space-y-2.5 rounded-xl border border-chalk/10 bg-night/55 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className={labelCls}>Sponsor Yokken Dönen Bant Yazıları</span>
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  sponsorsSection: {
                    ...prev.sponsorsSection,
                    marqueeTexts: [...(prev.sponsorsSection.marqueeTexts ?? []), "Sponsorlarımız Burada Yer Alacak"],
                  },
                }))
              }
              className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
            >
              + Yazı Ekle
            </button>
          </div>
          {(site.sponsorsSection.marqueeTexts ?? []).map((txt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={txt}
                onChange={(e) =>
                  onChange((prev) => {
                    const next = [...(prev.sponsorsSection.marqueeTexts ?? [])];
                    next[idx] = e.target.value;
                    return {
                      ...prev,
                      sponsorsSection: { ...prev.sponsorsSection, marqueeTexts: next },
                    };
                  })
                }
                className={`${inputCls} mt-0`}
              />
              {(site.sponsorsSection.marqueeTexts?.length ?? 0) > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      sponsorsSection: {
                        ...prev.sponsorsSection,
                        marqueeTexts: prev.sponsorsSection.marqueeTexts.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  aria-label="Sil"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-red-400/30 text-red-300"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        {site.sponsorsSection.items.length > 0 && (
          <div className="space-y-4">
            {site.sponsorsSection.items.map((sp, idx) => (
              <div key={sp.id} className="space-y-3 rounded-xl border border-chalk/10 bg-night/55 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-condensed text-xs font-bold uppercase tracking-wider text-gold">
                    {sp.name || `Sponsor #${idx + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        sponsorsSection: {
                          ...prev.sponsorsSection,
                          items: prev.sponsorsSection.items.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="text-xs text-red-300 hover:underline"
                  >
                    Kaldır
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Sponsor Adı</label>
                    <input
                      type="text"
                      value={sp.name}
                      onChange={(e) =>
                        onChange((prev) => {
                          const next = [...prev.sponsorsSection.items];
                          next[idx] = { ...sp, name: e.target.value };
                          return {
                            ...prev,
                            sponsorsSection: { ...prev.sponsorsSection, items: next },
                          };
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Web / Instagram Linki (İsteğe Bağlı)</label>
                    <input
                      type="url"
                      value={sp.url ?? ""}
                      onChange={(e) =>
                        onChange((prev) => {
                          const next = [...prev.sponsorsSection.items];
                          next[idx] = { ...sp, url: e.target.value };
                          return {
                            ...prev,
                            sponsorsSection: { ...prev.sponsorsSection, items: next },
                          };
                        })
                      }
                      placeholder="https://..."
                      className={inputCls}
                    />
                  </div>
                </div>
                <ImageField
                  label="Sponsor Logosu (İsteğe Bağlı)"
                  value={sp.logo ?? ""}
                  onChange={(url) =>
                    onChange((prev) => {
                      const next = [...prev.sponsorsSection.items];
                      next[idx] = { ...sp, logo: url || undefined };
                      return {
                        ...prev,
                        sponsorsSection: { ...prev.sponsorsSection, items: next },
                      };
                    })
                  }
                  folder="sponsors"
                  preserveAlpha
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ÖZEL / HAZIRLIK MAÇI EKLE */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow">KASKF Dışı Maçlar</p>
            <h2 className="mt-1 text-3xl">ÖZEL / TURNUVA MAÇLARI ({site.customMatches.length})</h2>
            <p className="mt-1 text-xs text-chalk/55">
              Resmî lig fikstürü KASKF&apos;den otomatik çekilir. Buradan hazırlık maçı, özel turnuva veya manuel skor
              ekleyebilirsiniz.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                customMatches: [
                  ...prev.customMatches,
                  {
                    id: `cm-${Date.now().toString(36)}`,
                    date: new Date().toISOString().slice(0, 16) + ":00+03:00",
                    category: "U14",
                    competition: "Hazırlık Maçı",
                    home: "Altınçağ SK",
                    away: "Rakip Takım",
                    venue: "Pelitli Stadyumu",
                  },
                ],
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Özel Maç Ekle
          </button>
        </div>

        {site.customMatches.length > 0 && (
          <div className="space-y-4">
            {site.customMatches.map((m, idx) => {
              const localDt = m.date.slice(0, 16);
              return (
                <div key={m.id} className="space-y-3 rounded-xl border border-chalk/10 bg-night/55 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-condensed text-xs font-bold uppercase tracking-wider text-gold">
                      {m.home} vs {m.away}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          customMatches: prev.customMatches.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-xs text-red-300 hover:underline"
                    >
                      Maçı Sil
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className={labelCls}>Tarih &amp; Saat</label>
                      <input
                        type="datetime-local"
                        value={localDt}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.customMatches];
                            next[idx] = { ...m, date: `${e.target.value}:00+03:00` };
                            return { ...prev, customMatches: next };
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Kategori</label>
                      <input
                        type="text"
                        value={m.category}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.customMatches];
                            next[idx] = { ...m, category: e.target.value };
                            return { ...prev, customMatches: next };
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Lig / Turnuva Adı</label>
                      <input
                        type="text"
                        value={m.competition}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.customMatches];
                            next[idx] = { ...m, competition: e.target.value };
                            return { ...prev, customMatches: next };
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Ev Sahibi</label>
                      <input
                        type="text"
                        value={m.home}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.customMatches];
                            next[idx] = { ...m, home: e.target.value };
                            return { ...prev, customMatches: next };
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Deplasman</label>
                      <input
                        type="text"
                        value={m.away}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.customMatches];
                            next[idx] = { ...m, away: e.target.value };
                            return { ...prev, customMatches: next };
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Saha / Stat</label>
                      <input
                        type="text"
                        value={m.venue}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.customMatches];
                            next[idx] = { ...m, venue: e.target.value };
                            return { ...prev, customMatches: next };
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-3 flex items-center gap-3">
                      <span className={labelCls}>Skor (Oynandıysa):</span>
                      <input
                        type="number"
                        min={0}
                        placeholder="Ev"
                        value={m.score?.home ?? ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChange((prev) => {
                            const next = [...prev.customMatches];
                            const awayScore = m.score?.away ?? 0;
                            next[idx] = {
                              ...m,
                              score: val === "" ? undefined : { home: Number(val), away: awayScore },
                            };
                            return { ...prev, customMatches: next };
                          });
                        }}
                        className={`${inputCls} mt-0 w-20 text-center`}
                      />
                      <span>–</span>
                      <input
                        type="number"
                        min={0}
                        placeholder="Dep"
                        value={m.score?.away ?? ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChange((prev) => {
                            const next = [...prev.customMatches];
                            const homeScore = m.score?.home ?? 0;
                            next[idx] = {
                              ...m,
                              score: val === "" ? undefined : { home: homeScore, away: Number(val) },
                            };
                            return { ...prev, customMatches: next };
                          });
                        }}
                        className={`${inputCls} mt-0 w-20 text-center`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* KASKF PUAN DURUMU LİG AYARLARI */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow">KASKF Canlı Puan Durumu</p>
            <h2 className="mt-1 text-3xl">TAKİP EDİLEN LİG GRUPLARI</h2>
            <p className="mt-1 text-xs text-chalk/55">
              Yeni sezonda grup numarası değişirse KASKF puan durumu URL&apos;sindeki{" "}
              <code className="text-gold">kategoriId</code> ve <code className="text-gold">ligId</code> sayılarını
              buradan güncelleyebilirsiniz (Lig ID boş bırakılırsa sistem Altınçağ&apos;ın grubunu otomatik arar).
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                trackedLeagues: [
                  ...prev.trackedLeagues,
                  {
                    id: `lig-${Date.now().toString(36)}`,
                    shortLabel: "U-15",
                    label: "U-15 · Grup",
                    kategoriId: 8,
                    ligId: null,
                    upcomingNote: "Lig başladığında puan durumu otomatik görünecektir.",
                  },
                ],
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Lig Ekle
          </button>
        </div>

        <div className="space-y-3">
          {site.trackedLeagues.map((lg, idx) => (
            <div key={lg.id} className="space-y-3 rounded-xl border border-chalk/10 bg-night/55 p-4">
              <div className="grid gap-3 sm:grid-cols-[120px_1fr_110px_110px_36px]">
                <div>
                  <label className={labelCls}>Kısa Ad</label>
                  <input
                    type="text"
                    value={lg.shortLabel}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.trackedLeagues];
                        next[idx] = { ...lg, shortLabel: e.target.value };
                        return { ...prev, trackedLeagues: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Sekme Başlığı</label>
                  <input
                    type="text"
                    value={lg.label}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.trackedLeagues];
                        next[idx] = { ...lg, label: e.target.value };
                        return { ...prev, trackedLeagues: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Kategori ID</label>
                  <input
                    type="number"
                    value={lg.kategoriId}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.trackedLeagues];
                        next[idx] = { ...lg, kategoriId: Number(e.target.value) || 1 };
                        return { ...prev, trackedLeagues: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Lig ID (Ops.)</label>
                  <input
                    type="number"
                    placeholder="Otomatik"
                    value={lg.ligId ?? ""}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.trackedLeagues];
                        next[idx] = {
                          ...lg,
                          ligId: e.target.value.trim() ? Number(e.target.value) : null,
                        };
                        return { ...prev, trackedLeagues: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                {site.trackedLeagues.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        trackedLeagues: prev.trackedLeagues.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Ligi sil"
                    className="self-end grid h-10 w-9 place-items-center rounded-lg border border-red-400/30 text-red-300"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
              {lg.ligId === null && (
                <div>
                  <label className={labelCls}>Sezon Başlamadan Önce Gösterilecek Not</label>
                  <input
                    type="text"
                    value={lg.upcomingNote ?? ""}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.trackedLeagues];
                        next[idx] = { ...lg, upcomingNote: e.target.value };
                        return { ...prev, trackedLeagues: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
