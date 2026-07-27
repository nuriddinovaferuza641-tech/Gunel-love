// =============================================================================
// components/starfield.js
// -----------------------------------------------------------------------------
// Draws a soft field of twinkling stars on a full-viewport canvas. Density is
// tuned down on small screens for Telegram-in-app performance, and the loop
// pauses entirely when the tab/mini-app is hidden or reduced-motion is set.
// =============================================================================

export function initStarfield(canvas) {
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let stars = [];
  let width = 0;
  let height = 0;
  // Capping at 1.5x (instead of the device's true DPR, often 2x-3x on
  // Retina screens) meaningfully cuts canvas fill-rate cost on weak/old
  // GPUs, at a barely-noticeable softness cost for a field of small dots.
  let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let rafId = null;
  let running = true;

  function resize() {
    function resize() {
  width = window.innerWidth;
  height = window.innerHeight;

  canvas.style.width = width + "px";
  canvas.style.height = height + "px";

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  seedStars();
}
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedStars();
  }

  function seedStars() {
    const area = width * height;
    // Lower ceiling (110 instead of 180) — fewer draw calls per frame.
    const count = Math.min(110, Math.max(50, Math.floor(area / 11000)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.3 + 0.3,
      baseAlpha: Math.random() * 0.5 + 0.3,
      twinkleSpeed: Math.random() * 0.015 + 0.004,
      phase: Math.random() * Math.PI * 2,
      drift: Math.random() * 0.04 - 0.02,
    }));
  }

  function draw(time) {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    for (const s of stars) {
      const twinkle = Math.sin(time * s.twinkleSpeed + s.phase) * 0.4 + 0.6;
      const alpha = reduceMotion ? s.baseAlpha : s.baseAlpha * twinkle;
      s.x += s.drift;
      if (s.x < 0) s.x = width;
      if (s.x > width) s.x = 0;

      ctx.beginPath();
      ctx.fillStyle = `rgba(253, 246, 240, ${alpha.toFixed(3)})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduceMotion) {
      rafId = requestAnimationFrame(draw);
    }
  }

  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    running = document.visibilityState === "visible";
    if (running && !reduceMotion) rafId = requestAnimationFrame(draw);
  });

  if (reduceMotion) {
    draw(0); // paint once, statically
  } else {
    rafId = requestAnimationFrame(draw);
  }

  return () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resize);
  };
}
