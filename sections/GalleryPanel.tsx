"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Match, NewsItem } from "@/content/site";
import type { StorageMode, UploadedGalleryItem } from "@/lib/gallery-store";
import type { UploadedNewsItem } from "@/lib/news-store";
import { CloseIcon } from "@/components/ui/Icons";
import { cn, formatDate, formatTime } from "@/lib/utils";

const NEWS_CATEGORIES: NewsItem["category"][] = ["Duyuru", "Akademi", "Maç", "Kulüp"];

/** Telefondan seçilen büyük fotoğrafları yüklemeden önce tarayıcıda sıkıştırır (maks 1600px, JPEG). */
async function compressImage(file: File): Promise<{ blob: Blob; ratio: number }> {
  const bitmap = await createImageBitmap(file);
  const ratio = bitmap.width / bitmap.height;
  const maxSide = 1600;
  let w = bitmap.width;
  let h = bitmap.height;
  if (w > maxSide || h > maxSide) {
    if (w >= h) {
      h = Math.round((h * maxSide) / w);
      w = maxSide;
    } else {
      w = Math.round((w * maxSide) / h);
      h = maxSide;
    }
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return { blob: file, ratio };
  }
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.86),
  );
  return { blob, ratio: Number(ratio.toFixed(3)) };
}

