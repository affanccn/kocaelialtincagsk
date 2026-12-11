export const inputCls =
  "mt-1.5 w-full rounded-xl border border-chalk/15 bg-night/85 px-3.5 py-2.5 text-base text-chalk placeholder:text-chalk/35 focus:border-gold focus:outline-none sm:text-sm";

export const labelCls = "block text-xs font-semibold uppercase tracking-wider text-chalk/65";

export type UploadFolder = "brand" | "kits" | "sponsors" | "staff" | "players" | "news" | "gallery";

/**
 * Görseli tarayıcıda sıkıştırır.
 * PNG / SVG ise şeffaflığı korumak için PNG/SVG bırakır, büyük fotoğrafları JPEG olarak küçültür.
 */
export async function compressUploadImage(
  file: File,
  opts: { maxSide?: number; preserveAlpha?: boolean } = {},
): Promise<{ file: File; ratio: number }> {
  if (file.type === "image/svg+xml") {
    return { file, ratio: 1 };
  }

  const maxSide = opts.maxSide ?? 1600;
  const bitmap = await createImageBitmap(file);
  const ratio = Number((bitmap.width / bitmap.height).toFixed(3));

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
    return { file, ratio };
  }
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const keepPng = opts.preserveAlpha && file.type === "image/png";
  const outType = keepPng ? "image/png" : "image/jpeg";
  const ext = keepPng ? "png" : "jpg";

  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b ?? file), outType, keepPng ? undefined : 0.86),
  );

  return {
    file: new File([blob], `upload.${ext}`, { type: outType }),
    ratio,
  };
}

export async function uploadAdminAsset(
  rawFile: File,
  folder: UploadFolder,
  opts?: { maxSide?: number; preserveAlpha?: boolean },
): Promise<string> {
  const { file } = await compressUploadImage(rawFile, opts);
  const fd = new FormData();
  fd.append("file", file);
  fd.append("folder", folder);

  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) {
    throw new Error(data.error ?? "Görsel yüklenemedi.");
  }
  return data.url;
}
