import { useId } from "react";

/** Vektör futbol topu ikonu (SVG). */
export function BallIcon({ className, title }: { className?: string; title?: string }) {
  const id = useId().replace(/:/g, "");
  // Merkez beşgen köşeleri ve dış yamalar için açı hesapları
  const pts = [-90, -18, 54, 126, 198].map((a) => {
    const r = (a * Math.PI) / 180;
    return { x: 32 + Math.cos(r) * 10, y: 32 + Math.sin(r) * 10, ox: 32 + Math.cos(r) * 27, oy: 32 + Math.sin(r) * 27, a: r };
  });
  return (
    <svg viewBox="0 0 64 64" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <defs>
        <clipPath id={`b${id}`}>
          <circle cx="32" cy="32" r="30" />
        </clipPath>
        <radialGradient id={`g${id}`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="75%" stopColor="#e7ebe4" />
          <stop offset="100%" stopColor="#a9b2a6" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill={`url(#g${id})`} />
      <g clipPath={`url(#b${id})`} fill="#0b1a10" stroke="#0b1a10" strokeWidth="1.4" strokeLinejoin="round">
        <polygon points={pts.map((p) => `${p.x},${p.y}`).join(" ")} />
        {pts.map((p, i) => (
          <g key={i}>
            <line x1={p.x} y1={p.y} x2={32 + Math.cos(p.a) * 19} y2={32 + Math.sin(p.a) * 19} fill="none" />
            <polygon
              points={[0, 72, 144, 216, 288]
                .map((d) => {
                  const r = p.a + Math.PI + (d * Math.PI) / 180;
                  return `${p.ox + Math.cos(r) * 8},${p.oy + Math.sin(r) * 8}`;
                })
                .join(" ")}
            />
          </g>
        ))}
      </g>
      <circle cx="32" cy="32" r="30" fill="none" stroke="#0b1a10" strokeOpacity="0.35" strokeWidth="1.5" />
    </svg>
  );
}
