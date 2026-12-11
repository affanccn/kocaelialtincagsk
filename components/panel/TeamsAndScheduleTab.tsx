"use client";

import type { SiteContent } from "@/lib/site-content";
import { CloseIcon } from "@/components/ui/Icons";
import { ImageField } from "./ImageField";
import { inputCls, labelCls } from "./panel-utils";

export function TeamsAndScheduleTab({
  site,
  onChange,
}: {
  site: SiteContent;
  onChange: (updater: (prev: SiteContent) => SiteContent) => void;
}) {
  return (
    <div className="space-y-8">
      {/* YAŞ KATEGORİLERİ */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow">Takımlar Sayfası</p>
            <h2 className="mt-1 text-3xl">YAŞ KATEGORİLERİ ({site.categories.length})</h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                categories: [
                  ...prev.categories,
                  {
                    id: `kat-${Date.now().toString(36)}`,
                    label: "Yeni Kategori",
                    ages: "Yaş aralığı",
                    groupType: "Altyapı",
                    coach: "Teknik Sorumlu Adı",
                    coachRole: "Teknik Sorumlu",
                    summary: "Kategori açıklaması...",
                  },
                ],
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Kategori Ekle
          </button>
        </div>

        <div className="space-y-4">
          {site.categories.map((cat, idx) => (
            <div key={cat.id} className="space-y-3 rounded-xl border border-chalk/10 bg-night/55 p-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl text-gold-light">{cat.label}</span>
                {site.categories.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        categories: prev.categories.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-xs text-red-300 hover:underline"
                  >
                    Kategoriyi Sil
                  </button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>Kategori Adı</label>
                  <input
                    type="text"
                    value={cat.label}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.categories];
                        next[idx] = { ...cat, label: e.target.value };
                        return { ...prev, categories: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Yaş Aralığı</label>
                  <input
                    type="text"
                    value={cat.ages}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.categories];
                        next[idx] = { ...cat, ages: e.target.value };
                        return { ...prev, categories: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Üst Rozet (Grup Tipi)</label>
                  <input
                    type="text"
                    value={cat.groupType}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.categories];
                        next[idx] = { ...cat, groupType: e.target.value };
                        return { ...prev, categories: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Sorumlu Hoca Adı</label>
                  <input
                    type="text"
                    value={cat.coach}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.categories];
                        next[idx] = { ...cat, coach: e.target.value };
                        return { ...prev, categories: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Hoca Ünvanı</label>
                  <input
                    type="text"
                    value={cat.coachRole}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.categories];
                        next[idx] = { ...cat, coachRole: e.target.value };
                        return { ...prev, categories: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className={labelCls}>Açıklama</label>
                  <textarea
                    rows={2}
                    value={cat.summary}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.categories];
                        next[idx] = { ...cat, summary: e.target.value };
                        return { ...prev, categories: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* TEKNİK EKİP */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow">Antrenörlerimiz</p>
            <h2 className="mt-1 text-3xl">TEKNİK EKİP ({site.technicalStaff.length})</h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                technicalStaff: [...prev.technicalStaff, { name: "Yeni Antrenör", role: "Antrenör" }],
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Antrenör Ekle
          </button>
        </div>

        <div className="space-y-4">
          {site.technicalStaff.map((staff, idx) => (
            <div key={idx} className="space-y-3 rounded-xl border border-chalk/10 bg-night/55 p-4">
              <div className="flex items-center justify-between">
                <span className="font-condensed text-xs font-bold uppercase tracking-wider text-gold">
                  {staff.name || `Antrenör #${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      technicalStaff: prev.technicalStaff.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-xs text-red-300 hover:underline"
                >
                  Sil
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Ad Soyad</label>
                  <input
                    type="text"
                    value={staff.name}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.technicalStaff];
                        next[idx] = { ...staff, name: e.target.value };
                        return { ...prev, technicalStaff: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Görev / Kategori</label>
                  <input
                    type="text"
                    value={staff.role}
                    onChange={(e) =>
                      onChange((prev) => {
                        const next = [...prev.technicalStaff];
                        next[idx] = { ...staff, role: e.target.value };
                        return { ...prev, technicalStaff: next };
                      })
                    }
                    className={inputCls}
                  />
                </div>
              </div>
              <ImageField
                label="Antrenör Fotoğrafı (İsteğe Bağlı)"
                value={staff.photo ?? ""}
                onChange={(url) =>
                  onChange((prev) => {
                    const next = [...prev.technicalStaff];
                    next[idx] = { ...staff, photo: url || undefined };
                    return { ...prev, technicalStaff: next };
                  })
                }
                folder="staff"
              />
            </div>
          ))}
        </div>
      </div>

      {/* HAFTALIK ANTRENMAN PROGRAMI */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow">Çalışma Saatleri</p>
            <h2 className="mt-1 text-3xl">ANTRENMAN PROGRAMI</h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                trainingSchedule: [
                  ...prev.trainingSchedule,
                  { group: "Yeni Grup", days: "Salı, Perşembe", time: "18:00–19:30", coach: "" },
                ],
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Satır Ekle
          </button>
        </div>

        <div className="space-y-3">
          {site.trainingSchedule.map((row, idx) => (
            <div
              key={idx}
              className="grid gap-2.5 rounded-xl border border-chalk/10 bg-night/55 p-3.5 sm:grid-cols-[1fr_1.2fr_130px_1fr_36px]"
            >
              <div>
                <label className={labelCls}>Grup</label>
                <input
                  type="text"
                  value={row.group}
                  onChange={(e) =>
                    onChange((prev) => {
                      const next = [...prev.trainingSchedule];
                      next[idx] = { ...row, group: e.target.value };
                      return { ...prev, trainingSchedule: next };
                    })
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Günler</label>
                <input
                  type="text"
                  value={row.days}
                  onChange={(e) =>
                    onChange((prev) => {
                      const next = [...prev.trainingSchedule];
                      next[idx] = { ...row, days: e.target.value };
                      return { ...prev, trainingSchedule: next };
                    })
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Saat</label>
                <input
                  type="text"
                  value={row.time}
                  onChange={(e) =>
                    onChange((prev) => {
                      const next = [...prev.trainingSchedule];
                      next[idx] = { ...row, time: e.target.value };
                      return { ...prev, trainingSchedule: next };
                    })
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Sorumlu</label>
                <input
                  type="text"
                  value={row.coach}
                  onChange={(e) =>
                    onChange((prev) => {
                      const next = [...prev.trainingSchedule];
                      next[idx] = { ...row, coach: e.target.value };
                      return { ...prev, trainingSchedule: next };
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
                    trainingSchedule: prev.trainingSchedule.filter((_, i) => i !== idx),
                  }))
                }
                aria-label="Satırı sil"
                className="self-end grid h-10 w-9 place-items-center rounded-lg border border-red-400/30 text-red-300 hover:bg-red-500/20"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div>
          <label className={labelCls}>Tablo Altı Bilgilendirme Notu</label>
          <input
            type="text"
            value={site.trainingScheduleNote}
            onChange={(e) => onChange((prev) => ({ ...prev, trainingScheduleNote: e.target.value }))}
            className={inputCls}
          />
        </div>
      </div>

      {/* İSTEĞE BAĞLI OYUNCU KADROSU */}
      <div className="card space-y-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow">İsteğe Bağlı (Veli İzni Olanlar)</p>
            <h2 className="mt-1 text-3xl">OYUNCU KARTLARI ({site.players.length})</h2>
            <p className="mt-1 text-xs text-chalk/55">
              Liste boşsa sitede oyuncu bölümü hiç görünmez. Oyuncu eklediğinizde seçtiğiniz kategorinin altında listelenir.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                players: [
                  ...prev.players,
                  {
                    id: `pl-${Date.now().toString(36)}`,
                    name: "",
                    number: "10",
                    position: "Orta Saha",
                    categoryId: prev.categories[0]?.id ?? "a-takim",
                  },
                ],
              }))
            }
            className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-light"
          >
            + Oyuncu Ekle
          </button>
        </div>

        {site.players.length > 0 && (
          <div className="space-y-4">
            {site.players.map((pl, idx) => (
              <div key={pl.id} className="space-y-3 rounded-xl border border-chalk/10 bg-night/55 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-condensed text-xs font-bold uppercase tracking-wider text-gold">
                    {pl.name || `Oyuncu #${idx + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        players: prev.players.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-xs text-red-300 hover:underline"
                  >
                    Oyuncuyu Sil
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Ad Soyad</label>
                    <input
                      type="text"
                      value={pl.name}
                      onChange={(e) =>
                        onChange((prev) => {
                          const next = [...prev.players];
                          next[idx] = { ...pl, name: e.target.value };
                          return { ...prev, players: next };
                        })
                      }
                      placeholder="Sporcu adı"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Forma No</label>
                    <input
                      type="text"
                      value={pl.number}
                      onChange={(e) =>
                        onChange((prev) => {
                          const next = [...prev.players];
                          next[idx] = { ...pl, number: e.target.value };
                          return { ...prev, players: next };
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Mevki</label>
                    <input
                      type="text"
                      value={pl.position}
                      onChange={(e) =>
                        onChange((prev) => {
                          const next = [...prev.players];
                          next[idx] = { ...pl, position: e.target.value };
                          return { ...prev, players: next };
                        })
                      }
                      placeholder="Kaleci / Defans / Forvet"
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className={labelCls}>Kategori</label>
                    <select
                      value={pl.categoryId}
                      onChange={(e) =>
                        onChange((prev) => {
                          const next = [...prev.players];
                          next[idx] = { ...pl, categoryId: e.target.value };
                          return { ...prev, players: next };
                        })
                      }
                      className={inputCls}
                    >
                      {site.categories.map((c) => (
                        <option key={c.id} value={c.id} className="bg-night text-chalk">
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <ImageField
                  label="Oyuncu Fotoğrafı (İsteğe Bağlı)"
                  value={pl.photo ?? ""}
                  onChange={(url) =>
                    onChange((prev) => {
                      const next = [...prev.players];
                      next[idx] = { ...pl, photo: url || undefined };
                      return { ...prev, players: next };
                    })
                  }
                  folder="players"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
