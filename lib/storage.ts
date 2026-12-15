import crypto from "node:crypto";
import { cert, getApps, initializeApp, type App, type ServiceAccount } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";

export type StorageMode = "firebase" | "local" | "unconfigured-cloud";

function parseFirebaseConfigBucket(): string | null {
  const raw = process.env.FIREBASE_CONFIG;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { storageBucket?: string };
    return parsed.storageBucket?.trim() || null;
  } catch {
    return null;
  }
}

function isCloudEnvironment(): boolean {
  return Boolean(
    process.env.K_SERVICE ||
      process.env.FIREBASE_APP_HOSTING ||
      process.env.GCLOUD_PROJECT ||
      process.env.FIREBASE_STORAGE_BUCKET?.trim() ||
      process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim() ||
      parseFirebaseConfigBucket(),
  );
}

function resolveBucketName(): string | null {
  const explicit = process.env.FIREBASE_STORAGE_BUCKET?.trim();
  if (explicit) return explicit;

  const fromConfig = parseFirebaseConfigBucket();
  if (fromConfig) return fromConfig;

  if (process.env.K_SERVICE || process.env.FIREBASE_APP_HOSTING || process.env.GCLOUD_PROJECT) {
    const projectId = process.env.GCLOUD_PROJECT?.trim() || "altincagsk";
    return `${projectId}.firebasestorage.app`;
  }

  return null;
}

export function getStorageMode(): StorageMode {
  if (isCloudEnvironment()) {
    return resolveBucketName() ? "firebase" : "unconfigured-cloud";
  }
  return "local";
}

function getFirebaseApp(bucketName: string): App {
  const existing = getApps()[0];
  if (existing) return existing;

  const saRaw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (saRaw) {
    const parsed = JSON.parse(saRaw) as ServiceAccount & { private_key?: string };
    if (typeof parsed.private_key === "string") {
      parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
    }
    return initializeApp({
      credential: cert(parsed),
      storageBucket: bucketName,
    });
  }

  // Firebase App Hosting / Cloud Run üzerinde sıfır anahtarla Application Default Credentials (ADC) kullanır
  return initializeApp({ storageBucket: bucketName });
}

function getFirebaseBucket() {
  const bucketName = resolveBucketName();
  if (!bucketName) {
    throw new Error("Firebase Storage bucket yapılandırılmamış.");
  }
  const app = getFirebaseApp(bucketName);
  return getStorage(app).bucket(bucketName);
}

/**
 * Firebase Storage'daki bir JSON dosyasını doğrudan okur (listeleme maliyeti yok, anlık tutarlılık).
 * Dosya henüz yoksa null döner.
 */
export async function readCloudJson<T>(pathname: string): Promise<T | null> {
  try {
    const bucket = getFirebaseBucket();
    const [buf] = await bucket.file(pathname).download();
    return JSON.parse(buf.toString("utf8")) as T;
  } catch {
    return null;
  }
}

export async function writeCloudJson(pathname: string, data: unknown): Promise<void> {
  const bucket = getFirebaseBucket();
  const payload = Buffer.from(JSON.stringify(data, null, 2), "utf8");
  await bucket.file(pathname).save(payload, {
    contentType: "application/json",
    resumable: false,
    metadata: {
      cacheControl: "no-store",
    },
  });
}

export async function deleteCloudFile(pathname: string): Promise<void> {
  const bucket = getFirebaseBucket();
  await bucket.file(pathname).delete({ ignoreNotFound: true });
}

/**
 * Görseli Firebase Storage'a yükler ve Uniform Bucket-Level Access uyumlu kalıcı indirme URL'si döndürür.
 */
export async function uploadCloudAsset(
  objectPath: string,
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  const bucket = getFirebaseBucket();
  const token = crypto.randomUUID();
  await bucket.file(objectPath).save(buffer, {
    contentType,
    resumable: false,
    metadata: {
      cacheControl: "public, max-age=31536000",
      metadata: {
        firebaseStorageDownloadTokens: token,
      },
    },
  });
  return `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(objectPath)}?alt=media&token=${token}`;
}

export async function deleteCloudAssetByUrl(url: string): Promise<void> {
  try {
    const u = new URL(url);
    let objectPath: string | null = null;

    if (u.hostname === "firebasestorage.googleapis.com") {
      const m = u.pathname.match(/^\/v0\/b\/[^/]+\/o\/(.+)$/);
      if (m) objectPath = decodeURIComponent(m[1]);
    } else if (u.hostname === "storage.googleapis.com") {
      const m = u.pathname.match(/^\/[^/]+\/(.+)$/);
      if (m) objectPath = decodeURIComponent(m[1]);
    }

    if (!objectPath) return;
    await deleteCloudFile(objectPath);
  } catch {
    // Geçersiz URL veya zaten silinmiş dosya
  }
}
