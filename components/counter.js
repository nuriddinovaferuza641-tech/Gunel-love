// =============================================================================
// components/counter.js
// -----------------------------------------------------------------------------
// Ticks a live duration since a given start date into four DOM nodes
// (days / hours / minutes / seconds). Returns a stop() function.
// =============================================================================

export function startCounter(startDate, elements) {
  const { days, hours, minutes, seconds } = elements;

  function tick() {
    const now = Date.now();
    let diff = Math.max(0, now - startDate.getTime());

    const d = Math.floor(diff / 86_400_000);
    diff -= d * 86_400_000;
    const h = Math.floor(diff / 3_600_000);
    diff -= h * 3_600_000;
    const m = Math.floor(diff / 60_000);
    diff -= m * 60_000;
    const s = Math.floor(diff / 1000);

    days.textContent = String(d);
    hours.textContent = String(h).padStart(2, "0");
    minutes.textContent = String(m).padStart(2, "0");
    seconds.textContent = String(s).padStart(2, "0");
  }

  tick();
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
}
