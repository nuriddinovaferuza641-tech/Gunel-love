// =============================================================================
// components/fx.js
// -----------------------------------------------------------------------------
// One-shot celebration burst used when the gift box is opened: confetti
// pieces, drifting balloons and floating hearts, all built with GSAP so
// they stay perfectly smooth and clean themselves up afterwards.
// =============================================================================

const CONFETTI_COLORS = ["#d8a877", "#f0d5ae", "#f6c9dd", "#b5588f", "#fdf6f0"];

export function celebrate(layer, gsap) {
  spawnConfetti(layer, gsap);
  spawnBalloons(layer, gsap);
  spawnHearts(layer, gsap);
}

function spawnConfetti(layer, gsap) {
  const count = 60;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    const size = 6 + Math.random() * 6;
    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    Object.assign(piece.style, {
      width: `${size}px`,
      height: `${size * 0.4}px`,
      background: color,
      left: `${Math.random() * 100}vw`,
      top: "-5vh",
      borderRadius: "2px",
    });
    layer.appendChild(piece);

    gsap.to(piece, {
      y: "110vh",
      x: `+=${Math.random() * 200 - 100}`,
      rotation: Math.random() * 720 - 360,
      duration: 2.6 + Math.random() * 1.8,
      delay: Math.random() * 0.6,
      ease: "power1.in",
      onComplete: () => piece.remove(),
    });
  }
}

function spawnBalloons(layer, gsap) {
  const count = 6;
  for (let i = 0; i < count; i++) {
    const balloon = document.createElement("div");
    balloon.className = "balloon";
    const hue = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    const w = 40 + Math.random() * 16;
    Object.assign(balloon.style, {
      width: `${w}px`,
      height: `${w * 1.25}px`,
      left: `${10 + i * 15 + Math.random() * 6}vw`,
      top: "105vh",
      borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
      background: `radial-gradient(circle at 35% 30%, ${hue}, transparent 70%), ${hue}`,
      opacity: 0.9,
    });
    layer.appendChild(balloon);

    gsap.to(balloon, {
      y: "-130vh",
      x: `+=${Math.random() * 60 - 30}`,
      duration: 5 + Math.random() * 2,
      delay: Math.random() * 0.8,
      ease: "power1.out",
      onComplete: () => balloon.remove(),
    });
  }
}

function spawnHearts(layer, gsap) {
  const count = 16;
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("div");
    heart.className = "floating-heart";
    heart.innerHTML = `<svg viewBox="0 0 32 29" width="20" height="18">
      <path d="M16 29C4 20 0 13 0 8 0 3 4 0 8 0c4 0 6 2 8 5 2-3 4-5 8-5 4 0 8 3 8 8 0 5-4 12-16 21Z"
        fill="var(--rose-gold-light, #f0d5ae)"/></svg>`;
    Object.assign(heart.style, {
      left: `${20 + Math.random() * 60}vw`,
      top: "60vh",
      opacity: 0,
    });
    layer.appendChild(heart);

    gsap.to(heart, {
      y: -300 - Math.random() * 200,
      x: `+=${Math.random() * 80 - 40}`,
      opacity: 1,
      duration: 3 + Math.random(),
      delay: 0.3 + Math.random() * 1,
      ease: "power1.out",
      onComplete: () => {
        gsap.to(heart, { opacity: 0, duration: 0.5, onComplete: () => heart.remove() });
      },
    });
  }
}
