"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { StorageMode, UploadedGalleryItem } from "@/lib/gallery-store";
import type { ManagedNewsItem } from "@/lib/news-store";
import { defaultSiteContent, type SiteContent } from "@/lib/site-content";
import { GeneralSettingsTab } from "@/components/panel/GeneralSettingsTab";
import { HomeAndClubTab } from "@/components/panel/HomeAndClubTab";
import { TeamsAndScheduleTab } from "@/components/panel/TeamsAndScheduleTab";
import { KitsSponsorsMatchesTab } from "@/components/panel/KitsSponsorsMatchesTab";
import { NewsManagerTab } from "@/components/panel/NewsManagerTab";
import { GalleryManagerTab } from "@/components/panel/GalleryManagerTab";
import { cn } from "@/lib/utils";

type PanelTab = "genel" | "anasayfa" | "takimlar" | "vitrin" | "haberler" | "galeri";

const TABS: Array<{ id: PanelTab; label: string; isSiteConfig: boolean }> = [
  { id: "genel", label: "Genel & İletişim", isSiteConfig: true },
  { id: "anasayfa", label: "Ana Sayfa & Kulüp", isSiteConfig: true },
  { id: "takimlar", label: "Takımlar & Program", isSiteConfig: true },
  { id: "vitrin", label: "Formalar, Sponsor & Lig", isSiteConfig: true },
  { id: "haberler", label: "Haberler", isSiteConfig: false },
  { id: "galeri", label: "Fotoğraf Galerisi", isSiteConfig: false },
];

