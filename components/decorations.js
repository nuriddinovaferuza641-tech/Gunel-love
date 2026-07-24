// =============================================================================
// components/decorations.js
// -----------------------------------------------------------------------------
// Small decorative accents referenced in the brief:
//   - Peony / lily line-art in card corners
//   - A very subtle nod to Fluttershy (three butterflies) and Rarity
//     (three gems) — abstract cutie-mark-style icons, not character art —
//     used sparingly as tiny corner ornaments, never as the main motif.
// =============================================================================

const FLOWER_CORNER = `
  <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" stroke="var(--rose-gold, #d8a877)" stroke-width="0.8" opacity="0.7">
      <path d="M4 56C4 40 14 30 30 28"/>
      <path d="M30 28c-4-8 0-16 8-18"/>
      <path d="M30 28c4-6 12-8 18-4"/>
      <circle cx="38" cy="10" r="4" fill="var(--blush, #f6c9dd)" stroke="none"/>
      <circle cx="48" cy="24" r="3" fill="var(--starlight, #fdf6f0)" stroke="none" opacity="0.85"/>
    </g>
  </svg>`;

// Three small butterflies — a gentle nod to Fluttershy, abstracted as a
// generic decorative cutie-mark rather than reproduced show artwork.
const FLUTTERSHY_NOD = `
  <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
    <g fill="var(--blush, #f6c9dd)" opacity="0.8">
      <path d="M20 20c-6-6-14-4-14 2s8 8 14 2Zm0 0c6-6 14-4 14 2s-8 8-14-2Z"/>
      <path d="M34 32c-4-4-10-3-10 1s6 6 10 2Zm0 0c4-4 10-3 10 1s-6 6-10-2Z" opacity="0.7"/>
      <path d="M14 40c-3-3-8-2-8 1s5 5 8 1.5Zm0 0c3-3 8-2 8 1s-5 5-8-1.5Z" opacity="0.6"/>
    </g>
  </svg>`;

// Three small gems — a gentle nod to Rarity, abstracted the same way.
const RARITY_NOD = `
  <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
    <g fill="var(--rose-gold-light, #f0d5ae)" opacity="0.85">
      <path d="M14 14l6 6-6 8-6-8Z"/>
      <path d="M34 10l7 7-7 9-7-9Z" opacity="0.75"/>
      <path d="M24 30l5 5-5 7-5-7Z" opacity="0.65"/>
    </g>
  </svg>`;

const NODS = { fluttershy: FLUTTERSHY_NOD, rarity: RARITY_NOD };

/** Adds a small flower ornament to the given corner of `container`. */
export function addFlowerCorner(container, corner = "top-right") {
  const el = document.createElement("div");
  el.className = "deco-flower";
  el.style.width = "60px";
  el.style.height = "60px";
  positionCorner(el, corner);
  el.innerHTML = FLOWER_CORNER;
  container.appendChild(el);
}

/**
 * Adds one tiny MLP nod to a corner. Pass "fluttershy" or "rarity" for a
 * specific one, or omit `type` for a random pick.
 */
export function addMlpNod(container, corner = "bottom-left", type = null) {
  const el = document.createElement("div");
  el.className = "mlp-nod";
  positionCorner(el, corner);
  const chosen = type && NODS[type] ? NODS[type] : Object.values(NODS)[Math.floor(Math.random() * 2)];
  el.innerHTML = chosen;
  container.appendChild(el);
}

function positionCorner(el, corner) {
  el.style.position = "absolute";
  const [v, h] = corner.split("-");
  el.style[v] = "10px";
  el.style[h] = "10px";
}
