// Original flat SVG illustrations in the Finanz palette (MASTER_PROMPT §7.4). Decorative only: aria-hidden.
// Palette: #88E649 lime, #BFF29C pale lime, #EAF9DD tint, #17380E forest, #FFFFFF white.

type IllustrationProps = { className?: string; size?: number };

const svgProps = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: "0 0 120 120",
  fill: "none",
  "aria-hidden": true as const,
  className,
});

export function Target({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <circle cx="60" cy="62" r="46" fill="#BFF29C" />
      <circle cx="60" cy="62" r="30" fill="#88E649" stroke="#17380E" strokeWidth="6" />
      <circle cx="60" cy="62" r="13" fill="#FFFFFF" stroke="#17380E" strokeWidth="6" />
      <path d="M60 62 L100 22" stroke="#17380E" strokeWidth="6" strokeLinecap="round" />
      <path d="M92 20 L104 18 L102 30 Z" fill="#17380E" />
    </svg>
  );
}

export function Rocket({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <path
        d="M60 14 C82 30 84 62 76 84 L44 84 C36 62 38 30 60 14 Z"
        fill="#FFFFFF"
        stroke="#17380E"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="50" r="10" fill="#88E649" stroke="#17380E" strokeWidth="5" />
      <path
        d="M44 66 L28 84 L44 84 Z M76 66 L92 84 L76 84 Z"
        fill="#88E649"
        stroke="#17380E"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M52 92 L60 112 L68 92 Z"
        fill="#BFF29C"
        stroke="#17380E"
        strokeWidth="5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Seedling({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <path d="M60 104 L60 60" stroke="#17380E" strokeWidth="6" strokeLinecap="round" />
      <path
        d="M60 64 C40 66 30 52 32 36 C50 36 60 46 60 64 Z"
        fill="#88E649"
        stroke="#17380E"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M60 52 C60 32 74 22 90 24 C90 42 78 54 60 52 Z"
        fill="#BFF29C"
        stroke="#17380E"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <ellipse cx="60" cy="106" rx="26" ry="6" fill="#EAF9DD" />
    </svg>
  );
}

export function Shield({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <path
        d="M60 14 L94 28 L94 60 C94 84 78 98 60 106 C42 98 26 84 26 60 L26 28 Z"
        fill="#88E649"
        stroke="#17380E"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M44 60 L56 72 L78 48"
        stroke="#17380E"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CardFront({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <rect x="14" y="32" width="92" height="58" rx="10" fill="#17380E" />
      <rect x="14" y="46" width="92" height="12" fill="#88E649" />
      <rect x="26" y="70" width="28" height="6" rx="3" fill="#BFF29C" />
      <circle cx="90" cy="76" r="6" fill="#88E649" />
    </svg>
  );
}

export function CalendarDrop({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <rect
        x="20"
        y="28"
        width="80"
        height="72"
        rx="12"
        fill="#FFFFFF"
        stroke="#17380E"
        strokeWidth="6"
      />
      <rect
        x="20"
        y="28"
        width="80"
        height="20"
        rx="12"
        fill="#88E649"
        stroke="#17380E"
        strokeWidth="6"
      />
      <circle cx="60" cy="78" r="12" fill="#BFF29C" stroke="#17380E" strokeWidth="5" />
      <path d="M60 60 C60 60 52 70 52 76 A8 8 0 0 0 68 76 C68 70 60 60 60 60 Z" fill="#17380E" />
    </svg>
  );
}

export function RupeeCoin({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <circle cx="60" cy="60" r="42" fill="#88E649" stroke="#17380E" strokeWidth="6" />
      <path
        d="M46 38 H78 M46 50 H78 M54 38 C70 38 74 46 70 52 C66 58 52 58 52 66 H78 M58 78 V38"
        stroke="#17380E"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function Piggy({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <ellipse cx="60" cy="66" rx="40" ry="30" fill="#BFF29C" stroke="#17380E" strokeWidth="6" />
      <circle cx="38" cy="58" r="4" fill="#17380E" />
      <path
        d="M96 62 L106 56 L104 68 Z"
        fill="#88E649"
        stroke="#17380E"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <rect x="50" y="34" width="20" height="8" rx="4" fill="#17380E" />
      <path d="M48 92 V102 M72 92 V102" stroke="#17380E" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export function Spotlight({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <path d="M30 20 L90 20 L104 104 L16 104 Z" fill="#88E649" fillOpacity="0.25" />
      <circle cx="60" cy="40" r="14" fill="#88E649" />
      <rect
        x="40"
        y="70"
        width="40"
        height="22"
        rx="6"
        fill="#BFF29C"
        stroke="#17380E"
        strokeWidth="4"
      />
    </svg>
  );
}

export function Handshake({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <path
        d="M14 56 L40 44 L64 56 L84 46 L106 58 L88 84 L62 96 L40 84 Z"
        fill="#BFF29C"
        stroke="#17380E"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M40 64 L60 74 L76 66"
        stroke="#17380E"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Checklist({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <rect
        x="26"
        y="18"
        width="68"
        height="88"
        rx="10"
        fill="#FFFFFF"
        stroke="#17380E"
        strokeWidth="6"
      />
      {[40, 58, 76].map((y) => (
        <g key={y}>
          <rect
            x="38"
            y={y - 5}
            width="10"
            height="10"
            rx="2"
            fill="#88E649"
            stroke="#17380E"
            strokeWidth="3"
          />
          <path d={`M52 ${y} H82`} stroke="#17380E" strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

export function KiwiSlice({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <circle cx="60" cy="60" r="44" fill="#17380E" />
      <circle cx="60" cy="60" r="36" fill="#BFF29C" />
      <circle cx="60" cy="60" r="24" fill="#88E649" />
      <circle cx="60" cy="60" r="6" fill="#FFFFFF" />
    </svg>
  );
}

export function HeartLeaf({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <path
        d="M60 98 C20 70 14 44 30 32 C44 22 56 32 60 42 C64 32 76 22 90 32 C106 44 100 70 60 98 Z"
        fill="#88E649"
        stroke="#17380E"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path d="M60 42 V84" stroke="#17380E" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function Sparkle({ className, size = 120 }: IllustrationProps) {
  return (
    <svg {...svgProps(size, className)}>
      <path
        d="M60 14 C64 46 74 56 106 60 C74 64 64 74 60 106 C56 74 46 64 14 60 C46 56 56 46 60 14 Z"
        fill="#88E649"
        stroke="#17380E"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="M96 86 L98 94 L106 96 L98 98 L96 106 L94 98 L86 96 L94 94 Z" fill="#BFF29C" />
    </svg>
  );
}
