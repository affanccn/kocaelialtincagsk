import NextImage, { type ImageProps } from "next/image";

/**
 * next/image için güvenli sarmalayıcı.
 * Panelden girilen görsel adresleri her zaman optimize edilebilir olmayabilir:
 *  - Harici siteler (next.config'de izinli olmayan alan adları) next/image'i hataya düşürür.
 *  - SVG dosyaları optimizasyon servisinden geçmez.
 *  - Yazılırken yarım kalan adresler ("h", "htt...") geçersizdir.
 * Bu bileşen geçersiz adreste hiçbir şey çizmez, harici/SVG adreslerde optimizasyonu kapatır.
 */
const CLOUD_IMAGE_HOST = /^https:\/\/(firebasestorage\.googleapis\.com|storage\.googleapis\.com)\//i;

export function isRenderableImageSrc(src: unknown): boolean {
  if (typeof src !== "string") return Boolean(src);
  const s = src.trim();
  return (s.startsWith("/") && !s.startsWith("//")) || /^https?:\/\/[^/\s]+\.[^/\s]+/i.test(s);
}

export default function SafeImage(props: ImageProps) {
  const { src, unoptimized, ...rest } = props;
  if (!isRenderableImageSrc(src)) return null;

  let skipOptimization = unoptimized ?? false;
  if (typeof src === "string") {
    const s = src.trim();
    const isLocal = s.startsWith("/");
    const isSvg = /\.svg(\?|#|$)/i.test(s);
    if (isSvg || (!isLocal && !CLOUD_IMAGE_HOST.test(s))) skipOptimization = true;
  }

  return <NextImage src={typeof src === "string" ? src.trim() : src} unoptimized={skipOptimization} {...rest} />;
}
