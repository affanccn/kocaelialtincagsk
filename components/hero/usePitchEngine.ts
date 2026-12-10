"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { PitchEngine, type Side } from "@/lib/physics/PitchEngine";

type Options = {
  containerRef: RefObject<HTMLElement>;
  canvasRef: RefObject<HTMLCanvasElement>;
  /** Başlık harflerini toplamak için CSS seçici (container içinde aranır) */
  letterSelector?: string;
  goals?: boolean;
  onGoal?: (side: Side) => void;
};

/**
 * PitchEngine için yeniden kullanılabilir React hook'u.
 * - requestAnimationFrame kullanır
 * - IntersectionObserver + visibilitychange ile görünmeyince durur
 * - Mobilde nesne/parçacık sayısını azaltır (lowPower)
 * - prefers-reduced-motion açıksa tek statik kare çizer
 */
export function usePitchEngine({ containerRef, canvasRef, letterSelector = "[data-letter]", goals = true, onGoal }: Options) {
  const engineRef = useRef<PitchEngine | null>(null);
  const onGoalRef = useRef(onGoal);
  onGoalRef.current = onGoal;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowPower = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

    const engine = new PitchEngine(canvas, {
      goals,
      solidLetters: !reduce,
      autoPlay: !reduce,
      lowPower,
      groundInset: lowPower ? 86 : 28,
      onGoal: (side) => onGoalRef.current?.(side),
    });
    engineRef.current = engine;

    const measure = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      engine.resize(rect.width, rect.height);
      const letters = Array.from(container.querySelectorAll<HTMLElement>(letterSelector));
      engine.setLetters(letters, rect);
      if (reduce) engine.renderStatic();
    };

    let ro: ResizeObserver | null = null;
    let raf = 0;
    let last = 0;
    let visible = true;

    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden || reduce) return;
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      engine.frame(dt);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (reduce || raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) start();
        else stop();
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    const onVis = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVis);

    // İşaretçi etkileşimi
    let prevX = 0;
    let prevY = 0;
    let prevT = 0;
    let pointerActive = false;

    const toLocal = (e: PointerEvent) => {
      const r = container.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const isInteractiveTarget = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest("a, button, input, select, textarea, [role='button']"));

    const onPointerDown = (e: PointerEvent) => {
      if (reduce || isInteractiveTarget(e.target)) return;
      const { x, y } = toLocal(e);
      prevX = x;
      prevY = y;
      prevT = performance.now();
      pointerActive = true;
      engine.pointerDown(x, y);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reduce) return;
      if (e.pointerType !== "mouse" && !pointerActive) return;
      const { x, y } = toLocal(e);
      const now = performance.now();
      const dt = Math.max(0.008, (now - prevT) / 1000);
      if (prevT > 0) {
        engine.pointerMove(x, y, (x - prevX) / dt, (y - prevY) / dt);
      }
      prevX = x;
      prevY = y;
      prevT = now;
    };

    const onPointerUp = () => {
      pointerActive = false;
    };

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);

    const bootTimer = window.setTimeout(() => {
      measure();
      document.fonts?.ready.then(measure);
      ro = new ResizeObserver(measure);
      ro.observe(container);
      start();
    }, lowPower ? 650 : 120);

    return () => {
      window.clearTimeout(bootTimer);
      stop();
      ro?.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      engine.destroy();
      engineRef.current = null;
    };
  }, [containerRef, canvasRef, letterSelector, goals]);

  const shoot = useCallback(() => {
    engineRef.current?.shoot();
  }, []);

  return { shoot };
}
