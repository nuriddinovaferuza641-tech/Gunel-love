// =============================================================================
// pages/whyyou.js
// -----------------------------------------------------------------------------
// A grid of flip cards. Front shows a numbered mark, back reveals a reason
// written by hand and stored in Firestore ("reasons"), already shuffled by
// firebase.js so the order is different every visit.
// =============================================================================

export function initWhyYou({ data, gsap, telegram }) {
  const grid = document.getElementById("reason-grid");
  const reasons = data.reasons || [];

  if (reasons.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;">Добавь причины в коллекцию "reasons" в Firestore.</p>`;
    return;
  }

  grid.innerHTML = reasons
    .map(
      (r, i) => `
      <div class="flip-card" data-index="${i}">
        <div class="flip-card__inner">
          <div class="flip-card__face flip-card__face--front">
            <span class="flip-card__index">${String(i + 1).padStart(2, "0")}</span>
            <span class="eyebrow">Причина</span>
          </div>
          <div class="flip-card__face flip-card__face--back">${escapeHtml(r.text || "")}</div>
        </div>
      </div>`
    )
    .join("");

  gsap.from(grid.children, { opacity: 0, y: 16, duration: 0.5, stagger: 0.05, ease: "power2.out" });

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".flip-card");
    if (!card) return;
    telegram.tap();
    card.classList.toggle("is-flipped");
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
