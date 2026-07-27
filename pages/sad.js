// =============================================================================
// pages/sad.js
// -----------------------------------------------------------------------------
// A single heart, tapped whenever she needs comfort. Each tap shows a random
// hand-written message from the "supportMessages" Firestore collection.
// =============================================================================

import { pickRandom } from "../firebase.js";

export function initSad({ data, gsap, telegram }) {
  const heart = document.getElementById("sad-heart");
  const messageBox = document.getElementById("sad-message");
  const messages = data.supportMessages || [];

  heart.addEventListener("click", () => {
    telegram.tap("medium");

    gsap.fromTo(
      heart,
      { scale: 1 },
      { scale: 1.25, duration: 0.25, yoyo: true, repeat: 1, ease: "power1.inOut" }
    );

    const message = pickRandom(messages);
    const text = (message && message.text) || "Добавь сообщения поддержки в коллекцию \"supportMessages\".";

    gsap.to(messageBox, {
      opacity: 0,
      y: 8,
      duration: 0.2,
      onComplete: () => {
        messageBox.textContent = text;
        gsap.to(messageBox, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
      },
    });
  });
}
