import s from "./ReelLoader.module.css";

// The brand's film reel (ring r=48, hub, six spool holes r=10.8 at 29.4 from centre) as a light SVG.
// label = null makes it purely decorative (e.g. the cursor).
export function ReelLoader({ size = 120, label = "Loading" }: { size?: number; label?: string | null }) {
  return (
    <div className={s.wrap} {...(label === null ? { "aria-hidden": true } : { role: "status", "aria-label": label })}>
      <svg className={s.reel} width={size} height={size} viewBox="-52 -52 104 104" aria-hidden="true">
        <defs>
          <linearGradient id="reel-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f5f1e9" />
            <stop offset="0.45" stopColor="#b39f79" />
            <stop offset="1" stopColor="#6e5f43" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#reel-gold)">
          <circle r="48" strokeWidth="2.4" />
          <circle r="9.6" strokeWidth="1.8" />
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return <circle key={i} cx={(Math.cos(a) * 29.4).toFixed(2)} cy={(Math.sin(a) * 29.4).toFixed(2)} r="10.8" strokeWidth="1.4" />;
          })}
        </g>
      </svg>
      {/* a soft gold arc orbiting the reel */}
      <span className={s.orbit} aria-hidden="true" style={{ width: size * 1.25, height: size * 1.25 }} />
    </div>
  );
}
