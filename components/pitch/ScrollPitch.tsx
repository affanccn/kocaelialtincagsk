"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Sayfanın arkasında sabit duran dikey futbol sahası.
 * Aşağı kaydırdıkça saha çizgileri (ceza sahası, orta saha, santra yuvarlağı…)
 * GSAP ScrollTrigger ile çizilir ve saha yukarı kayar; böylece sayfanın
 * üstü bir kale, ortası santra, sonu diğer kale gibi hissettirir.
 */
export function ScrollPitch() {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lines = Array.from(svg.querySelectorAll<SVGGeometryElement>("[data-draw]"));

    if (reduce) {
      lines.forEach((l) => (l.style.strokeDashoffset = "0"));
      return;
    }

    let killed = false;
    let cleanup = () => {};
    let started = false;

    const init = async () => {
      if (started || killed) return;
      started = true;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (killed) return;
      gsap.registerPlugin(ScrollTrigger);

      const ctx = gsap.context(() => {
        gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        lines.forEach((el) => {
          const [from, to] = (el.dataset.draw ?? "0 1").split(" ").map(Number);
          tl.to(el, { strokeDashoffset: 0, duration: to - from }, from);
        });
        tl.to("[data-pitch-move]", { yPercent: -38, duration: 1 }, 0);
        tl.to("[data-pitch-ball]", { attr: { cy: 1010 }, rotate: 720, transformOrigin: "50% 50%", duration: 1 }, 0);
        tl.set({}, {}, 1);
      }, svg);

      const ro = new ResizeObserver(() => ScrollTrigger.refresh());
      ro.observe(document.body);
      cleanup = () => {
        ro.disconnect();
        ctx.revert();
      };
    };

    const onFirstScroll = () => void init();
    window.addEventListener("scroll", onFirstScroll, { passive: true, once: true });
    const idleTimer = window.setTimeout(() => void init(), 1800);

    return () => {
      killed = true;
      window.clearTimeout(idleTimer);
      window.removeEventListener("scroll", onFirstScroll);
      cleanup();
    };
  }, [pathname]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-night">
      <div className="grass-stripes absolute inset-0 opacity-40" />
      <svg
        ref={svgRef}
        viewBox="0 0 680 1050"
        className="absolute left-1/2 top-[6vh] w-[min(150vw,1000px)] -translate-x-1/2 md:w-[min(92vw,1000px)]"
      >
        <g data-pitch-move fill="none" stroke="rgb(var(--c-chalk))" strokeWidth="2.2" strokeOpacity="0.16" strokeLinecap="round">
          {/* Dış çizgiler: tüm sayfa boyunca çizilir */}
          <path data-draw="0 0.95" pathLength={1} d="M340 20 H20 V1030 H340" />
          <path data-draw="0 0.95" pathLength={1} d="M340 20 H660 V1030 H340" />
          {/* Köşe yayları */}
          <path data-draw="0 0.08" pathLength={1} d="M20 29.4 A9.4 9.4 0 0 0 29.4 20" />
          <path data-draw="0 0.08" pathLength={1} d="M650.6 20 A9.4 9.4 0 0 0 660 29.4" />
          {/* Üst kale bölgesi */}
          <path data-draw="0 0.12" pathLength={1} d="M302 20 V6 H378 V20" stroke="rgb(var(--c-gold))" strokeOpacity="0.35" />
          <path data-draw="0.02 0.16" pathLength={1} d="M254 20 V72 H426 V20" />
          <path data-draw="0.05 0.24" pathLength={1} d="M150 20 V175 H530 V20" />
          <path data-draw="0.18 0.3" pathLength={1} d="M271.1 175 A86 86 0 0 0 408.9 175" />
          {/* Orta saha */}
          <path data-draw="0.36 0.5" pathLength={1} d="M20 525 H660" />
          <path data-draw="0.42 0.62" pathLength={1} d="M340 439 A86 86 0 1 1 339.9 439" stroke="rgb(var(--c-gold))" strokeOpacity="0.3" />
          {/* Alt kale bölgesi */}
          <path data-draw="0.66 0.82" pathLength={1} d="M150 1030 V875 H530 V1030" />
          <path data-draw="0.72 0.84" pathLength={1} d="M271.1 875 A86 86 0 0 1 408.9 875" />
          <path data-draw="0.78 0.9" pathLength={1} d="M254 1030 V978 H426 V1030" />
          <path data-draw="0.85 0.97" pathLength={1} d="M302 1030 V1044 H378 V1030" stroke="rgb(var(--c-gold))" strokeOpacity="0.35" />
          <path data-draw="0.9 1" pathLength={1} d="M29.4 1030 A9.4 9.4 0 0 0 20 1020.6" />
          <path data-draw="0.9 1" pathLength={1} d="M660 1020.6 A9.4 9.4 0 0 0 650.6 1030" />
          {/* Noktalar */}
          <g fill="rgb(var(--c-chalk))" fillOpacity="0.2" stroke="none">
            <circle cx="340" cy="123.5" r="3.5" />
            <circle cx="340" cy="525" r="4" />
            <circle cx="340" cy="926.5" r="3.5" />
          </g>
          {/* Kaydırma ilerlemesini gösteren top */}
          <circle data-pitch-ball cx="340" cy="40" r="9" fill="rgb(var(--c-gold-light))" fillOpacity="0.35" stroke="none" />
        </g>
      </svg>
      <div className="vignette" />
    </div>
  );
}