export function GalleryPanel() {
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [storageMode, setStorageMode] = useState<StorageMode>("local");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<PanelTab>("genel");

  // Tüm site ayarları (SiteContent)
  const [site, setSite] = useState<SiteContent>(defaultSiteContent);
  const [dirty, setDirty] = useState(false);
  const [savingSite, setSavingSite] = useState(false);
  const [siteMsg, setSiteMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Galeri & Haberler
  const [galleryItems, setGalleryItems] = useState<UploadedGalleryItem[]>([]);
  const [newsItems, setNewsItems] = useState<ManagedNewsItem[]>([]);

  const loadData = useCallback(async () => {
    const [sRes, gRes, nRes] = await Promise.all([
      fetch("/api/admin/site", { cache: "no-store" }),
      fetch("/api/gallery", { cache: "no-store" }),
      fetch("/api/news", { cache: "no-store" }),
    ]);
    if (sRes.ok) {
      const data = (await sRes.json()) as { site?: SiteContent };
      if (data.site) {
        setSite(data.site);
        setDirty(false);
      }
    }
    if (gRes.ok) {
      const data = (await gRes.json()) as { items?: UploadedGalleryItem[] };
      setGalleryItems(data.items ?? []);
    }
    if (nRes.ok) {
      const data = (await nRes.json()) as { items?: ManagedNewsItem[] };
      setNewsItems(data.items ?? []);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { authenticated: boolean; storageMode: StorageMode };
          setAuthed(data.authenticated);
          setStorageMode(data.storageMode);
          if (data.authenticated) await loadData();
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [loadData]);

  const handleSiteChange = useCallback((updater: (prev: SiteContent) => SiteContent) => {
    setSite((prev) => updater(prev));
    setDirty(true);
    setSiteMsg(null);
  }, []);

  const handleSaveSite = async () => {
    setSavingSite(true);
    setSiteMsg(null);
    try {
      const res = await fetch("/api/admin/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(site),
      });
      const data = (await res.json().catch(() => ({}))) as { site?: SiteContent; error?: string };
      if (!res.ok || !data.site) {
        setSiteMsg({ type: "err", text: data.error ?? "Ayarlar kaydedilemedi." });
      } else {
        setSite(data.site);
        setDirty(false);
        setSiteMsg({ type: "ok", text: "Tüm değişiklikler kaydedildi ve sitede anında yayına alındı!" });
      }
    } catch {
      setSiteMsg({ type: "err", text: "Bağlantı hatası oluştu." });
    } finally {
      setSavingSite(false);
    }
  };

  const handleResetDefaults = async () => {
    if (
      !window.confirm(
        "Site metinlerini, iletişim bilgilerini ve takım ayarlarını ilk kurulum varsayılanlarına döndürmek istediğinize emin misiniz? (Yüklediğiniz galeri fotoğrafları ve haberler silinmez.)",
      )
    ) {
      return;
    }
    setSavingSite(true);
    setSiteMsg(null);
    try {
      const res = await fetch("/api/admin/site", { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { site?: SiteContent; error?: string };
      if (res.ok && data.site) {
        setSite(data.site);
        setDirty(false);
        setSiteMsg({ type: "ok", text: "Site ayarları varsayılanlara döndürüldü." });
      } else {
        setSiteMsg({ type: "err", text: data.error ?? "Sıfırlanamadı." });
      }
    } finally {
      setSavingSite(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      setAuthError(d.error ?? "Giriş başarısız.");
      return;
    }
    const d = (await res.json()) as { storageMode: StorageMode };
    setStorageMode(d.storageMode);
    setAuthed(true);
    setPassword("");
    await loadData();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/session", { method: "DELETE" });
    setAuthed(false);
  };

  if (loading) {
    return <div className="card p-8 text-center text-chalk/70">Yönetim paneli yükleniyor…</div>;
  }

  if (!authed) {
    return (
      <form onSubmit={handleLogin} className="card mx-auto max-w-md p-6 sm:p-8">
        <p className="eyebrow">Yönetim Girişi</p>
        <h2 className="mt-2 text-4xl">KULÜP YÖNETİM PANELİ</h2>
        <p className="mt-2 text-sm text-chalk/65">
          Sitedeki tüm metinleri, iletişim bilgilerini, antrenörleri, antrenman programını, formaları, haberleri ve
          fotoğraf galerisini yönetmek için şifrenizi girin.
        </p>

        <div className="mt-6">
          <label htmlFor="panel-pass" className="text-xs uppercase tracking-wider text-chalk/60">
            Panel Şifresi
          </label>
          <input
            id="panel-pass"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Şifreyi girin"
            className="mt-2 w-full rounded-xl border border-chalk/20 bg-night/80 px-4 py-3 text-base text-chalk focus:border-gold focus:outline-none"
          />
        </div>

        {authError && <p className="mt-3 text-sm text-red-400">{authError}</p>}

        <button type="submit" className="btn-gold mt-6 w-full py-3.5 text-base">
          Giriş Yap
        </button>
      </form>
    );
  }

  const currentTabInfo = TABS.find((t) => t.id === activeTab);

  return (
    <div className="space-y-6 pb-24">
      {/* Üst Durum & Hızlı Linkler Barı */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-chalk/10 bg-pitch-950/75 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-condensed text-xs font-bold uppercase tracking-[0.2em] text-gold-light">
            {storageMode === "firebase"
              ? "Firebase Storage Aktif"
              : storageMode === "local"
                ? "Yerel Depolama"
                : "Firebase Storage Bekleniyor"}
          </span>
          <Link
            href="/"
            target="_blank"
            className="rounded-full border border-chalk/20 px-3 py-1 text-xs text-chalk/80 hover:border-gold hover:text-gold-light"
          >
            Siteyi Gör ↗
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="text-xs text-chalk/50 hover:text-red-300"
          >
            Varsayılanlara Sıfırla
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs font-semibold uppercase tracking-widest text-chalk/70 hover:text-gold-light"
          >
            Çıkış Yap
          </button>
        </div>
      </div>

      {storageMode === "unconfigured-cloud" && (
        <div className="rounded-2xl border border-gold/50 bg-gold/10 p-5 text-sm text-chalk">
          <p className="font-bold text-gold-light">Tek adımlık kurulum gerekli:</p>
          <p className="mt-1 text-chalk/85">
            Firebase Console üzerinden <strong>altincagsk</strong> projenize girip{" "}
            <strong>Build → Storage → Get started</strong> adımıyla Firebase Storage&apos;ı etkinleştirin ve App
            Hosting dağıtımını yenileyin.
          </p>
        </div>
      )}

      {/* 6 Sekmeli Navigasyon */}
      <nav aria-label="Panel bölümleri" className="grid grid-cols-2 gap-1.5 rounded-2xl border border-chalk/10 bg-pitch-950/85 p-1.5 sm:grid-cols-3 lg:grid-cols-6">
        {TABS.map((t) => {
          const active = t.id === activeTab;
          const badge =
            t.id === "haberler"
              ? ` (${newsItems.length})`
              : t.id === "galeri"
                ? ` (${galleryItems.length})`
                : "";
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "rounded-xl px-2.5 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.12em] transition-colors sm:text-sm",
                active ? "bg-gold text-night" : "text-chalk/75 hover:bg-chalk/5 hover:text-chalk",
              )}
            >
              {t.label}
              {badge}
            </button>
          );
        })}
      </nav>

      {/* Kayıt Durum Mesajı */}
      {siteMsg && (
        <div
          role="status"
          className={cn(
            "rounded-2xl px-4 py-3 text-sm",
            siteMsg.type === "ok"
              ? "border border-gold/45 bg-gold/15 text-gold-light"
              : "border border-red-400/40 bg-red-500/10 text-red-300",
          )}
        >
          {siteMsg.text}
        </div>
      )}

      {/* Üst Kaydet Barı (Site ayar sekmelerindeyken hızlı erişim) */}
      {currentTabInfo?.isSiteConfig && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/25 bg-night/70 px-4 py-3">
          <p className="text-xs text-chalk/70">
            {dirty
              ? "Kaydedilmemiş değişiklikleriniz var. Kaydet butonuna basınca sitede anında güncellenir."
              : "Bu sekmedeki tüm alanları düzenleyip sağdaki Kaydet butonuyla yayına alabilirsiniz."}
          </p>
          <button
            type="button"
            onClick={handleSaveSite}
            disabled={savingSite}
            className="btn-gold px-6 py-2.5 text-sm disabled:opacity-60"
          >
            {savingSite ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
          </button>
        </div>
      )}

      {/* Aktif Sekme İçeriği */}
      {activeTab === "genel" && <GeneralSettingsTab site={site} onChange={handleSiteChange} />}
      {activeTab === "anasayfa" && <HomeAndClubTab site={site} onChange={handleSiteChange} />}
      {activeTab === "takimlar" && <TeamsAndScheduleTab site={site} onChange={handleSiteChange} />}
      {activeTab === "vitrin" && <KitsSponsorsMatchesTab site={site} onChange={handleSiteChange} />}
      {activeTab === "haberler" && <NewsManagerTab newsItems={newsItems} onReload={loadData} />}
      {activeTab === "galeri" && <GalleryManagerTab items={galleryItems} onReload={loadData} />}

      {/* Altta Yüzen (Sticky) Kaydet Barı — Değişiklik yapıldığında otomatik belirir */}
      {dirty && (
        <div className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-2xl rounded-2xl border border-gold bg-night/95 p-3.5 shadow-[0_15px_50px_rgba(0,0,0,0.85)] backdrop-blur-md md:bottom-6">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-gold-light sm:text-sm">
              Kaydedilmemiş değişiklikler var
            </span>
            <button
              type="button"
              onClick={handleSaveSite}
              disabled={savingSite}
              className="btn-gold px-6 py-2.5 text-sm disabled:opacity-60"
            >
              {savingSite ? "Kaydediliyor..." : "Şimdi Kaydet"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
