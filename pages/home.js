// =============================================================================
// pages/home.js
// -----------------------------------------------------------------------------
// Populates the hero photo, starts the live "days/hours/minutes/seconds
// together" counter, shows a random quote from Firestore, and reveals the
// menu tiles that lead to every other section.
// Relationship start date is fixed to May 16 of the current (or, right after
// New Year's, previous) year — see resolveStartDate().
// =============================================================================

import { startCounter } from "../components/counter.js";
import { addFlowerCorner } from "../components/decorations.js";

/** May 16 nearest to "now", so the counter never shows a negative duration. */
function resolveStartDate(settings) {
  if (settings && settings.relationshipStartDate) {
    const parsed = new Date(settings.relationshipStartDate);
    if (!isNaN(parsed)) return parsed;
  }
  const now = new Date();
  const year = now.getMonth() === 0 && now.getDate() < 16 ? now.getFullYear() - 1 : now.getFullYear();
  return new Date(year, 4, 16, 0, 0, 0); // month index 4 = May
}

export function initHome({ data, gsap, telegram, navigate }) {
  const heroImg = document.getElementById("hero-img");
  const heroNames = document.getElementById("hero-names");
  const quoteText = document.getElementById("quote-text");
  const menuGrid = document.getElementById("menu-grid");
  const heroCard = document.getElementById("hero");

  addFlowerCorner(heroCard, "top-right");

  const heroPhotoUrl = data.settings && data.settings.heroPhotoUrl;
  if (heroPhotoUrl) {
    heroImg.src = heroPhotoUrl;
    heroImg.style.display = "block";
    heroImg.addEventListener("error", () => {
      heroImg.style.display = "none";
      heroCard.classList.add("hero--empty");
    });
  } else {
    heroCard.classList.add("hero--empty");
  }
  heroNames.textContent = (data.settings && data.settings.heroCaption) || "Мы";

  if (data.quote && data.quote.text) {
    quoteText.textContent = data.quote.text;
  } else {
    quoteText.textContent = "Добавь цитату в коллекцию quotes в Firestore.";
  }

  startCounter(resolveStartDate(data.settings), {
    days: document.getElementById("counter-days"),
    hours: document.getElementById("counter-hours"),
    minutes: document.getElementById("counter-minutes"),
    seconds: document.getElementById("counter-seconds"),
  });

  menuGrid.addEventListener("click", (e) => {
    const tile = e.target.closest("[data-nav]");
    if (!tile) return;
    telegram.tap();
    navigate(tile.dataset.nav);
  });

  // gentle entrance for the home screen contents
  gsap.from("#home-inner > *", {
    opacity: 0,
    y: 18,
    duration: 0.7,
    stagger: 0.08,
    ease: "power2.out",
  });
}
