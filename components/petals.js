// =============================================================================
// components/petals.js
// -----------------------------------------------------------------------------
// Slow-falling peony and lily petals for ambient atmosphere. Petals are drawn
// as simple soft-edged vector shapes (not photographic flowers) so they stay
// lightweight and match the illustrated, luxury feel of the app.
// =============================================================================

const PEONY_PETAL = `
  <svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 2c9 4 14 12 12 20-2 8-10 14-12 16-2-2-10-8-12-16C6 14 11 6 20 2Z"
      fill="var(--blush, #f6c9dd)"/>
  </svg>`;

const LILY_PETAL = `
  <svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 2c4 8 4 20 0 36-4-16-4-28 0-36Z" fill="var(--starlight, #fdf6f0)" opacity="0.8"/>
  </svg>`;

/**
 * Spawns a fixed number of petals into `container` (absolutely positioned),
 * each with a randomized fall path, size, delay and duration.
 */
export function initPetals(container, { count = 14 } = {}) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "petal";
    el.innerHTML = Math.random() > 0.5 ? PEONY_PETAL : LILY_PETAL;

    const size = 10 + Math.random() * 14;
    const left = Math.random() * 100;
    const duration = 16 + Math.random() * 18;
    const delay = -Math.random() * duration;
    const drift = `${Math.random() * 120 - 60}px`;

    el.style.width = `${size}px`;
    el.style.left = `${left}vw`;
    el.style.animationDuration = `${duration}s`;
    el.style.animationDelay = `${delay}s`;
    el.style.setProperty("--drift", drift);

    frag.appendChild(el);
  }
  container.appendChild(frag);
}
