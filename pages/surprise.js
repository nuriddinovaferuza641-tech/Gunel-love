// =============================================================================
// pages/surprise.js
// -----------------------------------------------------------------------------
// The grand finale. The gift box can be opened by tapping it or by physically
// shaking the phone (DeviceMotion, where the browser/Telegram client allows
// it). Opening triggers confetti + balloons + floating hearts, reveals the
// final birthday message (written by hand, stored in Firestore settings),
// and — if a track was configured — starts a soft background song that
// keeps playing for as long as she stays on this screen.
// =============================================================================

import { celebrate as celebrateFx } from "../components/fx.js";
import { constellationSealSVG } from "../components/constellationSeal.js";

const SHAKE_THRESHOLD = 16; // m/s² of combined delta — tuned to ignore normal handling

export function initSurprise({ data, gsap, telegram }) {
  const giftBox = document.getElementById("gift-box");
  const hint = document.getElementById("surprise-hint");
  const messageBox = document.getElementById("surprise-message");
  const messageSeal = document.getElementById("surprise-seal");
  const messageBody = document.getElementById("surprise-body");
  const fxLayer = document.getElementById("fx-layer");
  const musicToggle = document.getElementById("surprise-music-toggle");

  messageSeal.innerHTML = constellationSealSVG({ id: "surprise-seal-svg" });

  let opened = false;
  let lastShakeCheck = { x: null, y: null, z: null };

  const finalMessage =
    (data.settings && data.settings.birthdayMessage) ||
    "Добавь финальное поздравление в поле \"birthdayMessage\" документа settings/main в Firestore.";

  // ---------------------------------------------------------------------
  // Background music (optional — only if settings.surpriseMusicFile is set)
  // ---------------------------------------------------------------------
  const surpriseMusicUrl = data.settings && data.settings.surpriseMusicUrl;
  const surpriseAudio = surpriseMusicUrl ? new Audio(surpriseMusicUrl) : null;
  if (surpriseAudio) {
    surpriseAudio.loop = true;
    surpriseAudio.preload = "auto";
  }
  let musicStarted = false;

  function startMusic() {
    if (!surpriseAudio || musicStarted) return;
    musicStarted = true;
    surpriseAudio.volume = 0;
    surpriseAudio
      .play()
      .then(() => {
        gsap.to(surpriseAudio, { volume: 0.7, duration: 1.6, ease: "power1.out" });
      })
      .catch(() => {
        // Autoplay was blocked (can happen outside Telegram, e.g. some
        // desktop browsers) — she can still start it with the toggle.
        musicStarted = false;
      });
    musicToggle.classList.add("is-visible");
    musicToggle.textContent = "🎵";
    musicToggle.setAttribute("aria-label", "Остановить музыку");
  }

  function toggleMusic() {
    if (!surpriseAudio) return;
    telegram.tap();
    if (surpriseAudio.paused) {
      surpriseAudio.play().catch(() => {});
      musicToggle.textContent = "🎵";
      musicToggle.setAttribute("aria-label", "Остановить музыку");
    } else {
      surpriseAudio.pause();
      musicToggle.textContent = "🔇";
      musicToggle.setAttribute("aria-label", "Включить музыку");
    }
  }

  musicToggle.addEventListener("click", toggleMusic);

  // Pause the music if she navigates to any other screen.
  document.body.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-nav]");
    if (!trigger) return;
    if (trigger.dataset.nav !== "surprise" && surpriseAudio && !surpriseAudio.paused) {
      surpriseAudio.pause();
    }
  });

  // ---------------------------------------------------------------------
  // Opening the gift
  // ---------------------------------------------------------------------
  function open() {
    if (opened) return;
    opened = true;
    telegram.celebrate();
    hint.textContent = "";

    const tl = gsap.timeline();
    tl.to(giftBox, { scale: 1.08, duration: 0.15, ease: "power1.out" })
      .to(giftBox, { scale: 0, opacity: 0, duration: 0.35, ease: "back.in(1.6)" })
      .call(() => celebrateFx(fxLayer, gsap))
      .to(
        messageBody,
        { duration: 0.01, onStart: () => (messageBody.textContent = finalMessage) },
        "-=0.1"
      )
      .fromTo(
        messageSeal,
        { opacity: 0, scale: 0.7 },
        { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.6)" },
        "-=0.1"
      )
      .to(messageBox, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, "-=0.3");
  }

  giftBox.addEventListener("click", () => {
    if (opened) return;
    telegram.tap();
    startMusic(); // called synchronously on the tap so autoplay isn't blocked
    giftBox.classList.add("is-shaking");
    setTimeout(() => {
      giftBox.classList.remove("is-shaking");
      open();
    }, 500);
  });

  function handleMotion(e) {
    if (opened) return;
    const acc = e.accelerationIncludingGravity || e.acceleration;
    if (!acc) return;
    const { x, y, z } = acc;
    if (lastShakeCheck.x !== null) {
      const delta =
        Math.abs(x - lastShakeCheck.x) + Math.abs(y - lastShakeCheck.y) + Math.abs(z - lastShakeCheck.z);
      if (delta > SHAKE_THRESHOLD) {
        giftBox.classList.add("is-shaking");
        startMusic();
        open();
      }
    }
    lastShakeCheck = { x, y, z };
  }

  // DeviceMotion requires an explicit permission prompt on iOS Safari; inside
  // Telegram's WebView it is generally available without prompting. We ask
  // only on first interaction with the screen to avoid an unsolicited prompt.
  function enableShakeDetection() {
    if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
      DeviceMotionEvent.requestPermission()
        .then((state) => {
          if (state === "granted") window.addEventListener("devicemotion", handleMotion);
        })
        .catch(() => {});
    } else if (typeof DeviceMotionEvent !== "undefined") {
      window.addEventListener("devicemotion", handleMotion);
    }
  }

  document.getElementById("screen-surprise").addEventListener(
    "pointerdown",
    () => {
      enableShakeDetection();
    },
    { once: true }
  );
}
