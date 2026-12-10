"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CloseIcon } from "@/components/ui/Icons";
import {
  exportLineupPng,
  FORMATIONS,
  type FormationKey,
  type LineupPlayer,
  type SubPlayer,
} from "@/lib/lineup-export";
import { cn } from "@/lib/utils";

const FORMATION_KEYS = Object.keys(FORMATIONS) as FormationKey[];

function makeInitialStarters(formation: FormationKey): LineupPlayer[] {
  return FORMATIONS[formation].map((slot, i) => ({
    id: `p-${i}`,
    name: slot.role === "KL" ? "Kaleci" : `Oyuncu ${slot.defaultNumber}`,
    number: String(slot.defaultNumber),
    role: slot.role,
  }));
}

function makeInitialSubs(): SubPlayer[] {
  return [
    { id: "s-1", name: "Yedek 12", number: "12" },
    { id: "s-2", name: "Yedek 14", number: "14" },
    { id: "s-3", name: "Yedek 17", number: "17" },
    { id: "s-4", name: "Yedek 19", number: "19" },
    { id: "s-5", name: "Yedek 23", number: "23" },
  ];
}

/**
 * Etkileşimli Kadro Kurucu:
 * Ziyaretçi formasyon seçer, ilk 11 ve yedek oyuncuların isim/numaralarını
 * düzenler ve tek tıkla cihazına yüksek çözünürlüklü PNG olarak kaydeder.
 */
