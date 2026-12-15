import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import {
  gallery as staticGallery,
  news as staticNews,
  type NewsItem,
} from "@/content/site";
import { getClientDb, isFirebaseConfigured } from "./firebase-client";
import { defaultSiteContent, mergeSiteContent, type SiteContent } from "./site-content";

export type UploadedGalleryItem = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  ratio: number;
  createdAt: string;
};

export type ManagedNewsItem = NewsItem & {
  id?: string;
  createdAt?: string;
  fromPanel?: boolean;
};

const SITE_DOC = ["site", "config"] as const;
const META_DOC = ["site", "meta"] as const;

const mediaCache = new Map<string, string>();
let siteMemCache: SiteContent | null = null;

function randomId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function slugifyTurkish(input: string): string {
  const map: Record<string, string> = {
    ç: "c",
    ğ: "g",
    ı: "i",
    İ: "i",
    ö: "o",
    ş: "s",
    ü: "u",
    Ç: "c",
    Ğ: "g",
    Ö: "o",
    Ş: "s",
    Ü: "u",
  };
  const base = input
    .replace(/[çğıİöşüÇĞÖŞÜ]/g, (ch) => map[ch] ?? ch)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "haber"}-${Date.now().toString(36).slice(-4)}`;
}

/** `undefined` alanları Firestore'un hata vermemesi için temizler. */
function stripUndefined<T>(val: T): T {
  if (Array.isArray(val)) return val.map(stripUndefined) as T;
  if (val && typeof val === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) out[k] = stripUndefined(v);
    }
    return out as T;
  }
  return val;
}

/* -------------------------------------------------------------------------- */
/*  SİTE AYARLARI                                                             */
/* -------------------------------------------------------------------------- */

export async function fetchSiteContentFromFirestore(): Promise<SiteContent> {
  if (!isFirebaseConfigured()) return defaultSiteContent;
  try {
    const db = getClientDb();
    const snap = await getDoc(doc(db, SITE_DOC[0], SITE_DOC[1]));
    if (!snap.exists()) return defaultSiteContent;
    const merged = mergeSiteContent(snap.data() as Partial<SiteContent>);
    siteMemCache = merged;
    return merged;
  } catch {
    return siteMemCache ?? defaultSiteContent;
  }
}

export async function saveSiteContentToFirestore(nextContent: Partial<SiteContent>): Promise<SiteContent> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase ayarları eksik. NEXT_PUBLIC_FIREBASE_* değişkenlerini ekleyin.");
  }
  const merged = mergeSiteContent(nextContent);
  const db = getClientDb();
  await setDoc(doc(db, SITE_DOC[0], SITE_DOC[1]), stripUndefined(merged));
  siteMemCache = merged;
  return merged;
}

export async function resetSiteContentInFirestore(): Promise<SiteContent> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase ayarları eksik.");
  }
  const db = getClientDb();
  await deleteDoc(doc(db, SITE_DOC[0], SITE_DOC[1]));
  siteMemCache = structuredClone(defaultSiteContent);
  return siteMemCache;
}

/* -------------------------------------------------------------------------- */
/*  MEDYA (Görselleri sıkıştırılmış Data URL olarak Firestore media/{id} saklar)*/
/* -------------------------------------------------------------------------- */

export async function uploadMediaToFirestore(dataUrl: string, folder: string): Promise<string> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase ayarları eksik.");
  }
  const id = randomId(`m-${folder}`);
  const db = getClientDb();
  await setDoc(doc(db, "media", id), {
    dataUrl,
    folder,
    createdAt: new Date().toISOString(),
  });
  mediaCache.set(id, dataUrl);
  return `fbmedia://${id}`;
}

export async function resolveMediaUrl(src: string): Promise<string> {
  if (!src.startsWith("fbmedia://")) return src;
  const id = src.slice("fbmedia://".length).trim();
  if (!id) return "";

  const cached = mediaCache.get(id);
  if (cached) return cached;

  if (!isFirebaseConfigured()) return "";
  try {
    const db = getClientDb();
    const snap = await getDoc(doc(db, "media", id));
    if (!snap.exists()) return "";
    const dataUrl = String((snap.data() as { dataUrl?: string }).dataUrl ?? "");
    if (dataUrl) mediaCache.set(id, dataUrl);
    return dataUrl;
  } catch {
    return "";
  }
}

async function deleteMediaIfCloud(src?: string): Promise<void> {
  if (!src || !src.startsWith("fbmedia://") || !isFirebaseConfigured()) return;
  const id = src.slice("fbmedia://".length).trim();
  if (!id) return;
  mediaCache.delete(id);
  try {
    await deleteDoc(doc(getClientDb(), "media", id));
  } catch {
    // zaten silinmiş olabilir
  }
}

/* -------------------------------------------------------------------------- */
/*  GALERİ                                                                    */
/* -------------------------------------------------------------------------- */