export function GalleryPanel() {
  const fileRef = useRef<HTMLInputElement>(null);
  const newsFileRef = useRef<HTMLInputElement>(null);
  const excelRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [storageMode, setStorageMode] = useState<StorageMode>("local");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"galeri" | "haberler" | "fikstur">("galeri");

  // Galeri state
  const [items, setItems] = useState<UploadedGalleryItem[]>([]);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Haber state
  const [newsItems, setNewsItems] = useState<UploadedNewsItem[]>([]);
  const [newsTitle, setNewsTitle] = useState("");
  const [newsCategory, setNewsCategory] = useState<NewsItem["category"]>("Duyuru");
  const [newsDate, setNewsDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newsExcerpt, setNewsExcerpt] = useState("");
  const [newsBody, setNewsBody] = useState("");
  const [newsCover, setNewsCover] = useState<File | null>(null);
  const [newsSaving, setNewsSaving] = useState(false);
  const [newsStatus, setNewsStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Fikstür (KASKF) state
  const [matchItems, setMatchItems] = useState<Match[]>([]);
  const [syncingKaskf, setSyncingKaskf] = useState(false);
  const [matchStatus, setMatchStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [scoreDrafts, setScoreDrafts] = useState<Record<string, { home: string; away: string }>>({});

  const loadData = useCallback(async () => {
    const [gRes, nRes, mRes] = await Promise.all([
      fetch("/api/gallery", { cache: "no-store" }),
      fetch("/api/news", { cache: "no-store" }),
      fetch("/api/matches", { cache: "no-store" }),
    ]);
    if (gRes.ok) {
      const data = (await gRes.json()) as { items: UploadedGalleryItem[] };
      setItems(data.items ?? []);
    }
    if (nRes.ok) {
      const data = (await nRes.json()) as { items: UploadedNewsItem[] };
      setNewsItems(data.items ?? []);
    }
    if (mRes.ok) {
      const data = (await mRes.json()) as { items: Match[] };
      const list = data.items ?? [];
      setMatchItems(list);
      const drafts: Record<string, { home: string; away: string }> = {};
      for (const m of list) {
        drafts[m.id] = {
          home: m.score ? String(m.score.home) : "",
          away: m.score ? String(m.score.away) : "",
        };
      }
      setScoreDrafts(drafts);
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

  /* ---- Galeri handlers ---- */
  const handleGalleryFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setStatus(null);
    let okCount = 0;
    let lastError = "";

    for (const file of Array.from(files)) {
      try {
        const { blob, ratio } = await compressImage(file);
        const fd = new FormData();
        fd.append("file", new File([blob], "photo.jpg", { type: "image/jpeg" }));
        fd.append("caption", caption.trim() || "Altınçağ SK");
        fd.append("ratio", String(ratio));

        const res = await fetch("/api/gallery", { method: "POST", body: fd });
        if (!res.ok) {
          const d = (await res.json().catch(() => ({}))) as { error?: string };
          lastError = d.error ?? "Yüklenemedi.";
        } else {
          okCount++;
        }
      } catch {
        lastError = "Fotoğraf işlenemedi.";
      }
    }

    if (fileRef.current) fileRef.current.value = "";
    setUploading(false);

    if (okCount > 0) {
      setCaption("");
      await loadData();
      setStatus({ type: "ok", text: `${okCount} fotoğraf galeriye eklendi!` });
    } else if (lastError) {
      setStatus({ type: "err", text: lastError });
    }
  };

  const handleDeletePhoto = async (id: string) => {
    const res = await fetch(`/api/gallery?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== id));
      setStatus({ type: "ok", text: "Fotoğraf galeriden kaldırıldı." });
    }
  };

  /* ---- Haberler handlers ---- */
  const handleNewsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsSaving(true);
    setNewsStatus(null);

    try {
      const fd = new FormData();
      fd.append("title", newsTitle);
      fd.append("category", newsCategory);
      fd.append("date", newsDate);
      fd.append("excerpt", newsExcerpt);
      fd.append("body", newsBody);

      if (newsCover) {
        const { blob } = await compressImage(newsCover);
        fd.append("file", new File([blob], "cover.jpg", { type: "image/jpeg" }));
      }

      const res = await fetch("/api/news", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setNewsStatus({ type: "err", text: data.error ?? "Haber eklenemedi." });
      } else {
        setNewsTitle("");
        setNewsExcerpt("");
        setNewsBody("");
        setNewsCover(null);
        if (newsFileRef.current) newsFileRef.current.value = "";
        await loadData();
        setNewsStatus({ type: "ok", text: "Haber yayınlandı!" });
      }
    } catch {
      setNewsStatus({ type: "err", text: "Bağlantı hatası oluştu." });
    } finally {
      setNewsSaving(false);
    }
  };

  const handleDeleteNews = async (slug: string) => {
    const res = await fetch(`/api/news?slug=${encodeURIComponent(slug)}`, { method: "DELETE" });
    if (res.ok) {
      setNewsItems((prev) => prev.filter((item) => item.slug !== slug));
      setNewsStatus({ type: "ok", text: "Haber silindi." });
    }
  };

  /* ---- Fikstür (KASKF) handlers ---- */
  const handleSyncKaskf = async () => {
    setSyncingKaskf(true);
    setMatchStatus(null);
    try {
      const res = await fetch("/api/matches/sync-kaskf", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setMatchStatus({ type: "err", text: data.error ?? "KASKF'den çekilemedi." });
      } else {
        await loadData();
        setMatchStatus({ type: "ok", text: data.message ?? "Fikstür güncellendi!" });
      }
    } catch {
      setMatchStatus({ type: "err", text: "Bağlantı hatası oluştu." });
    } finally {
      setSyncingKaskf(false);
    }
  };

  const handleExcelUpload = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setSyncingKaskf(true);
    setMatchStatus(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/matches/sync-kaskf", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setMatchStatus({ type: "err", text: data.error ?? "Excel okunamadı." });
      } else {
        await loadData();
        setMatchStatus({ type: "ok", text: data.message ?? "Excel içe aktarıldı!" });
      }
    } catch {
      setMatchStatus({ type: "err", text: "Dosya yüklenemedi." });
    } finally {
      if (excelRef.current) excelRef.current.value = "";
      setSyncingKaskf(false);
    }
  };

  const handleSaveScore = async (id: string) => {
    const d = scoreDrafts[id];
    const hasBoth = d && d.home.trim() !== "" && d.away.trim() !== "";
    const res = await fetch("/api/matches", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        home: hasBoth ? Number(d.home) : null,
        away: hasBoth ? Number(d.away) : null,
      }),
    });
    if (res.ok) {
      await loadData();
      setMatchStatus({ type: "ok", text: "Skor kaydedildi." });
    }
  };

  const handleDeleteMatch = async (id: string) => {
    const res = await fetch(`/api/matches?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setMatchItems((prev) => prev.filter((m) => m.id !== id));
      setMatchStatus({ type: "ok", text: "Maç silindi." });
    }
  };

  if (loading) {
    return <div className="card p-8 text-center text-chalk/70">Yükleniyor…</div>;
  }

  if (!authed) {
    return (
      <form onSubmit={handleLogin} className="card mx-auto max-w-md p-6 sm:p-8">
        <p className="eyebrow">Yönetim Girişi</p>
        <h2 className="mt-2 text-4xl">KULÜP PANELİ</h2>
        <p className="mt-2 text-sm text-chalk/65">
          Telefondan veya bilgisayardan galeri, haber ve KASKF fikstürünü yönetmek için panel şifresini girin.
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

  return (
    <div className="space-y-8">
      {/* Üst bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-condensed text-xs font-bold uppercase tracking-[0.2em] text-gold-light">
            {storageMode === "blob"
              ? "Depolama: Vercel Blob (Aktif)"
              : storageMode === "local"
                ? "Depolama: Yerel Klasör"
                : "Vercel Blob Kurulumu Bekleniyor"}
          </span>
          <Link href="/galeri" className="rounded-full border border-chalk/20 px-3 py-1 text-xs text-chalk/80 hover:border-gold hover:text-gold-light">
            Galeri →
          </Link>
          <Link href="/haberler" className="rounded-full border border-chalk/20 px-3 py-1 text-xs text-chalk/80 hover:border-gold hover:text-gold-light">
            Haberler →
          </Link>
          <Link href="/maclar" className="rounded-full border border-chalk/20 px-3 py-1 text-xs text-chalk/80 hover:border-gold hover:text-gold-light">
            Maçlar →
          </Link>
        </div>
        <button type="button" onClick={handleLogout} className="text-xs uppercase tracking-widest text-chalk/60 hover:text-gold-light">
          Çıkış Yap
        </button>
      </div>

      {/* Sekmeler: Galeri / Haberler / Fikstür */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-chalk/10 bg-pitch-950/80 p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("galeri")}
          className={cn(
            "rounded-xl py-3 font-condensed text-sm font-bold uppercase tracking-[0.14em] transition-colors sm:text-base",
            activeTab === "galeri" ? "bg-gold text-night" : "text-chalk/75 hover:text-chalk",
          )}
        >
          Galeri ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("haberler")}
          className={cn(
            "rounded-xl py-3 font-condensed text-sm font-bold uppercase tracking-[0.14em] transition-colors sm:text-base",
            activeTab === "haberler" ? "bg-gold text-night" : "text-chalk/75 hover:text-chalk",
          )}
        >
          Haberler ({newsItems.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("fikstur")}
          className={cn(
            "rounded-xl py-3 font-condensed text-sm font-bold uppercase tracking-[0.14em] transition-colors sm:text-base",
            activeTab === "fikstur" ? "bg-gold text-night" : "text-chalk/75 hover:text-chalk",
          )}
        >
          Fikstür ({matchItems.length})
        </button>
      </div>

      {storageMode === "unconfigured-vercel" && (
        <div className="rounded-2xl border border-gold/50 bg-gold/10 p-5 text-sm text-chalk">
          <p className="font-bold text-gold-light">Tek adımlık kurulum gerekli:</p>
          <p className="mt-1 text-chalk/85">
            Vercel panelinde projenize girip <strong>Storage → Create Database → Blob (Public)</strong> oluşturup
            bağlayın ve yeniden deploy edin.
          </p>
        </div>
      )}

      {activeTab === "galeri" && (
        <>
          <div className="card p-6 sm:p-8">
            <p className="eyebrow">Yeni Fotoğraf Ekle</p>
            <h2 className="mt-1 text-3xl sm:text-4xl">TELEFONDAN YÜKLE</h2>

            <div className="mt-5">
              <label htmlFor="photo-caption" className="text-xs uppercase tracking-wider text-chalk/65">
                Açıklama / Başlık (İsteğe Bağlı)
              </label>
              <input
                id="photo-caption"
                type="text"
                maxLength={80}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Örn. U14 Lig Maçı, Akademi Antrenmanı..."
                className="mt-2 w-full rounded-xl border border-chalk/15 bg-night/80 px-4 py-3 text-base text-chalk placeholder:text-chalk/35 focus:border-gold focus:outline-none"
              />
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleGalleryFiles(e.target.files)}
              className="sr-only"
              id="gallery-file-input"
            />

            <label
              htmlFor="gallery-file-input"
              className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold/45 bg-night/60 px-6 py-10 text-center transition-colors hover:border-gold hover:bg-gold/5"
            >
              <span className="font-display text-3xl uppercase text-gold-light">
                {uploading ? "YÜKLENİYOR..." : "FOTOĞRAF SEÇ / ÇEK"}
              </span>
              <span className="mt-2 text-sm text-chalk/65">
                Telefon galerisinden birden fazla Instagram fotoğrafı seçebilirsin (otomatik optimize edilir).
              </span>
            </label>

            {status && (
              <p
                role="status"
                className={`mt-4 rounded-xl px-4 py-2.5 text-sm ${
                  status.type === "ok"
                    ? "border border-gold/40 bg-gold/15 text-gold-light"
                    : "border border-red-400/40 bg-red-500/10 text-red-300"
                }`}
              >
                {status.text}
              </p>
            )}
          </div>

          <div>
            <h3 className="mb-4 text-3xl">YÜKLENEN FOTOĞRAFLAR ({items.length})</h3>
            {items.length === 0 ? (
              <div className="card p-8 text-center text-sm text-chalk/60">
                Henüz panelden fotoğraf yüklenmedi. Yukarıdaki alandan ilk fotoğrafını ekle!
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {items.map((item) => (
                  <div key={item.id} className="card group relative overflow-hidden">
                    <div className="relative aspect-square w-full">
                      <Image src={item.src} alt={item.alt} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover" />
                    </div>
                    <div className="flex items-center justify-between gap-2 p-3">
                      <p className="truncate text-xs text-chalk/85">{item.caption}</p>
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(item.id)}
                        aria-label={`${item.caption} fotoğrafını sil`}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-red-400/30 bg-red-500/10 text-red-300 hover:bg-red-500/25"
                      >
                        <CloseIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === "haberler" && (
        <>
          <form onSubmit={handleNewsSubmit} className="card space-y-5 p-6 sm:p-8">
            <div>
              <p className="eyebrow">Yeni Haber / Duyuru</p>
              <h2 className="mt-1 text-3xl sm:text-4xl">HABER YAYINLA</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="news-title" className="text-xs uppercase tracking-wider text-chalk/65">
                  Başlık *
                </label>
                <input
                  id="news-title"
                  type="text"
                  required
                  maxLength={120}
                  value={newsTitle}
                  onChange={(e) => setNewsTitle(e.target.value)}
                  placeholder="Örn. U14 Takımımızdan Farklı Galibiyet!"
                  className="mt-1.5 w-full rounded-xl border border-chalk/15 bg-night/80 px-4 py-3 text-base text-chalk placeholder:text-chalk/35 focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="news-category" className="text-xs uppercase tracking-wider text-chalk/65">
                  Kategori
                </label>
                <select
                  id="news-category"
                  value={newsCategory}
                  onChange={(e) => setNewsCategory(e.target.value as NewsItem["category"])}
                  className="mt-1.5 w-full rounded-xl border border-chalk/15 bg-night/80 px-4 py-3 text-base text-chalk focus:border-gold focus:outline-none"
                >
                  {NEWS_CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-night text-chalk">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="news-date" className="text-xs uppercase tracking-wider text-chalk/65">
                  Tarih
                </label>
                <input
                  id="news-date"
                  type="date"
                  value={newsDate}
                  onChange={(e) => setNewsDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-chalk/15 bg-night/80 px-4 py-3 text-base text-chalk focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="news-excerpt" className="text-xs uppercase tracking-wider text-chalk/65">
                Kısa Özet (İsteğe Bağlı)
              </label>
              <input
                id="news-excerpt"
                type="text"
                maxLength={180}
                value={newsExcerpt}
                onChange={(e) => setNewsExcerpt(e.target.value)}
                placeholder="Kartlarda görünecek 1-2 cümlelik özet"
                className="mt-1.5 w-full rounded-xl border border-chalk/15 bg-night/80 px-4 py-3 text-sm text-chalk placeholder:text-chalk/35 focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="news-body" className="text-xs uppercase tracking-wider text-chalk/65">
                Haber Metni * (Her satır yeni paragraf olur)
              </label>
              <textarea
                id="news-body"
                required
                rows={5}
                value={newsBody}
                onChange={(e) => setNewsBody(e.target.value)}
                placeholder="Haberin veya duyurunun detaylarını buraya yazın..."
                className="mt-1.5 w-full rounded-xl border border-chalk/15 bg-night/80 px-4 py-3 text-base text-chalk placeholder:text-chalk/35 focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="news-cover" className="text-xs uppercase tracking-wider text-chalk/65">
                Kapak Fotoğrafı (İsteğe Bağlı)
              </label>
              <input
                ref={newsFileRef}
                id="news-cover"
                type="file"
                accept="image/*"
                onChange={(e) => setNewsCover(e.target.files?.[0] ?? null)}
                className="mt-1.5 block w-full rounded-xl border border-chalk/15 bg-night/80 px-4 py-2.5 text-sm text-chalk file:mr-4 file:rounded-full file:border-0 file:bg-gold file:px-4 file:py-1.5 file:font-condensed file:text-xs file:font-bold file:uppercase file:tracking-wider file:text-night"
              />
            </div>

            {newsStatus && (
              <p
                role="status"
                className={`rounded-xl px-4 py-2.5 text-sm ${
                  newsStatus.type === "ok"
                    ? "border border-gold/40 bg-gold/15 text-gold-light"
                    : "border border-red-400/40 bg-red-500/10 text-red-300"
                }`}
              >
                {newsStatus.text}
              </p>
            )}

            <button type="submit" disabled={newsSaving} className="btn-gold w-full py-3.5 text-base disabled:opacity-60">
              {newsSaving ? "Yayınlanıyor..." : "Haberi Yayınla"}
            </button>
          </form>

          <div>
            <h3 className="mb-4 text-3xl">PANELDEN EKLENEN HABERLER ({newsItems.length})</h3>
            {newsItems.length === 0 ? (
              <div className="card p-8 text-center text-sm text-chalk/60">
                Henüz panelden haber eklenmedi. Yukarıdaki formdan ilk haberini yayınla!
              </div>
            ) : (
              <div className="space-y-3">
                {newsItems.map((n) => (
                  <div key={n.slug} className="card flex items-center justify-between gap-4 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-chalk/55">
                        <span className="rounded-full bg-gold/15 px-2.5 py-0.5 font-condensed font-bold uppercase tracking-wider text-gold-light">
                          {n.category}
                        </span>
                        <span>{formatDate(n.date)}</span>
                      </div>
                      <Link href={`/haberler/${n.slug}`} className="mt-1 block truncate font-display text-2xl text-chalk hover:text-gold-light">
                        {n.title}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteNews(n.slug)}
                      aria-label={`${n.title} haberini sil`}
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-red-400/30 bg-red-500/10 text-red-300 hover:bg-red-500/25"
                    >
                      <CloseIcon className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === "fikstur" && (
        <>
          <div className="card space-y-5 p-6 sm:p-8">
            <div>
              <p className="eyebrow">KASKF Haftalık Program</p>
              <h2 className="mt-1 text-3xl sm:text-4xl">OTOMATİK FİKSTÜR ÇEK</h2>
              <p className="mt-2 text-sm text-chalk/70">
                <a
                  href="https://www.kaskf.org/HaftalikProgram"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold-light underline"
                >
                  kaskf.org/HaftalikProgram
                </a>{" "}
                sitesindeki en güncel haftalık Excel dosyasını otomatik indirir, içinden yalnızca{" "}
                <strong>Kocaeli Altınçağ</strong> maçlarını ayıklayıp siteye ekler.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleSyncKaskf}
                disabled={syncingKaskf}
                className="btn-gold px-6 py-3.5 text-base disabled:opacity-60"
              >
                {syncingKaskf ? "KASKF'den Çekiliyor..." : "KASKF'den Bu Haftayı Çek"}
              </button>

              <input
                ref={excelRef}
                type="file"
                accept=".xls,.xlsx"
                onChange={(e) => handleExcelUpload(e.target.files)}
                className="sr-only"
                id="kaskf-excel-input"
              />
              <label
                htmlFor="kaskf-excel-input"
                className="btn-ghost cursor-pointer px-5 py-3.5 text-sm"
              >
                Excel Dosyası (.xls / .xlsx) Yükle
              </label>
            </div>

            {matchStatus && (
              <p
                role="status"
                className={`rounded-xl px-4 py-2.5 text-sm ${
                  matchStatus.type === "ok"
                    ? "border border-gold/40 bg-gold/15 text-gold-light"
                    : "border border-red-400/40 bg-red-500/10 text-red-300"
                }`}
              >
                {matchStatus.text}
              </p>
            )}
          </div>

          <div>
            <h3 className="mb-4 text-3xl">KAYITLI MAÇLAR ({matchItems.length})</h3>
            {matchItems.length === 0 ? (
              <div className="card p-8 text-center text-sm text-chalk/60">
                Henüz KASKF&apos;den maç çekilmedi. Yukarıdaki &quot;KASKF&apos;den Bu Haftayı Çek&quot; butonuna bas!
              </div>
            ) : (
              <div className="space-y-3">
                {matchItems.map((m) => {
                  const draft = scoreDrafts[m.id] ?? { home: "", away: "" };
                  return (
                    <div key={m.id} className="card p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-chalk/60">
                        <span className="font-condensed font-bold uppercase tracking-wider text-gold-light">
                          {m.competition}
                        </span>
                        <span>
                          {formatDate(m.date)} · {formatTime(m.date)} · {m.venue}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="font-display text-2xl text-chalk">
                          {m.home} <span className="text-gold/70">vs</span> {m.away}
                        </p>

                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={2}
                            aria-label="Ev sahibi skoru"
                            placeholder="-"
                            value={draft.home}
                            onChange={(e) =>
                              setScoreDrafts((prev) => ({
                                ...prev,
                                [m.id]: { ...draft, home: e.target.value.replace(/\D/g, "") },
                              }))
                            }
                            className="h-9 w-11 rounded-lg border border-chalk/20 bg-night/80 text-center font-display text-lg text-gold-light focus:border-gold focus:outline-none"
                          />
                          <span className="text-chalk/50">–</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={2}
                            aria-label="Misafir skoru"
                            placeholder="-"
                            value={draft.away}
                            onChange={(e) =>
                              setScoreDrafts((prev) => ({
                                ...prev,
                                [m.id]: { ...draft, away: e.target.value.replace(/\D/g, "") },
                              }))
                            }
                            className="h-9 w-11 rounded-lg border border-chalk/20 bg-night/80 text-center font-display text-lg text-gold-light focus:border-gold focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveScore(m.id)}
                            className="rounded-lg bg-gold px-3 py-1.5 font-condensed text-xs font-bold uppercase tracking-wider text-night hover:bg-gold-light"
                          >
                            Skor Kaydet
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMatch(m.id)}
                            aria-label="Maçı sil"
                            className="grid h-9 w-9 place-items-center rounded-lg border border-red-400/30 bg-red-500/10 text-red-300 hover:bg-red-500/25"
                          >
                            <CloseIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
