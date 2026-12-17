import {useId} from 'react';

/**
 * Bespoke archival botanical-computing schematic crafted specifically for Chapter 01.
 * Replaces all supplied reference moodboard images with original vector craft.
 */
export function BotanicalCodePlate() {
  const uid = useId().replace(/:/g, '');

  return (
    <figure
      className="linen-frame group overflow-hidden rounded-2xl p-4 sm:p-5"
      data-reveal-mask
    >
      <div className="arch-mask-frame relative aspect-[4/5] w-full overflow-hidden border border-[var(--hairline-ink)] bg-[var(--soft-ivory)]">
        <svg
          viewBox="0 0 400 500"
          className="h-full w-full"
          role="img"
          aria-label="Original botanical and algorithmic archival schematic combining pressed lily geometry with linked node structures"
        >
          <defs>
            <radialGradient id={`halo-${uid}`} cx="52%" cy="42%" r="55%">
              <stop offset="0%" stopColor="var(--blush-pink)" stopOpacity="0.48" />
              <stop offset="55%" stopColor="var(--powder-blue)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--soft-ivory)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`petalA-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--blush-pink)" stopOpacity="0.85" />
              <stop offset="100%" stopColor="var(--soft-peach)" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id={`petalB-${uid}`} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--mint-green)" stopOpacity="0.72" />
              <stop offset="100%" stopColor="var(--powder-blue)" stopOpacity="0.58" />
            </linearGradient>
          </defs>

          {/* Soft archival paper background & radial warmth */}
          <rect width="400" height="500" fill="var(--soft-ivory)" />
          <rect width="400" height="500" fill={`url(#halo-${uid})`} />

          {/* Subtle archival coordinate grid */}
          <g stroke="var(--botanical-ink)" strokeOpacity="0.12" strokeWidth="0.85">
            <line x1="60" y1="40" x2="60" y2="460" />
            <line x1="200" y1="30" x2="200" y2="470" strokeDasharray="3 4" />
            <line x1="340" y1="40" x2="340" y2="460" />
            <line x1="35" y1="145" x2="365" y2="145" />
            <line x1="35" y1="265" x2="365" y2="265" strokeDasharray="3 4" />
            <line x1="35" y1="385" x2="365" y2="385" />
          </g>

          {/* Architectural arch hairline */}
          <path
            d="M 54 456 L 54 185 A 146 146 0 0 1 346 185 L 346 456 Z"
            fill="none"
            stroke="var(--hairline-strong)"
            strokeWidth="1.15"
          />

          {/* Outer calibration rings */}
          <circle
            cx="200"
            cy="218"
            r="118"
            fill="none"
            stroke="var(--botanical-ink)"
            strokeOpacity="0.24"
            strokeWidth="1"
            strokeDasharray="4 5"
          />
          <circle
            cx="200"
            cy="218"
            r="84"
            fill="none"
            stroke="var(--warm-brown)"
            strokeOpacity="0.34"
            strokeWidth="1"
          />

          {/* Layered botanical lily petals */}
          <g transform="translate(200 218)">
            {/* Outer sage/sky leaves */}
            <path
              d="M0 0 C -58 -24, -84 -92, -32 -128 C 2 -102, 16 -46, 0 0 Z"
              fill={`url(#petalB-${uid})`}
              stroke="var(--botanical-ink)"
              strokeOpacity="0.25"
              strokeWidth="1"
            />
            <path
              d="M0 0 C 58 -24, 84 -92, 32 -128 C -2 -102, -16 -46, 0 0 Z"
              fill={`url(#petalB-${uid})`}
              stroke="var(--botanical-ink)"
              strokeOpacity="0.25"
              strokeWidth="1"
            />
            <path
              d="M0 0 C -62 28, -96 76, -42 114 C -8 86, 12 42, 0 0 Z"
              fill="var(--pastel-lavender)"
              fillOpacity="0.55"
              stroke="var(--botanical-ink)"
              strokeOpacity="0.22"
              strokeWidth="1"
            />
            <path
              d="M0 0 C 62 28, 96 76, 42 114 C 8 86, -12 42, 0 0 Z"
              fill="var(--powder-blue)"
              fillOpacity="0.52"
              stroke="var(--botanical-ink)"
              strokeOpacity="0.22"
              strokeWidth="1"
            />

            {/* Primary blush petals */}
            <path
              d="M0 8 C -36 -38, -30 -108, 0 -132 C 30 -108, 36 -38, 0 8 Z"
              fill={`url(#petalA-${uid})`}
              stroke="var(--botanical-ink)"
              strokeOpacity="0.34"
              strokeWidth="1.1"
            />
            <path
              d="M0 4 C -54 -14, -104 20, -96 58 C -64 68, -22 36, 0 4 Z"
              fill="var(--blush-pink)"
              fillOpacity="0.68"
              stroke="var(--botanical-ink)"
              strokeOpacity="0.3"
              strokeWidth="1.1"
            />
            <path
              d="M0 4 C 54 -14, 104 20, 96 58 C 64 68, 22 36, 0 4 Z"
              fill="var(--soft-peach)"
              fillOpacity="0.68"
              stroke="var(--botanical-ink)"
              strokeOpacity="0.3"
              strokeWidth="1.1"
            />

            {/* Stem & delicate botanical filaments */}
            <path
              d="M 0 10 Q -4 112 2 182"
              fill="none"
              stroke="var(--botanical-ink)"
              strokeOpacity="0.48"
              strokeWidth="1.4"
            />
            <path
              d="M 0 112 Q -38 92 -56 112 Q -32 134 0 112 Z"
              fill="var(--mint-green)"
              fillOpacity="0.72"
              stroke="var(--botanical-ink)"
              strokeOpacity="0.28"
              strokeWidth="1"
            />
          </g>

          {/* Algorithmic node overlay (Max-Heap & Linked Memory graph points) */}
          <g>
            <path
              d="M 200 100 L 142 172 L 106 254 M 200 100 L 258 172 L 294 254 M 142 172 L 258 172"
              fill="none"
              stroke="var(--botanical-ink)"
              strokeOpacity="0.36"
              strokeWidth="1.1"
              strokeDasharray="2.5 3"
            />
            {[
              {cx: 200, cy: 100, r: 5.5, fill: 'var(--butter-yellow)'},
              {cx: 142, cy: 172, r: 4.5, fill: 'var(--paper-cream)'},
              {cx: 258, cy: 172, r: 4.5, fill: 'var(--paper-cream)'},
              {cx: 106, cy: 254, r: 4, fill: 'var(--powder-blue)'},
              {cx: 294, cy: 254, r: 4, fill: 'var(--blush-pink)'},
              {cx: 200, cy: 218, r: 6.5, fill: 'var(--botanical-ink)'},
            ].map((pt, idx) => (
              <circle
                key={idx}
                cx={pt.cx}
                cy={pt.cy}
                r={pt.r}
                fill={pt.fill}
                stroke="var(--botanical-ink)"
                strokeWidth="1.2"
              />
            ))}
          </g>

          {/* Archival Specimen Annotations */}
          <g fill="var(--botanical-ink-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
            <text x="68" y="422">FIG. 01 — BOTANICAL LOGIC</text>
            <text x="68" y="438">C++ · SQL · UI/UX · AESTHETICS</text>
          </g>

          {/* Delicate Pastel Material Swatch Strip inside Plate */}
          <g transform="translate(248 416)">
            {[
              'var(--blush-pink)',
              'var(--soft-peach)',
              'var(--butter-yellow)',
              'var(--mint-green)',
              'var(--powder-blue)',
            ].map((color, idx) => (
              <rect
                key={idx}
                x={idx * 18}
                y="0"
                width="13"
                height="18"
                rx="3"
                fill={color}
                stroke="var(--botanical-ink)"
                strokeOpacity="0.25"
                strokeWidth="0.7"
              />
            ))}
          </g>
        </svg>
      </div>

      <figcaption className="meta-caption mt-3 flex items-center justify-between px-1">
        <span>Plate 01 · Herbarium &amp; Structure</span>
        <span>Original Archive Diagram</span>
      </figcaption>
    </figure>
  );
}
