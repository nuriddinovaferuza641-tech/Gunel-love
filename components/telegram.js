// =============================================================================
// components/telegram.js
// -----------------------------------------------------------------------------
// Wraps window.Telegram.WebApp so the rest of the app never has to guard
// against it being undefined (e.g. when previewing in a normal browser).
//
// NOTE ON COMPATIBILITY: this file intentionally avoids optional chaining
// (?.) and nullish coalescing (??). Both are ES2020 syntax that older
// WebKit/Safari builds (roughly iOS 12/13, still common on older iPhones
// like the 6/6s/7) cannot even PARSE — a single unsupported operator in any
// loaded module silently breaks the entire app, which is why the whole home
// screen would fail to load. Every guard below is written the old-fashioned
// way (`a && a.b`) so it runs on anything back to Safari 10+.
// =============================================================================

const tg = (window.Telegram && window.Telegram.WebApp) || null;

function init() {
  if (!tg) return;
  tg.ready();
  tg.expand();
  try {
    if (tg.setHeaderColor) tg.setHeaderColor("#08050f");
    if (tg.setBackgroundColor) tg.setBackgroundColor("#08050f");
  } catch (err) {
    /* older client versions may not support these calls — safe to ignore */
  }
  document.documentElement.style.setProperty(
    "--tg-viewport-height",
    (tg.viewportStableHeight || window.innerHeight) + "px"
  );
}

/** Light haptic tick — used on taps, flips, nav changes. */
function tap(style) {
  style = style || "light";
  if (tg && tg.HapticFeedback && tg.HapticFeedback.impactOccurred) {
    tg.HapticFeedback.impactOccurred(style);
  }
}

/** Success haptic — used on gift opening, letter reveal. */
function celebrate() {
  if (tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred) {
    tg.HapticFeedback.notificationOccurred("success");
  }
}

function showBackButton(onClick) {
  if (!tg || !tg.BackButton) return;
  tg.BackButton.show();
  tg.BackButton.onClick(onClick);
}

function hideBackButton() {
  if (tg && tg.BackButton) tg.BackButton.hide();
}

export default { init, tap, celebrate, showBackButton, hideBackButton, raw: tg };
