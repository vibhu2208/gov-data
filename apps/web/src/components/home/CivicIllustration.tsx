export function CivicIllustration() {
  return (
    <svg
      viewBox="0 0 420 340"
      className="h-auto w-full max-w-md"
      role="img"
      aria-label="Illustration of a civic building with documents, representing verified public information"
    >
      <defs>
        <linearGradient id="civic-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b315f" />
          <stop offset="100%" stopColor="#101F40" />
        </linearGradient>
        <linearGradient id="civic-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7f4ee" />
          <stop offset="100%" stopColor="#e4ddd0" />
        </linearGradient>
        <linearGradient id="civic-accent" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c56a52" />
          <stop offset="100%" stopColor="#A6533C" />
        </linearGradient>
      </defs>
      <rect width="420" height="340" rx="28" fill="url(#civic-sky)" />
      <circle cx="338" cy="58" r="46" fill="#ffffff" opacity="0.05" />
      <circle cx="72" cy="268" r="70" fill="#A6533C" opacity="0.12" />

      <rect x="58" y="248" width="304" height="18" rx="4" fill="#d9d1c3" />
      <rect x="78" y="230" width="264" height="18" rx="3" fill="#ebe4d8" />
      <rect x="96" y="118" width="228" height="112" fill="url(#civic-stone)" />
      <path d="M86 118 L210 52 L334 118 Z" fill="#f4efe6" />
      <path d="M98 118 L210 62 L322 118 Z" fill="#ece4d6" />
      <rect x="198" y="86" width="24" height="10" rx="2" fill="url(#civic-accent)" />

      {[112, 156, 200, 244, 288].map((x) => (
        <g key={x}>
          <rect x={x} y="128" width="20" height="102" rx="3" fill="#f8f5ef" />
          <rect x={x - 3} y="124" width="26" height="8" rx="2" fill="#efe8dc" />
          <rect x={x - 3} y="226" width="26" height="8" rx="2" fill="#e4dccf" />
        </g>
      ))}

      <rect x="186" y="168" width="48" height="62" rx="4" fill="#101F40" />
      <rect x="198" y="198" width="8" height="8" rx="4" fill="#A6533C" />

      <rect x="292" y="176" width="78" height="96" rx="10" fill="#ffffff" />
      <rect x="304" y="190" width="54" height="6" rx="3" fill="#101F40" opacity="0.18" />
      <rect x="304" y="204" width="42" height="6" rx="3" fill="#101F40" opacity="0.12" />
      <rect x="304" y="218" width="48" height="6" rx="3" fill="#101F40" opacity="0.12" />
      <circle cx="346" cy="246" r="16" fill="#A6533C" />
      <path
        d="M339 246.5 344 251.5 354 240.5"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
