"use client";

import { useEffect, useRef } from "react";
import Image from "@/components/ui/SafeImage";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { GalleryItem } from "@/content/site";
import { PlaceholderImage } from "./PlaceholderImage";
import { ChevronIcon, CloseIcon } from "./Icons";

export function Lightbox({
  items,
  index,
  onClose,
  onChange,
}: {
  items: GalleryItem[];
  index: number | null;
  onClose: () => void;
  onChange: (nextIndex: number) => void;
}) {
  const reduce = useReducedMotion();
  const touchStartX = useRef<number | null>(null);
  const item = index !== null ? items[index] : null;

  useEffect(() => {
    if (index === null) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChange((index + 1) % items.length);
      if (e.key === "ArrowLeft") onChange((index - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [index, items.length, onClose, onChange]);

  return (
    <AnimatePresence>
      {item && index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.caption}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-night/95 p-4 backdrop-blur-md sm:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="fixed right-4 top-4 z-10 grid h-12 w-12 place-items-center rounded-full border border-chalk/25 bg-night/80 text-chalk hover:border-gold hover:text-gold-light"
          >
            <CloseIcon className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange((index - 1 + items.length) % items.length);
            }}
            aria-label="Önceki fotoğraf"
            className="fixed left-3 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-chalk/25 bg-night/80 text-chalk hover:border-gold hover:text-gold-light sm:left-6"
          >
            <ChevronIcon className="h-6 w-6 rotate-180" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange((index + 1) % items.length);
            }}
            aria-label="Sonraki fotoğraf"
            className="fixed right-3 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-chalk/25 bg-night/80 text-chalk hover:border-gold hover:text-gold-light sm:right-6"
          >
            <ChevronIcon className="h-6 w-6" />
          </button>

          <motion.figure
            key={item.id}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(dx) > 45) {
                onChange(dx < 0 ? (index + 1) % items.length : (index - 1 + items.length) % items.length);
              }
            }}
            initial={reduce ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.22 }}
            className="flex max-h-[85vh] w-full max-w-4xl flex-col items-center"
          >
            <div
              className="relative w-full overflow-hidden rounded-2xl border border-chalk/15 bg-pitch-950"
              style={{ aspectRatio: String(item.ratio), maxHeight: "74vh" }}
            >
              {item.src ? (
                <Image src={item.src} alt={item.alt} fill sizes="90vw" className="object-contain" />
              ) : (
                <PlaceholderImage label={item.caption} variant={index} className="h-full w-full" />
              )}
            </div>
            <figcaption className="mt-4 flex items-center gap-3 text-center text-sm text-chalk/80">
              <span>{item.caption}</span>
              <span className="text-chalk/40">
                {index + 1} / {items.length}
              </span>
            </figcaption>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
