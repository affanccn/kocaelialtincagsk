import { uploadMediaToFirestore } from "@/lib/firestore-client";

export const inputCls =
  "mt-1.5 w-full rounded-xl border border-chalk/15 bg-night/85 px-3.5 py-2.5 text-base text-chalk placeholder:text-chalk/35 focus:border-gold focus:outline-none sm:text-sm";

export const labelCls = "block text-xs font-semibold uppercase tracking-wider text-chalk/65";

export type UploadFolder = "brand" | "kits" | "sponsors" | "staff" | "players" | "news" | "gallery";

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Görsel okunamadı."));
    reader.readAsDataURL(blob);
  });
}

function encodeCanvas(
  bitmap: ImageBitmap,
  maxSide: number,
  outType: "image/png" | "image/jpeg",
  quality: number,
): Promise<string> {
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
  if (!ctx) return Promise.reject(new Error("Canvas başlatılamadı."));
  ctx.drawImage(bitmap, 0, 0, w, h);
  return Promise.resolve(canvas.toDataURL(outType, outType === "image/png" ? undefined : quality));
}

/**
 * Görseli tarayıcıda sıkıştırıp Firestore 1 MB sınırının rahatça altında (hedef < 680 KB) Data URL üretir.
 */
export async function compressImageToDataUrl(
  file: File,
  opts: { maxSide?: number; preserveAlpha?: boolean } = {},
): Promise<{ dataUrl: string; ratio: number }> {
  if (file.type === "image/svg+xml") {
    const dataUrl = await blobToDataUrl(file);
    if (dataUrl.length > 750_000) {
      throw new Error("SVG dosyası çok büyük. Lütfen 500 KB altı bir dosya seçin.");
    }
    return { dataUrl, ratio: 1 };
  }

  const maxSide = opts.maxSide ?? 1200;
  const bitmap = await createImageBitmap(file);
  const ratio = Number((bitmap.width / bitmap.height).toFixed(3));
  const keepPng = Boolean(opts.preserveAlpha && file.type === "image/png");

  try {
    let dataUrl = await encodeCanvas(bitmap, maxSide, keepPng ? "image/png" : "image/jpeg", 0.82);

    // Firestore doküman limiti 1 MB olduğundan büyük görselleri otomatik küçült
    const attempts: Array<{ side: number; q: number }> = [
      { side: maxSide, q: 0.68 },
      { side: Math.min(maxSide, 960), q: 0.6 },
      { side: 760, q: 0.55 },
    ];
    for (const step of attempts) {
      if (dataUrl.length <= 680_000) break;
      dataUrl = await encodeCanvas(bitmap, step.side, "image/jpeg", step.q);
    }

    return { dataUrl, ratio };
  } finally {
    bitmap.close();
  }
}

export async function uploadAdminAsset(
  rawFile: File,
  folder: UploadFolder,
  opts?: { maxSide?: number; preserveAlpha?: boolean },
): Promise<string> {
  const { dataUrl } = await compressImageToDataUrl(rawFile, opts);
  return uploadMediaToFirestore(dataUrl, folder);
}