export function TacticalBoard({ showAllLink = true }: { showAllLink?: boolean }) {
  void showAllLink;
  const reduce = useReducedMotion();

  const [title, setTitle] = useState("ALTINÇAĞ SK · İLK 11");
  const [formation, setFormation] = useState<FormationKey>("4-3-3");
  const [starters, setStarters] = useState<LineupPlayer[]>(() => makeInitialStarters("4-3-3"));
  const [subs, setSubs] = useState<SubPlayer[]>(() => makeInitialSubs());
  const [selectedIdx, setSelectedIdx] = useState<number>(9);
  const [tab, setTab] = useState<"ilk11" | "yedekler">("ilk11");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const slots = FORMATIONS[formation];
  const activePlayer = starters[selectedIdx] ?? starters[0];

  const handleFormationChange = (next: FormationKey) => {
    setFormation(next);
    setStarters((prev) =>
      prev.map((p, i) => ({
        ...p,
        role: FORMATIONS[next][i]?.role ?? p.role,
      })),
    );
  };

  const updateStarter = (idx: number, patch: Partial<LineupPlayer>) => {
    setStarters((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };

  const updateSub = (id: string, patch: Partial<SubPlayer>) => {
    setSubs((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const addSub = () => {
    if (subs.length >= 9) return;
    setSubs((prev) => [...prev, { id: `s-${Date.now()}`, name: "", number: String(12 + prev.length) }]);
  };

  const removeSub = (id: string) => {
    setSubs((prev) => prev.filter((s) => s.id !== id));
  };

  const handleReset = () => {
    setTitle("ALTINÇAĞ SK · İLK 11");
    setStarters(makeInitialStarters(formation));
    setSubs(makeInitialSubs());
    setSelectedIdx(9);
  };

  const handleDownload = async () => {
    try {
      setSaving(true);
      setSavedMsg(null);
      await exportLineupPng({ title, formation, starters, subs });
      setSavedMsg("Kadron PNG olarak kaydedildi!");
      window.setTimeout(() => setSavedMsg(null), 3500);
    } catch {
      setSavedMsg("Kaydedilirken bir hata oluştu.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="taktik-baslik" className="section">
      <div className="container">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            index="03"
            eyebrow="Kadro Kurucu · PNG İndir"
            title={
              <span id="taktik-baslik">
                KENDİ KADRONU <span className="text-gold-gradient">KUR</span>
              </span>
            }
            className="mb-0"
          >
            Formasyonu seç, sahadaki oyunculara tıklayıp isim ve numara yaz, yedeklerini ekle ve kadronu PNG olarak
            cihazına kaydet.
          </SectionHeading>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-end">
            <button type="button" onClick={handleReset} className="btn-ghost px-5 py-3 text-sm">
              Sıfırla
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={saving}
              className="btn-gold px-6 py-3 text-base disabled:opacity-60"
            >
              {saving ? "Hazırlanıyor..." : "PNG Olarak Kaydet"}
            </button>
          </div>
        </div>

        {savedMsg && (
          <p role="status" className="mt-4 inline-block rounded-full border border-gold/40 bg-gold/15 px-4 py-1.5 text-sm text-gold-light">
            {savedMsg}
          </p>
        )}

        {/* Formasyon Seçici */}
        <div role="tablist" aria-label="Diziliş seçimi" className="mt-8 flex flex-wrap gap-2">
          {FORMATION_KEYS.map((f) => {
            const active = f === formation;
            return (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFormationChange(f)}
                className={cn(
                  "rounded-full px-4 py-2 font-display text-lg tracking-wider transition-colors",
                  active
                    ? "bg-gold text-night"
                    : "border border-chalk/15 bg-pitch-950/70 text-chalk/80 hover:border-gold/50 hover:text-chalk",
                )}
              >
                {f}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Sol: Etkileşimli Saha */}
          <div className="relative overflow-hidden rounded-3xl border border-chalk/15 bg-pitch-900 shadow-2xl lg:col-span-7">
            <div className="grass-stripes relative aspect-[3/4] w-full sm:aspect-[4/5]">
              {/* SVG Saha çizgileri */}
              <svg
                aria-hidden
                viewBox="0 0 300 400"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
              >
                <g fill="none" stroke="rgb(var(--c-chalk))" strokeWidth="1.5">
                  <rect x="12" y="12" width="276" height="376" />
                  <line x1="12" y1="200" x2="288" y2="200" />
                  <circle cx="150" cy="200" r="38" />
                  <circle cx="150" cy="200" r="2.5" fill="rgb(var(--c-chalk))" />
                  <rect x="78" y="12" width="144" height="58" />
                  <rect x="112" y="12" width="76" height="22" />
                  <rect x="78" y="330" width="144" height="58" />
                  <rect x="112" y="366" width="76" height="22" />
                </g>
              </svg>

              {/* Üst bilgi */}
              <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                <span className="truncate rounded-full border border-chalk/15 bg-night/80 px-3 py-1 font-condensed text-xs font-bold uppercase tracking-[0.2em] text-chalk">
                  {title || "ALTINÇAĞ SK"}
                </span>
                <span className="rounded-full border border-gold/40 bg-night/85 px-3 py-1 font-display text-base tracking-wider text-gold-light">
                  {formation}
                </span>
              </div>

              {/* İlk 11 Oyuncu Düğümleri */}
              {starters.map((p, i) => {
                const pos = slots[i] ?? { x: 50, y: 50 };
                const isSelected = selectedIdx === i;
                const isGk = i === 0;
                return (
                  <motion.button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedIdx(i);
                      setTab("ilk11");
                    }}
                    animate={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 22 }}
                    aria-label={`${p.name || p.role}, forma ${p.number}`}
                    aria-pressed={isSelected}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 focus-visible:z-30"
                  >
                    <span
                      className={cn(
                        "mx-auto flex h-9 w-9 items-center justify-center rounded-full border-2 font-display text-base transition-transform duration-200 sm:h-12 sm:w-12 sm:text-xl",
                        isSelected
                          ? "scale-115 border-gold-light bg-gold text-night shadow-[0_0_25px_rgb(var(--c-gold-light)/0.85)]"
                          : isGk
                            ? "border-chalk bg-gold/85 text-night group-hover:scale-110"
                            : "border-gold/70 bg-night/90 text-gold-light group-hover:scale-110 group-hover:border-gold-light",
                      )}
                    >
                      {p.number || i + 1}
                    </span>
                    <span className="mt-1 block max-w-[66px] truncate rounded bg-night/90 px-1.5 py-0.5 font-condensed text-[10px] font-bold uppercase tracking-wider text-chalk shadow sm:max-w-[94px] sm:px-2 sm:text-[11px]">
                      {p.name.trim() || p.role}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Yedekler özet bandı */}
            <div className="border-t border-chalk/10 bg-night/85 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-gold">Yedekler:</span>
                {subs.filter((s) => s.name.trim()).length === 0 ? (
                  <span className="text-xs text-chalk/45">Henüz yedek eklenmedi</span>
                ) : (
                  subs
                    .filter((s) => s.name.trim())
                    .map((s) => (
                      <span
                        key={s.id}
                        className="rounded-full border border-chalk/15 bg-pitch-950 px-2.5 py-0.5 text-xs text-chalk/85"
                      >
                        <strong className="text-gold-light">#{s.number || "-"}</strong> {s.name}
                      </span>
                    ))
                )}
              </div>
            </div>
          </div>

          {/* Sağ: Düzenleme Paneli */}
          <div className="card p-5 sm:p-6 lg:col-span-5">
            {/* Kadro Başlığı */}
            <div>
              <label htmlFor="kadro-baslik" className="eyebrow block">
                Kadro Başlığı
              </label>
              <input
                id="kadro-baslik"
                type="text"
                maxLength={28}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn. U14 İLK 11"
                className="mt-2 w-full rounded-xl border border-chalk/15 bg-night/80 px-4 py-2.5 text-base text-chalk placeholder:text-chalk/35 focus:border-gold focus:outline-none sm:text-sm"
              />
            </div>

            {/* İlk 11 / Yedekler Sekmeleri */}
            <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-night/70 p-1">
              <button
                type="button"
                onClick={() => setTab("ilk11")}
                className={cn(
                  "rounded-lg py-2 font-condensed text-sm font-bold uppercase tracking-[0.16em] transition-colors",
                  tab === "ilk11" ? "bg-gold text-night" : "text-chalk/70 hover:text-chalk",
                )}
              >
                İlk 11 ({starters.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("yedekler")}
                className={cn(
                  "rounded-lg py-2 font-condensed text-sm font-bold uppercase tracking-[0.16em] transition-colors",
                  tab === "yedekler" ? "bg-gold text-night" : "text-chalk/70 hover:text-chalk",
                )}
              >
                Yedekler ({subs.length})
              </button>
            </div>

            {tab === "ilk11" ? (
              <div className="mt-5">
                {/* Seçili Oyuncu Hızlı Düzenleme */}
                {activePlayer && (
                  <div className="rounded-2xl border border-gold/30 bg-night/80 p-4">
                    <p className="eyebrow mb-3">
                      Seçili Oyuncu · {activePlayer.role}
                    </p>
                    <div className="grid grid-cols-[1fr_76px] gap-3">
                      <div>
                        <label htmlFor="oyuncu-ad" className="text-xs text-chalk/60">
                          İsim
                        </label>
                        <input
                          id="oyuncu-ad"
                          type="text"
                          maxLength={18}
                          value={activePlayer.name}
                          onChange={(e) => updateStarter(selectedIdx, { name: e.target.value })}
                          placeholder="Oyuncu adı"
                          className="mt-1 w-full rounded-lg border border-chalk/15 bg-pitch-950 px-3 py-2 text-base text-chalk focus:border-gold focus:outline-none sm:text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="oyuncu-no" className="text-xs text-chalk/60">
                          No
                        </label>
                        <input
                          id="oyuncu-no"
                          type="text"
                          inputMode="numeric"
                          maxLength={2}
                          value={activePlayer.number}
                          onChange={(e) =>
                            updateStarter(selectedIdx, { number: e.target.value.replace(/\D/g, "").slice(0, 2) })
                          }
                          className="mt-1 w-full rounded-lg border border-chalk/15 bg-pitch-950 px-3 py-2 text-center font-display text-lg text-gold-light focus:border-gold focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Tüm İlk 11 Listesi */}
                <div className="mt-4 max-h-[340px] space-y-2 overflow-y-auto pr-1">
                  {starters.map((p, i) => (
                    <div
                      key={p.id}
                      onClick={() => setSelectedIdx(i)}
                      className={cn(
                        "grid cursor-pointer grid-cols-[44px_54px_1fr] items-center gap-2 rounded-xl border px-2.5 py-1.5 transition-colors",
                        selectedIdx === i
                          ? "border-gold bg-gold/10"
                          : "border-chalk/10 bg-night/50 hover:border-chalk/25",
                      )}
                    >
                      <span className="font-condensed text-xs font-bold uppercase tracking-wider text-gold/85">
                        {p.role}
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={2}
                        aria-label={`${p.role} forma numarası`}
                        value={p.number}
                        onChange={(e) => updateStarter(i, { number: e.target.value.replace(/\D/g, "").slice(0, 2) })}
                        className="w-full rounded-md border border-chalk/15 bg-pitch-950 py-1 text-center font-display text-base text-gold-light focus:border-gold focus:outline-none"
                      />
                      <input
                        type="text"
                        maxLength={18}
                        aria-label={`${p.role} oyuncu adı`}
                        value={p.name}
                        onChange={(e) => updateStarter(i, { name: e.target.value })}
                        placeholder="Oyuncu adı"
                        className="w-full rounded-md border border-transparent bg-transparent px-2 py-1 text-sm text-chalk placeholder:text-chalk/35 focus:border-gold/40 focus:bg-pitch-950 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-5">
                <div className="max-h-[380px] space-y-2 overflow-y-auto pr-1">
                  {subs.map((s, idx) => (
                    <div
                      key={s.id}
                      className="grid grid-cols-[58px_1fr_36px] items-center gap-2 rounded-xl border border-chalk/10 bg-night/60 px-2.5 py-2"
                    >
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={2}
                        aria-label={`Yedek ${idx + 1} forma numarası`}
                        value={s.number}
                        onChange={(e) => updateSub(s.id, { number: e.target.value.replace(/\D/g, "").slice(0, 2) })}
                        placeholder="No"
                        className="w-full rounded-md border border-chalk/15 bg-pitch-950 py-1.5 text-center font-display text-base text-gold-light focus:border-gold focus:outline-none"
                      />
                      <input
                        type="text"
                        maxLength={18}
                        aria-label={`Yedek ${idx + 1} oyuncu adı`}
                        value={s.name}
                        onChange={(e) => updateSub(s.id, { name: e.target.value })}
                        placeholder="Yedek oyuncu adı"
                        className="w-full rounded-md border border-chalk/10 bg-pitch-950 px-3 py-1.5 text-sm text-chalk placeholder:text-chalk/35 focus:border-gold focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeSub(s.id)}
                        aria-label="Yedeği sil"
                        className="grid h-9 w-9 place-items-center rounded-lg border border-chalk/10 text-chalk/55 hover:border-red-400/50 hover:text-red-300"
                      >
                        <CloseIcon className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addSub}
                  disabled={subs.length >= 9}
                  className="btn-ghost mt-4 w-full py-2.5 text-sm disabled:opacity-40"
                >
                  + Yedek Ekle ({subs.length}/9)
                </button>
              </div>
            )}

            {/* Mobil / Panel Altı Kaydet Butonu */}
            <button
              type="button"
              onClick={handleDownload}
              disabled={saving}
              className="btn-gold mt-6 w-full py-3.5 text-base disabled:opacity-60"
            >
              {saving ? "PNG Hazırlanıyor..." : "Kadroyu PNG Olarak Kaydet"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