function getDefaultGalleryItems(): UploadedGalleryItem[] {
  return staticGallery
    .filter((g): g is typeof g & { src: string } => Boolean(g.src))
    .map((g) => ({
      id: g.id,
      src: g.src,
      alt: g.alt,
      caption: g.caption,
      ratio: g.ratio,
      createdAt: "2026-12-10T00:00:00.000Z",
    }));
}

export async function fetchGalleryFromFirestore(): Promise<UploadedGalleryItem[]> {
  if (!isFirebaseConfigured()) return getDefaultGalleryItems();
  try {
    const db = getClientDb();
    const [qSnap, metaSnap] = await Promise.all([
      getDocs(query(collection(db, "gallery"), orderBy("createdAt", "desc"))),
      getDoc(doc(db, META_DOC[0], META_DOC[1])),
    ]);

    if (!qSnap.empty) {
      return qSnap.docs.map((d) => ({ ...(d.data() as UploadedGalleryItem), id: d.id }));
    }

    const seeded = Boolean((metaSnap.data() as { gallerySeeded?: boolean } | undefined)?.gallerySeeded);
    return seeded ? [] : getDefaultGalleryItems();
  } catch {
    return getDefaultGalleryItems();
  }
}

async function ensureGallerySeededIfNeeded(): Promise<void> {
  const db = getClientDb();
  const metaRef = doc(db, META_DOC[0], META_DOC[1]);
  const metaSnap = await getDoc(metaRef);
  if (metaSnap.exists() && (metaSnap.data() as { gallerySeeded?: boolean }).gallerySeeded) return;

  const existing = await getDocs(collection(db, "gallery"));
  const batch = writeBatch(db);
  if (existing.empty) {
    for (const item of getDefaultGalleryItems()) {
      batch.set(doc(db, "gallery", item.id), stripUndefined(item));
    }
  }
  batch.set(metaRef, { gallerySeeded: true }, { merge: true });
  await batch.commit();
}

export async function addGalleryPhotoToFirestore(params: {
  dataUrl: string;
  caption: string;
  ratio: number;
}): Promise<UploadedGalleryItem> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase ayarları eksik.");
  }
  await ensureGallerySeededIfNeeded();

  const src = await uploadMediaToFirestore(params.dataUrl, "gallery");
  const id = randomId("u");
  const caption = params.caption.trim() || "Altınçağ SK";
  const ratio = Number.isFinite(params.ratio) && params.ratio > 0.3 && params.ratio < 3 ? params.ratio : 1;

  const item: UploadedGalleryItem = {
    id,
    src,
    alt: caption,
    caption,
    ratio,
    createdAt: new Date().toISOString(),
  };

  await setDoc(doc(getClientDb(), "gallery", id), stripUndefined(item));
  return item;
}

export async function updateGalleryCaptionInFirestore(
  id: string,
  caption: string,
): Promise<UploadedGalleryItem | null> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase ayarları eksik.");
  }
  await ensureGallerySeededIfNeeded();
  const ref = doc(getClientDb(), "gallery", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;

  const clean = caption.trim() || "Altınçağ SK";
  const updated: UploadedGalleryItem = { ...(snap.data() as UploadedGalleryItem), id, caption: clean, alt: clean };
  await setDoc(ref, stripUndefined(updated));
  return updated;
}

export async function removeGalleryPhotoFromFirestore(id: string): Promise<boolean> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase ayarları eksik.");
  }
  await ensureGallerySeededIfNeeded();
  const ref = doc(getClientDb(), "gallery", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return false;

  const data = snap.data() as UploadedGalleryItem;
  await deleteMediaIfCloud(data.src);
  await deleteDoc(ref);
  return true;
}

/* -------------------------------------------------------------------------- */
/*  HABERLER                                                                  */
/* -------------------------------------------------------------------------- */

function getDefaultNewsItems(): ManagedNewsItem[] {
  return [...staticNews].sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

export async function fetchAllNewsFromFirestore(): Promise<ManagedNewsItem[]> {
  if (!isFirebaseConfigured()) return getDefaultNewsItems();
  try {
    const db = getClientDb();
    const [qSnap, metaSnap] = await Promise.all([
      getDocs(collection(db, "news")),
      getDoc(doc(db, META_DOC[0], META_DOC[1])),
    ]);

    if (!qSnap.empty) {
      const items = qSnap.docs.map((d) => ({ ...(d.data() as ManagedNewsItem), slug: d.id }));
      return items.sort((a, b) => {
        const diff = +new Date(b.date) - +new Date(a.date);
        if (diff !== 0) return diff;
        return String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""));
      });
    }

    const seeded = Boolean((metaSnap.data() as { newsSeeded?: boolean } | undefined)?.newsSeeded);
    return seeded ? [] : getDefaultNewsItems();
  } catch {
    return getDefaultNewsItems();
  }
}

