"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "@/components/ui/SafeImage";
import type { NewsItem } from "@/content/site";
import {
  addNewsToFirestore,
  removeNewsFromFirestore,
  updateNewsInFirestore,
  type ManagedNewsItem,
} from "@/lib/firestore-client";
import { CloseIcon } from "@/components/ui/Icons";
import { formatDate } from "@/lib/utils";
import { compressImageToDataUrl, inputCls, labelCls } from "./panel-utils";

const NEWS_CATEGORIES: NewsItem["category"][] = ["Duyuru", "Akademi", "Maç", "Kulüp"];

export function NewsManagerTab({
  newsItems,
  onReload,
}: {
  newsItems: ManagedNewsItem[];
  onReload: () => Promise<void>;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<NewsItem["category"]>("Duyuru");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [existingImage, setExistingImage] = useState<string>("");
  const [removeImage, setRemoveImage] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const resetForm = () => {
    setEditingSlug(null);
    setTitle("");
    setCategory("Duyuru");
    setDate(new Date().toISOString().slice(0, 10));
    setExcerpt("");
    setBody("");
    setExistingImage("");
    setRemoveImage(false);
    setCoverFile(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const startEdit = (item: ManagedNewsItem) => {
    setEditingSlug(item.slug);
    setTitle(item.title);
    setCategory(item.category);
    setDate(item.date);
    setExcerpt(item.excerpt);
    setBody(item.body.join("\n\n"));
    setExistingImage(item.image ?? "");
    setRemoveImage(false);
    setCoverFile(null);
    if (fileRef.current) fileRef.current.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      let imageDataUrl: string | undefined;
      if (coverFile) {
        const compressed = await compressImageToDataUrl(coverFile);
        imageDataUrl = compressed.dataUrl;
      }

      if (editingSlug) {
        const updated = await updateNewsInFirestore({
          slug: editingSlug,
          title,
          category,
          date,
          excerpt,
          bodyText: body,
          imageUrl: existingImage || undefined,
          removeImage,
          imageDataUrl,
        });
        if (!updated) throw new Error("Haber bulunamadı.");
        resetForm();
        await onReload();
        setStatus({ type: "ok", text: "Haber güncellendi!" });
      } else {
        await addNewsToFirestore({
          title,
          category,
          date,
          excerpt,
          bodyText: body,
          imageUrl: existingImage || undefined,
          imageDataUrl,
        });
        resetForm();
        await onReload();
        setStatus({ type: "ok", text: "Yeni haber yayınlandı!" });
      }
    } catch (err) {
      setStatus({ type: "err", text: err instanceof Error ? err.message : "İşlem başarısız oldu." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug: string, itemTitle: string) => {
    if (!window.confirm(`"${itemTitle}" haberini silmek istediğinize emin misiniz?`)) return;
    try {
      const ok = await removeNewsFromFirestore(slug);
      if (ok) {
        if (editingSlug === slug) resetForm();
        await onReload();
        setStatus({ type: "ok", text: "Haber silindi." });
      }
    } catch (err) {
      setStatus({ type: "err", text: err instanceof Error ? err.message : "Haber silinemedi." });
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="card space-y-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow">{editingSlug ? "Haberi Düzenle" : "Yeni Haber / Duyuru"}</p>
            <h2 className="mt-1 text-3xl sm:text-4xl">
              {editingSlug ? "HABERİ GÜNCELLE" : "HABER YAYINLA"}
            </h2>
          </div>
          {editingSlug && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-chalk/25 px-4 py-1.5 text-xs text-chalk/80 hover:border-gold hover:text-gold-light"
            >
              Düzenlemeyi İptal Et (+ Yeni Haber)
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="news-title" className={labelCls}>
              Başlık *
            </label>
            <input
              id="news-title"
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn. U14 Takımımızdan Önemli Mücadele"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="news-category" className={labelCls}>
              Kategori
            </label>
            <select
              id="news-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as NewsItem["category"])}
              className={inputCls}
            >
              {NEWS_CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-night text-chalk">
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="news-date" className={labelCls}>
              Tarih
            </label>
            <input
              id="news-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="news-excerpt" className={labelCls}>
            Kısa Özet (Kartlarda görünür)
          </label>
          <input
            id="news-excerpt"
            type="text"
            maxLength={200}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Boş bırakılırsa ilk paragraftan otomatik alınır"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="news-body" className={labelCls}>
            Haber Metni * (Her boş satır yeni paragraf olur)
          </label>
          <textarea
            id="news-body"
            required
            rows={6}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Haberin veya duyurunun detaylarını yazın..."
            className={inputCls}
          />
        </div>

        <div className="space-y-3 rounded-xl border border-chalk/10 bg-night/55 p-4">
          <label htmlFor="news-cover" className={labelCls}>
            Kapak Fotoğrafı (İsteğe Bağlı)
          </label>

          {existingImage && !removeImage && !coverFile && (
            <div className="flex items-center gap-3">
              <div className="relative h-16 w-24 overflow-hidden rounded-lg border border-gold/35">
                <Image src={existingImage} alt="Mevcut kapak" fill sizes="96px" className="object-cover" />
              </div>
              <button
                type="button"
                onClick={() => setRemoveImage(true)}
                className="rounded-full border border-red-400/35 px-3 py-1 text-xs text-red-300 hover:bg-red-500/15"
              >
                Mevcut Görseli Kaldır
              </button>
            </div>
          )}

          <input
            ref={fileRef}
            id="news-cover"
            type="file"
            accept="image/*"
            onChange={(e) => {
              setCoverFile(e.target.files?.[0] ?? null);
              setRemoveImage(false);
            }}
            className="block w-full rounded-xl border border-chalk/15 bg-night/80 px-4 py-2.5 text-sm text-chalk file:mr-4 file:rounded-full file:border-0 file:bg-gold file:px-4 file:py-1.5 file:font-condensed file:text-xs file:font-bold file:uppercase file:tracking-wider file:text-night"
          />
        </div>

        {status && (
          <p
            role="status"
            className={`rounded-xl px-4 py-2.5 text-sm ${
              status.type === "ok"
                ? "border border-gold/40 bg-gold/15 text-gold-light"
                : "border border-red-400/40 bg-red-500/10 text-red-300"
            }`}
          >
            {status.text}
          </p>
        )}

        <button type="submit" disabled={saving} className="btn-gold w-full py-3.5 text-base disabled:opacity-60">
          {saving ? "Kaydediliyor..." : editingSlug ? "Değişiklikleri Kaydet" : "Haberi Yayınla"}
        </button>
      </form>

      <div>
        <h3 className="mb-4 text-3xl">TÜM HABERLER ({newsItems.length})</h3>
        {newsItems.length === 0 ? (
          <div className="card p-8 text-center text-sm text-chalk/60">
            Henüz haber bulunmuyor. Yukarıdaki formdan yeni haber yayınlayabilirsiniz.
          </div>
        ) : (
          <div className="space-y-3">
            {newsItems.map((n) => (
              <div key={n.slug} className="card flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {n.image && (
                    <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-chalk/15">
                      <Image src={n.image} alt={n.title} fill sizes="80px" className="object-cover" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-chalk/55">
                      <span className="rounded-full bg-gold/15 px-2.5 py-0.5 font-condensed font-bold uppercase tracking-wider text-gold-light">
                        {n.category}
                      </span>
                      <span>{formatDate(n.date)}</span>
                    </div>
                    <Link
                      href={`/haberler/${n.slug}`}
                      className="mt-1 block truncate font-display text-2xl text-chalk hover:text-gold-light"
                    >
                      {n.title}
                    </Link>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(n)}
                    className="rounded-lg border border-gold/40 bg-gold/10 px-3.5 py-2 font-condensed text-xs font-bold uppercase tracking-wider text-gold-light hover:bg-gold hover:text-night"
                  >
                    Düzenle
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(n.slug, n.title)}
                    aria-label={`${n.title} haberini sil`}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-red-400/30 bg-red-500/10 text-red-300 hover:bg-red-500/25"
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
