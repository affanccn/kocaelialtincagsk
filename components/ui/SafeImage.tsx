"use client";

import { useEffect, useState } from "react";
import NextImage, { type ImageProps } from "next/image";
import { resolveMediaUrl } from "@/lib/firestore-client";

/**
 * next/image için güvenli sarmalayıcı (statik export + Firestore media desteği).
 * - `fbmedia://{id}` adreslerini Firestore `media/{id}` koleksiyonundan çözer.
 * - `data:image/...`, `/...` ve `https://...` adreslerini güvenle render eder.
 * - Yazılırken yarım kalan geçersiz adreslerde hiçbir şey çizmez.
 */
export function isRenderableImageSrc(src: unknown): boolean {
  if (typeof src !== "string") return Boolean(src);
  const s = src.trim();
  return (
    (s.startsWith("/") && !s.startsWith("//")) ||
    s.startsWith("fbmedia://") ||
    s.startsWith("data:image/") ||
    /^https?:\/\/[^/\s]+\.[^/\s]+/i.test(s)
  );
}

export default function SafeImage(props: ImageProps) {
  const { src, ...rest } = props;
  const raw = typeof src === "string" ? src.trim() : "";
  const needsLookup = raw.startsWith("fbmedia://");
  const [resolved, setResolved] = useState<string | null>(needsLookup ? null : raw);

  useEffect(() => {
    if (!needsLookup) {
      setResolved(raw);
      return;
    }
    let alive = true;
    resolveMediaUrl(raw).then((url) => {
      if (alive) setResolved(url || null);
    });
    return () => {
      alive = false;
    };
  }, [needsLookup, raw]);

  if (!isRenderableImageSrc(src)) return null;
  if (needsLookup && !resolved) return null;

  const finalSrc = typeof src === "string" ? resolved ?? raw : src;
  return <NextImage src={finalSrc} unoptimized {...rest} />;
}
