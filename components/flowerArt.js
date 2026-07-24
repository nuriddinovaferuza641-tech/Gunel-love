// =============================================================================
// components/flowerArt.js
// -----------------------------------------------------------------------------
// Two flower illustrations — a layered peony and a six-petal lily — built
// procedurally from simple shapes so they stay lightweight. Used as large,
// low-opacity ambient blooms in the background layer (see app.js) and can
// also be reused anywhere else a "peony" or "lily" accent is wanted.
// Only these two flowers are used anywhere in the app, per the brief.
// =============================================================================

export function peonyBloomSVG({ size = 260 } = {}) {
  const outerCount = 10;
  let outerPetals = "";
  for (let i = 0; i < outerCount; i++) {
    const angle = (360 / outerCount) * i;
    const scale = i % 2 === 0 ? 1 : 0.84;
    outerPetals += `<ellipse cx="0" cy="-34" rx="17" ry="30" transform="rotate(${angle}) scale(${scale})"
      fill="var(--blush, #f6c9dd)" opacity="0.8" />`;
  }
  const innerCount = 8;
  let innerPetals = "";
  for (let i = 0; i < innerCount; i++) {
    const angle = (360 / innerCount) * i + 18;
    innerPetals += `<ellipse cx="0" cy="-16" rx="10" ry="17" transform="rotate(${angle})"
      fill="var(--blush-soft, #fbe1ec)" opacity="0.9" />`;
  }
  return `
    <svg viewBox="0 0 260 260" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"
      role="img" aria-label="Peony illustration">
      <g transform="translate(130,130)">
        ${outerPetals}
        ${innerPetals}
        <circle r="9" fill="var(--rose-gold, #d8a877)" opacity="0.9" />
      </g>
    </svg>`;
}

export function lilyBloomSVG({ size = 240 } = {}) {
  const petalCount = 6;
  let petals = "";
  for (let i = 0; i < petalCount; i++) {
    const angle = (360 / petalCount) * i;
    petals += `<path d="M0 0C6 -30 6 -70 0 -100C-6 -70 -6 -30 0 0Z"
      transform="rotate(${angle})" fill="var(--starlight, #fdf6f0)" opacity="0.8" />`;
  }
  let stamens = "";
  for (let i = 0; i < 6; i++) {
    const angle = (360 / 6) * i + 30;
    stamens += `<line x1="0" y1="0" x2="0" y2="-38" transform="rotate(${angle})"
      stroke="var(--rose-gold, #d8a877)" stroke-width="2" stroke-linecap="round" opacity="0.75" />`;
  }
  return `
    <svg viewBox="0 0 200 200" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"
      role="img" aria-label="Lily illustration">
      <g transform="translate(100,100)">
        ${petals}
        ${stamens}
        <circle r="6" fill="var(--rose-gold-light, #f0d5ae)" />
      </g>
    </svg>`;
}
