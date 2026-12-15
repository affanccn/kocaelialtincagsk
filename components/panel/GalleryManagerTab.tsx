"use client";

import { useRef, useState } from "react";
import Image from "@/components/ui/SafeImage";
import {
  addGalleryPhotoToFirestore,
  removeGalleryPhotoFromFirestore,
  updateGalleryCaptionInFirestore,
  type UploadedGalleryItem,
} from "@/lib/firestore-client";
import { CloseIcon } from "@/components/ui/Icons";
import { compressImageToDataUrl, inputCls, labelCls } from "./panel-utils";

export function GalleryManagerTab({
  items,
  onReload,
}: {
  items: UploadedGalleryItem[];
  onReload: () => Promise<void>;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCaption, setEditCaption] = useState("");
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleGalleryFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setStatus(null);
    let okCount = 0;
    let lastError = "";

    for (const rawFile of Array.from(files)) {
      try {
        const { dataUrl, ratio } = await compressImageToDataUrl(rawFile);
        await addGalleryPhotoToFirestore({
          dataUrl,
          caption: caption.trim() || "Altınçağ SK",
          ratio,
        });
        okCount++;
      } catch (err) {
        lastError = err instanceof Error ? err.message : "Fotoğraf yüklenemedi.";
      }
    }

    if (fileRef.current) fileRef.current.value = "";
    setUploading(false);

    if (okCount > 0) {
      setCaption("");
      await onReload();
      setStatus({ type: "ok", text: `${okCount} fotoğraf galeriye eklendi!` });
    } else if (lastError) {
      setStatus({ type: "err", text: lastError });
    }
  };

  const handleSaveCaption = async (id: string) => {
    try {
      const updated = await updateGalleryCaptionInFirestore(id, editCaption);
      if (updated) {
        setEditingId(null);
        await onReload();
        setStatus({ type: "ok", text: "Fotoğraf açıklaması güncellendi." });
      }
    } catch (err) {
      setStatus({ type: "err", text: err instanceof Error ? err.message : "Güncellenemedi." });
    }
  };

  const handleDeletePhoto = async (id: string) => {
    if (!window.confirm("Bu fotoğrafı galeriden kaldırmak istiyor musunuz?")) return;
    try {
      const ok = await removeGalleryPhotoFromFirestore(id);
      if (ok) {
        await onReload();
        setStatus({ type: "ok", text: "Fotoğraf galeriden kaldırıldı." });
      }
    } catch (err) {
      setStatus({ type: "err", text: err instanceof Error ? err.message : "Silinemedi." });
    }
  };

  return (
    <div className="space-y-8">
      <div className="card p-5 sm:p-7">
        <p className="eyebrow">Yeni Fotoğraf Ekle</p>
        <h2 className="mt-1 text-3xl sm:text-4xl">TELEFONDAN YÜKLE</h2>

        <div className="mt-5">
          <label htmlFor="photo-caption" className={labelCls}>
            Açıklama / Başlık (İsteğe Bağlı)
          </label>
          <input
            id="photo-caption"
            type="text"
            maxLength={80}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Örn. U14 Lig Maçı, Akademi Antrenmanı..."
            className={inputCls}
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
            Telefon galerisinden birden fazla fotoğrafı aynı anda seçebilirsiniz (otomatik optimize edilir).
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
        <h3 className="mb-4 text-3xl">GALERİDEKİ FOTOĞRAFLAR ({items.length})</h3>
        {items.length === 0 ? (
          <div className="card p-8 text-center text-sm text-chalk/60">
            Henüz galeride fotoğraf yok. Yukarıdaki alandan ilk fotoğrafınızı ekleyin!
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <div key={item.id} className="card group relative flex flex-col overflow-hidden">
                <div className="relative aspect-square w-full">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                  {editingId === item.id ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editCaption}
                        onChange={(e) => setEditCaption(e.target.value)}
                        className={`${inputCls} mt-0 py-1.5 text-xs`}
                      />
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSaveCaption(item.id)}
                          className="flex-1 rounded-lg bg-gold py-1 font-condensed text-xs font-bold uppercase text-night"
                        >
                          Kaydet
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg border border-chalk/20 px-2 py-1 text-xs text-chalk/70"
                        >
                          İptal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setEditCaption(item.caption);
                        }}
                        title="Açıklamayı düzenlemek için dokunun"
                        className="min-w-0 flex-1 truncate text-left text-xs text-chalk/85 hover:text-gold-light"
                      >
                        {item.caption} ✎
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(item.id)}
                        aria-label={`${item.caption} fotoğrafını sil`}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-red-400/30 bg-red-500/10 text-red-300 hover:bg-red-500/25"
                      >
                        <CloseIcon className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
