"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Top şeklinde özel imleç. Yalnızca hassas işaretçili (fare) cihazlarda ve
 * hareket azaltma kapalıyken aktif olur. Link/butonların üstünde büyür.
 */
export function BallCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el) return;
    document.documentElement.classList.add("has-ball-cursor");

    let x = -100,
      y = -100,
      cx = -100,
      cy = -100,
      rot = 0,
      scale = 1,
      targetScale = 1,
      raf = 0,
      visible = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!visible) {
        cx = x;
        cy = y;
        visible = true;
        el.style.opacity = "1";
      }
      const t = e.target as HTMLElement | null;
      targetScale = t?.closest("a, button, [role='button'], [data-cursor='grow'], input, select, textarea, label") ? 1.9 : 1;
    };
    const onLeave = () => {
      visible = false;
      el.style.opacity = "0";
    };
    const onDown = () => (targetScale *= 0.75);
    const onUp = () => (targetScale /= 0.75);

    const loop = () => {
      const dx = x - cx;
      cx += dx * 0.25;
      cy += (y - cy) * 0.25;
      rot += dx * 0.6;
      scale += (targetScale - scale) * 0.2;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(${scale}) rotate(${rot}deg)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-ball-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[90] h-6 w-6 opacity-0 transition-opacity duration-200 [will-change:transform]"
    >
      {/* Basit top görünümü: hafif ve hızlı (SVG yerine CSS) */}
      <div className="h-full w-full rounded-full border-2 border-night bg-chalk shadow-[0_0_18px_rgb(var(--c-gold-light)/0.6)]">
        <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px] bg-night" />
        <div className="absolute left-[3px] top-[3px] h-1 w-1 rounded-full bg-night/70" />
        <div className="absolute bottom-[3px] right-[3px] h-1 w-1 rounded-full bg-night/70" />
      </div>
    </div>
  );
}
