// =============================================================================
// components/constellationSeal.js
// -----------------------------------------------------------------------------
// The app's signature element: a small set of stars joined by thin lines that
// trace the outline of a heart — echoing "we found each other under the same
// sky". Reused everywhere something needs to feel sealed or blessed: the
// loader, the intro fade-in, and as a wax-seal stamp on the envelope.
// Pure SVG string generator — no dependencies.
// =============================================================================

// Points hand-placed to read as a heart when connected in order.
const HEART_POINTS = [
  [50, 30],
  [38, 16],
  [22, 18],
  [12, 32],
  [14, 48],
  [50, 82],
  [86, 48],
  [88, 32],
  [78, 18],
  [62, 16],
  [50, 30],
];

export function constellationSealSVG({ id = "seal", animated = true } = {}) {
  const line = HEART_POINTS.map((p) => p.join(",")).join(" ");
  const stars = HEART_POINTS.slice(0, -1)
    .map(
      (p, i) => `
      <circle cx="${p[0]}" cy="${p[1]}" r="${i % 2 === 0 ? 2.6 : 1.8}"
        fill="var(--rose-gold-light, #f0d5ae)">
        ${
          animated
            ? `<animate attributeName="opacity" values="0.5;1;0.5" dur="${2 + (i % 3)}s"
                 repeatCount="indefinite" begin="${i * 0.15}s" />`
            : ""
        }
      </circle>`
    )
    .join("");

  return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img"
      aria-label="Constellation heart seal" id="${id}">
      <polyline points="${line}" fill="none" stroke="var(--rose-gold, #d8a877)"
        stroke-width="0.7" stroke-linejoin="round" stroke-linecap="round" opacity="0.55" />
      ${stars}
    </svg>
  `;
}