export async function fetchNewsBySlugFromFirestore(slug: string): Promise<ManagedNewsItem | null> {
  const clean = slug.replace(/^\/+|\/+$/g, "");
  if (!clean) return null;

  if (!isFirebaseConfigured()) {
    return getDefaultNewsItems().find((n) => n.slug === clean) ?? null;
  }

  try {
    const db = getClientDb();
    const [snap, metaSnap] = await Promise.all([
      getDoc(doc(db, "news", clean)),
      getDoc(doc(db, META_DOC[0], META_DOC[1])),
    ]);
    if (snap.exists()) {
      return { ...(snap.data() as ManagedNewsItem), slug: snap.id };
    }
    const seeded = Boolean((metaSnap.data() as { newsSeeded?: boolean } | undefined)?.newsSeeded);
    if (!seeded) {
      return getDefaultNewsItems().find((n) => n.slug === clean) ?? null;
    }
    return null;
  } catch {
    return getDefaultNewsItems().find((n) => n.slug === clean) ?? null;
  }
}

async function ensureNewsSeededIfNeeded(): Promise<void> {
  const db = getClientDb();
  const metaRef = doc(db, META_DOC[0], META_DOC[1]);
  const metaSnap = await getDoc(metaRef);
  if (metaSnap.exists() && (metaSnap.data() as { newsSeeded?: boolean }).newsSeeded) return;

  const existing = await getDocs(collection(db, "news"));
  const batch = writeBatch(db);
  if (existing.empty) {
    for (const item of getDefaultNewsItems()) {
      batch.set(doc(db, "news", item.slug), stripUndefined(item));
    }
  }
  batch.set(metaRef, { newsSeeded: true }, { merge: true });
  await batch.commit();
}

export async function addNewsToFirestore(params: {
  title: string;
  category: NewsItem["category"];
  date?: string;
  excerpt?: string;
  bodyText: string;
  imageDataUrl?: string;
  imageUrl?: string;
}): Promise<ManagedNewsItem> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase ayarları eksik.");
  }
  await ensureNewsSeededIfNeeded();

  const title = params.title.trim();
  if (!title) throw new Error("Haber başlığı gerekli.");

  const paragraphs = params.bodyText
    .split(/\r?\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) throw new Error("Haber metni gerekli.");

  const id = randomId("n");
  const slug = slugifyTurkish(title);
  const date = params.date?.trim() || new Date().toISOString().slice(0, 10);
  const excerpt = params.excerpt?.trim() || paragraphs[0].slice(0, 155);

  let image = params.imageUrl?.trim() || undefined;
  if (params.imageDataUrl) {
    image = await uploadMediaToFirestore(params.imageDataUrl, "news");
  }

  const item: ManagedNewsItem = {
    id,
    slug,
    title,
    category: params.category,
    date,
    excerpt,
    body: paragraphs,
    ...(image ? { image } : {}),
    createdAt: new Date().toISOString(),
    fromPanel: true,
  };

  await setDoc(doc(getClientDb(), "news", slug), stripUndefined(item));
  return item;
}

export async function updateNewsInFirestore(params: {
  slug: string;
  title: string;
  category: NewsItem["category"];
  date?: string;
  excerpt?: string;
  bodyText: string;
  imageUrl?: string;
  removeImage?: boolean;
  imageDataUrl?: string;
}): Promise<ManagedNewsItem | null> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase ayarları eksik.");
  }
  await ensureNewsSeededIfNeeded();

  const ref = doc(getClientDb(), "news", params.slug);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;

  const current = { ...(snap.data() as ManagedNewsItem), slug: snap.id };
  const title = params.title.trim() || current.title;
  const paragraphs = params.bodyText
    .split(/\r?\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const body = paragraphs.length > 0 ? paragraphs : current.body;
  const date = params.date?.trim() || current.date;
  const excerpt = params.excerpt?.trim() || body[0]?.slice(0, 155) || current.excerpt;

  let image = params.removeImage ? undefined : params.imageUrl?.trim() || current.image;
  if (params.imageDataUrl) {
    await deleteMediaIfCloud(current.image);
    image = await uploadMediaToFirestore(params.imageDataUrl, "news");
  } else if (params.removeImage) {
    await deleteMediaIfCloud(current.image);
  }

  const updated: ManagedNewsItem = {
    ...current,
    title,
    category: params.category,
    date,
    excerpt,
    body,
    ...(image ? { image } : {}),
  };
  if (!image) delete updated.image;

  await setDoc(ref, stripUndefined(updated));
  return updated;
}

export async function removeNewsFromFirestore(slug: string): Promise<boolean> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase ayarları eksik.");
  }
  await ensureNewsSeededIfNeeded();
  const ref = doc(getClientDb(), "news", slug);
  const snap = await getDoc(ref);
  if (!snap.exists()) return false;

  const target = snap.data() as ManagedNewsItem;
  await deleteMediaIfCloud(target.image);
  await deleteDoc(ref);
  return true;
}
