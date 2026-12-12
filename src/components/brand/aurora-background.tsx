/**
 * Deep forest backdrop with slowly drifting lime and grass blobs and a faint noise layer (§7.3).
 * Static under prefers-reduced-motion, because the drift class is disabled in globals.css.
 */
export function AuroraBackground({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_0%,#1e7a12_0%,#0e2a07_55%,#0b2106_100%)]" />
      <div className="animate-aurora absolute -top-24 -left-16 size-[28rem] rounded-full bg-lime-500/20 blur-3xl" />
      <div className="animate-aurora bg-grass-600/25 absolute top-1/3 -right-24 size-[24rem] rounded-full blur-3xl [animation-delay:-18s]" />
      <svg className="absolute inset-0 size-full opacity-[0.03] mix-blend-overlay">
        <filter id="finanz-noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#finanz-noise)" />
      </svg>
    </div>
  );
}
