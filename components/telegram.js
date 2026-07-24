// =============================================================================
// components/telegram.js
// -----------------------------------------------------------------------------
// Wraps window.Telegram.WebApp so the rest of the app never has to guard
// against it being undefined (e.g. when previewing in a normal browser).
// =============================================================================

const tg = window.Telegram?.WebApp ?? null;

function init() {
  if (!tg) return;
  tg.ready();
  tg.expand();
  try {
    tg.setHeaderColor?.("#08050f");
    tg.setBackgroundColor?.("#08050f");
  } catch {
    /* older client versions may not support these calls — safe to ignore */
  }
  document.documentElement.style.setProperty(
    "--tg-viewport-height",
    `${tg.viewportStableHeight || window.innerHeight}px`
  );
}

/** Light haptic tick — used on taps, flips, nav changes. */
function tap(style = "light") {
  tg?.HapticFeedback?.impactOccurred?.(style);
}

/** Success haptic — used on gift opening, letter reveal. */
function celebrate() {
  tg?.HapticFeedback?.notificationOccurred?.("success");
}

function showBackButton(onClick) {
  if (!tg?.BackButton) return;
  tg.BackButton.show();
  tg.BackButton.onClick(onClick);
}

function hideBackButton() {
  tg?.BackButton?.hide();
}

export default { init, tap, celebrate, showBackButton, hideBackButton, raw: tg };
