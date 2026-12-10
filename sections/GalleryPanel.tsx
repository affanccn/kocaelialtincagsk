"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { StorageMode, UploadedGalleryItem } from "@/lib/gallery-store";
import { CloseIcon } from "@/components/ui/Icons";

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

  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [storageMode, setStorageMode] = useState<StorageMode>("local");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [items, setItems] = useState<UploadedGalleryItem[]>([]);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadGallery = useCallback(async () => {
    const res = await fetch("/api/gallery", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { items: UploadedGalleryItem[] };
      setItems(data.items ?? []);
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
          if (data.authenticated) await loadGallery();
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [loadGallery]);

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
    await loadGallery();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/session", { method: "DELETE" });
    setAuthed(false);
  };

  const handleFiles = async (files: FileList | null) => {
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
      await loadGallery();
      setStatus({ type: "ok", text: `${okCount} fotoğraf galeriye eklendi!` });
    } else if (lastError) {
      setStatus({ type: "err", text: lastError });
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/gallery?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== id));
      setStatus({ type: "ok", text: "Fotoğraf galeriden kaldırıldı." });
    }
  };

  if (loading) {
    return <div className="card p-8 text-center text-chalk/70">Yükleniyor…</div>;
  }

  if (!authed) {
    return (
      <form onSubmit={handleLogin} className="card mx-auto max-w-md p-6 sm:p-8">
        <p className="eyebrow">Yönetim Girişi</p>
        <h2 className="mt-2 text-4xl">GALERİ PANELİ</h2>
        <p className="mt-2 text-sm text-chalk/65">
          Telefondan veya bilgisayardan galeriye fotoğraf eklemek için kulüp panel şifresini girin.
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
            Galeriyi Gör →
          </Link>
        </div>
        <button type="button" onClick={handleLogout} className="text-xs uppercase tracking-widest text-chalk/60 hover:text-gold-light">
          Çıkış Yap
        </button>
      </div>

      {/* Vercel Blob uyarısı (yalnızca Vercel'de token yoksa görünür) */}
      {storageMode === "unconfigured-vercel" && (
        <div className="rounded-2xl border border-gold/50 bg-gold/10 p-5 text-sm text-chalk">
          <p className="font-bold text-gold-light">Tek adımlık kurulum gerekli:</p>
          <p className="mt-1 text-chalk/85">
            Vercel panelinde projenize girip <strong>Storage → Create Database → Blob</strong> seçin ve projeye
            bağlayın. Ardından yeniden deploy ettiğinizde telefondan yüklediğiniz tüm fotoğraflar kalıcı olarak
            kaydedilir.
          </p>
        </div>
      )}

      {/* Yükleme Kartı */}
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
          onChange={(e) => handleFiles(e.target.files)}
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

      {/* Yüklenen Fotoğraflar */}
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
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  <p className="truncate text-xs text-chalk/85">{item.caption}</p>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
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
    </div>
  );
}
