// =============================================================================
// pages/letters.js
// -----------------------------------------------------------------------------
// Envelope → paper-unfold → typewriter reveal, backed by an unlimited list of
// hand-written letters from Firestore. Tapping the envelope opens a random
// letter; the list below lets her reread any specific one.
// =============================================================================

let typewriterTimer = null;

function typewrite(el, text, { speed = 26, onDone } = {}) {
  clearInterval(typewriterTimer);
  el.classList.remove("is-done");
  el.textContent = "";
  let i = 0;
  typewriterTimer = setInterval(() => {
    el.textContent += text[i];
    i++;
    if (i >= text.length) {
      clearInterval(typewriterTimer);
      el.classList.add("is-done");
      if (onDone) onDone();
    }
  }, speed);
}

export function initLetters({ data, gsap, telegram }) {
  const envelope = document.getElementById("envelope");
  const envelopeHint = document.getElementById("envelope-hint");
  const letterPaper = document.getElementById("letter-paper");
  const letterTitle = document.getElementById("letter-title");
  const letterBody = document.getElementById("letter-body");
  const letterList = document.getElementById("letter-list");

  const letters = data.letters || [];

  function renderList() {
    if (letters.length === 0) {
      letterList.innerHTML = `<p style="text-align:center;">Добавь письма в коллекцию "letters" в Firestore.</p>`;
      return;
    }
    letterList.innerHTML = letters
      .map(
        (l, i) => `
        <button class="letter-list__item glass glass-card--interactive" data-index="${i}" type="button">
          <span>✉</span>
          <span class="letter-list__title">${escapeHtml(l.title || "Без названия")}</span>
        </button>`
      )
      .join("");
  }

  function openLetter(letter) {
    if (!letter) return;
    telegram.celebrate();
    envelope.classList.add("is-open");

    letterTitle.textContent = letter.title || "";
    letterBody.textContent = "";

    gsap.set(letterPaper, { maxHeight: 0, opacity: 0, y: 24, scale: 0.97 });
    gsap.to(letterPaper, {
      maxHeight: 3000,
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.9,
      ease: "power3.out",
      onComplete: () => {
        typewrite(letterBody, letter.body || "");
      },
    });

    letterPaper.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  envelope.addEventListener("click", () => {
    telegram.tap();
    const random = letters[Math.floor(Math.random() * letters.length)];
    if (!random) {
      envelopeHint.textContent = "Добавь письма в Firestore, чтобы открыть конверт.";
      return;
    }
    openLetter(random);
  });

  letterList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-index]");
    if (!btn) return;
    telegram.tap();
    openLetter(letters[Number(btn.dataset.index)]);
  });

  renderList();
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
