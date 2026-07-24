// =============================================================================
// pages/intro.js
// -----------------------------------------------------------------------------
// Orchestrates the very first moments of the experience:
//   1. Starry sky is already animating behind everything (see app.js).
//   2. The calligraphy title "Для Гунели ❤" fades in over the stars.
//   3. It settles, then transitions into the "Happy Birthday" wish screen.
//   4. Tapping "Open my gift" hands off to the rest of the app.
// =============================================================================

import { constellationSealSVG } from "../components/constellationSeal.js";

export function initIntro({ gsap, telegram, onOpenGift }) {
  const introSeal = document.getElementById("intro-seal");
  const introTitle = document.getElementById("intro-title");
  const introHeart = document.getElementById("intro-heart");
  const introSub = document.getElementById("intro-sub");
  const screenIntro = document.getElementById("screen-intro");
  const screenWish = document.getElementById("screen-wish");
  const openGiftBtn = document.getElementById("open-gift-btn");

  introSeal.innerHTML = constellationSealSVG({ id: "intro-seal-svg" });

  const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

  tl.set([introTitle, introHeart, introSub], { opacity: 0, y: 16 })
    .set(introSeal, { opacity: 0, scale: 0.8 })
    .to(introSeal, { opacity: 1, scale: 1, duration: 1 }, 0.1)
    .to(introTitle, { opacity: 1, y: 0, duration: 1.2 }, 0.5)
    .to(introHeart, { opacity: 1, y: 0, duration: 0.8 }, 1.3)
    .to(introSub, { opacity: 1, y: 0, duration: 1 }, 1.7)
    // hold on the title for a breath
    .to({}, { duration: 1.6 })
    // cross-fade into the wish screen
    .to(screenIntro.querySelector(".screen__inner"), { opacity: 0, y: -14, duration: 0.7 })
    .call(() => {
      screenIntro.classList.remove("is-active");
      screenWish.classList.add("is-active");
    })
    .fromTo(
      screenWish.querySelector(".screen__inner"),
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.9 }
    );

  openGiftBtn.addEventListener("click", () => {
    telegram.tap("medium");
    gsap.to(screenWish.querySelector(".screen__inner"), {
      opacity: 0,
      y: -16,
      duration: 0.5,
      ease: "power2.in",
      onComplete: () => {
        screenWish.classList.remove("is-active");
        onOpenGift();
      },
    });
  });
}
