export const HeroDeskArtwork = () => (
  <div className="relative mx-auto w-full max-w-[540px] select-none">
    {/* Flowing Purple / Blue / Cyan Wave Backdrop */}
    <svg
      viewBox="0 0 640 420"
      className="h-auto w-full overflow-visible"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="wavePurple" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#4f46e5" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="waveCyan" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="laptopScreen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="55%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id="deskTop" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#121436" />
          <stop offset="50%" stopColor="#1d1b4b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <filter id="neonGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="softBlur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
      </defs>

      {/* Ambient Glow Behind Desk */}
      <ellipse cx="330" cy="240" rx="220" ry="110" fill="#6366f1" opacity="0.28" filter="url(#softBlur)" />
      <ellipse cx="480" cy="180" rx="120" ry="90" fill="#38bdf8" opacity="0.24" filter="url(#softBlur)" />

      {/* Flowing Abstract Ribbons */}
      <path
        d="M30 330 C130 140, 210 110, 310 175 C410 240, 500 120, 620 145 L620 350 L30 350 Z"
        fill="url(#wavePurple)"
        opacity="0.38"
      />
      <path
        d="M60 340 C190 220, 280 280, 420 205 C510 155, 570 115, 630 130 L630 350 L60 350 Z"
        fill="url(#waveCyan)"
        opacity="0.25"
      />

      {/* Neon Wall Sign: Dream Code Build */}
      <g filter="url(#neonGlow)" transform="translate(360, 68) rotate(-8)">
        <text x="0" y="28" fill="#f0abfc" fontFamily="'Space Grotesk', sans-serif" fontSize="30" fontWeight="700" fontStyle="italic">
          Dream
        </text>
        <text x="16" y="64" fill="#c084fc" fontFamily="'Space Grotesk', sans-serif" fontSize="30" fontWeight="700" fontStyle="italic">
          Code
        </text>
        <text x="28" y="100" fill="#a78bfa" fontFamily="'Space Grotesk', sans-serif" fontSize="30" fontWeight="700" fontStyle="italic">
          Build
        </text>
      </g>

      {/* Potted Plant */}
      <g transform="translate(115, 165)">
        <path d="M26 95 C14 70, 0 58, 12 38 C22 50, 28 72, 34 95 Z" fill="#22c55e" />
        <path d="M36 95 C30 62, 24 30, 40 16 C48 40, 48 68, 42 95 Z" fill="#16a34a" />
        <path d="M44 95 C52 68, 66 44, 78 48 C68 70, 56 84, 50 95 Z" fill="#4ade80" />
        <path d="M18 96 H68 L62 152 H24 Z" fill="#e2e8f0" />
        <rect x="16" y="92" width="54" height="10" rx="3" fill="#cbd5e1" />
      </g>

      {/* Desk Surface */}
      <rect x="30" y="316" width="580" height="16" rx="8" fill="url(#deskTop)" stroke="rgba(148,163,184,0.28)" />
      <rect x="40" y="332" width="560" height="4" rx="2" fill="url(#waveCyan)" opacity="0.6" />

      {/* Glowing Laptop */}
      <g transform="translate(175, 182)">
        {/* Screen Outer Frame */}
        <rect x="0" y="0" width="210" height="130" rx="12" fill="#0f172a" stroke="#60a5fa" strokeWidth="2.5" />
        {/* Screen Glow */}
        <rect x="7" y="7" width="196" height="116" rx="8" fill="url(#laptopScreen)" />
        {/* Code Icon */}
        <g filter="url(#neonGlow)" stroke="#e0f2fe" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M84 52 L66 66 L84 80" />
          <path d="M126 52 L144 66 L126 80" />
          <path d="M111 45 L99 87" />
        </g>
        {/* Base */}
        <path d="M-20 130 H230 L218 140 H-8 Z" fill="#334155" />
        <rect x="78" y="130" width="54" height="3" rx="1.5" fill="#94a3b8" />
      </g>

      {/* Stack of Tech Books */}
      <g transform="translate(420, 212)">
        {[
          { y: 0, w: 125, fill: "#1e293b", label: "React.js", accent: "#38bdf8" },
          { y: 26, w: 132, fill: "#0f172a", label: "Node.js", accent: "#4ade80" },
          { y: 52, w: 138, fill: "#1e1b4b", label: "MongoDB", accent: "#22c55e" },
          { y: 78, w: 145, fill: "#172554", label: "Java", accent: "#f97316" },
        ].map((book) => (
          <g key={book.label} transform={`translate(0, ${book.y})`}>
            <rect x="0" y="0" width={book.w} height="24" rx="5" fill={book.fill} stroke="rgba(255,255,255,0.18)" />
            <rect x="0" y="0" width="8" height="24" rx="3" fill={book.accent} />
            <text x="18" y="16" fill="#e2e8f0" fontFamily="'Inter', sans-serif" fontSize="11.5" fontWeight="600">
              {book.label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  </div>
);
