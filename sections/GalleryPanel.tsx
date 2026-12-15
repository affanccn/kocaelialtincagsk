"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { getClientAuth, isFirebaseConfigured } from "@/lib/firebase-client";
import {
  fetchAllNewsFromFirestore,
  fetchGalleryFromFirestore,
  fetchSiteContentFromFirestore,
  resetSiteContentInFirestore,
  saveSiteContentToFirestore,
  type ManagedNewsItem,
  type UploadedGalleryItem,
} from "@/lib/firestore-client";
import { defaultSiteContent, type SiteContent } from "@/lib/site-content";
import { useSiteActions } from "@/components/providers/SiteContentProvider";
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

function mapAuthError(err: unknown): string {
  const code = typeof err === "object" && err && "code" in err ? String((err as { code?: string }).code) : "";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) {
    return "E-posta veya şifre hatalı.";
  }
  if (code.includes("too-many-requests")) {
    return "Çok fazla hatalı deneme yapıldı. Lütfen biraz bekleyin.";
  }
  if (code.includes("network-request-failed")) {
    return "İnternet bağlantısı kurulamadı.";
  }
  return "Giriş başarısız. Firebase Authentication ayarlarınızı kontrol edin.";
}

export function GalleryPanel() {
  const firebaseReady = isFirebaseConfigured();
  const { refreshSite, setSiteLocal } = useSiteActions();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);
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
    const [freshSite, gItems, nItems] = await Promise.all([
      fetchSiteContentFromFirestore(),
      fetchGalleryFromFirestore(),
      fetchAllNewsFromFirestore(),
    ]);
    setSite(freshSite);
    setSiteLocal(freshSite);
    setDirty(false);
    setGalleryItems(gItems);
    setNewsItems(nItems);
  }, [setSiteLocal]);

  useEffect(() => {
    if (!firebaseReady) {
      setLoading(false);
      return;
    }
    const auth = getClientAuth();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        await loadData();
      }
      setLoading(false);
    });
    return () => unsub();
  }, [firebaseReady, loadData]);

  const handleSiteChange = useCallback((updater: (prev: SiteContent) => SiteContent) => {
    setSite((prev) => updater(prev));
    setDirty(true);
    setSiteMsg(null);
  }, []);

  const handleSaveSite = async () => {
    setSavingSite(true);
    setSiteMsg(null);
    try {
      const saved = await saveSiteContentToFirestore(site);
      setSite(saved);
      setSiteLocal(saved);
      setDirty(false);
      await refreshSite();
      setSiteMsg({ type: "ok", text: "Tüm değişiklikler Firestore'a kaydedildi ve sitede anında yayına alındı!" });
    } catch (err) {
      setSiteMsg({ type: "err", text: err instanceof Error ? err.message : "Ayarlar kaydedilemedi." });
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
      const defaults = await resetSiteContentInFirestore();
      setSite(defaults);
      setSiteLocal(defaults);
      setDirty(false);
      setSiteMsg({ type: "ok", text: "Site ayarları varsayılanlara döndürüldü." });
    } catch (err) {
      setSiteMsg({ type: "err", text: err instanceof Error ? err.message : "Sıfırlanamadı." });
    } finally {
      setSavingSite(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseReady) {
      setAuthError("Firebase Web Config tanımlanmamış.");
      return;
    }
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(getClientAuth(), email.trim(), password);
      setPassword("");
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    if (!firebaseReady) return;
    await signOut(getClientAuth());
    setUser(null);
  };

  if (loading) {
    return <div className="card p-8 text-center text-chalk/70">Yönetim paneli yükleniyor…</div>;
  }

  if (!firebaseReady) {
    return (
      <div className="card mx-auto max-w-xl space-y-3 p-6 sm:p-8">
        <p className="eyebrow">Firebase Kurulumu Bekleniyor</p>
        <h2 className="text-3xl">FIREBASE BAĞLANTISI GEREKLİ</h2>
        <p className="text-sm leading-relaxed text-chalk/75">
          Yönetim panelinin çalışması için Firebase Console → <strong>altincagsk</strong> projenizde:
        </p>
        <ol className="list-inside list-decimal space-y-1.5 text-sm text-chalk/80">
          <li>
            <strong>Build → Firestore Database → Create database</strong> (ücretsiz Spark planı) ile veritabanını açın.
          </li>
          <li>
            <strong>Build → Authentication → Sign-in method</strong> bölümünden <strong>Email/Password</strong>{" "}
            seçeneğini etkinleştirip bir yönetici kullanıcısı ekleyin.
          </li>
          <li>
            <strong>Project Settings → Your apps → Web app</strong> bilgilerini GitHub Secrets / ortam değişkenlerine (
            <code>NEXT_PUBLIC_FIREBASE_API_KEY</code>, <code>NEXT_PUBLIC_FIREBASE_APP_ID</code>) ekleyin.
          </li>
        </ol>
      </div>
    );
  }

  if (!user) {
    return (
      <form onSubmit={handleLogin} className="card mx-auto max-w-md p-6 sm:p-8">
        <p className="eyebrow">Yönetim Girişi</p>
        <h2 className="mt-2 text-4xl">KULÜP YÖNETİM PANELİ</h2>
        <p className="mt-2 text-sm text-chalk/65">
          Sitedeki tüm metinleri, iletişim bilgilerini, antrenörleri, antrenman programını, formaları, haberleri ve
          fotoğraf galerisini yönetmek için yetkili hesabınızla giriş yapın.
        </p>

        <div className="mt-6">
          <label htmlFor="panel-email" className="text-xs uppercase tracking-wider text-chalk/60">
            E-posta
          </label>
          <input
            id="panel-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@altincagsk.com"
            className="mt-2 w-full rounded-xl border border-chalk/20 bg-night/80 px-4 py-3 text-base text-chalk focus:border-gold focus:outline-none"
          />
        </div>

        <div className="mt-4">
          <label htmlFor="panel-pass" className="text-xs uppercase tracking-wider text-chalk/60">
            Şifre
          </label>
          <input
            id="panel-pass"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Şifrenizi girin"
            className="mt-2 w-full rounded-xl border border-chalk/20 bg-night/80 px-4 py-3 text-base text-chalk focus:border-gold focus:outline-none"
          />
        </div>

        {authError && <p className="mt-3 text-sm text-red-400">{authError}</p>}

        <button type="submit" disabled={signingIn} className="btn-gold mt-6 w-full py-3.5 text-base disabled:opacity-60">
          {signingIn ? "Giriş yapılıyor..." : "Giriş Yap"}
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
            Firebase Spark (Firestore) Aktif
          </span>
          {user.email && <span className="text-xs text-chalk/55">{user.email}</span>}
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

      {/* 6 Sekmeli Navigasyon */}
      <nav
        aria-label="Panel bölümleri"
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-chalk/10 bg-pitch-950/85 p-1.5 sm:grid-cols-3 lg:grid-cols-6"
      >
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

      {/* Üst Kaydet Barı */}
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

      {/* Altta Yüzen (Sticky) Kaydet Barı */}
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
