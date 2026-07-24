// =============================================================================
// pages/gallery.js
// -----------------------------------------------------------------------------
// Three photo categories ("our photos", "my favorite photos of you",
// "my photos"), each backed by Firestore, each photo with a hand-written
// caption. Grid → fullscreen viewer with swipe/arrow navigation.
// =============================================================================

export function initGallery({ data, gsap, telegram }) {
  const tabs = document.getElementById("category-tabs");
  const grid = document.getElementById("photo-grid");
  const viewer = document.getElementById("photo-viewer");
  const viewerImg = document.getElementById("viewer-img");
  const viewerCaption = document.getElementById("viewer-caption");
  const viewerClose = document.getElementById("viewer-close");
  const viewerPrev = document.getElementById("viewer-prev");
  const viewerNext = document.getElementById("viewer-next");

  const photosByCategory = {
    our: data.photosOur || [],
    favorites: data.photosFavorites || [],
    mine: data.photosMine || [],
  };

  let currentCategory = "our";
  let currentPhotos = photosByCategory[currentCategory];
  let currentIndex = 0;

  function renderGrid() {
    currentPhotos = photosByCategory[currentCategory];
    if (currentPhotos.length === 0) {
      grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;">Здесь пока пусто. Добавь фото в assets/images и создай документ в Firestore.</p>`;
      return;
    }
    grid.innerHTML = currentPhotos
      .map(
        (p, i) => `
        <div class="photo-tile" data-index="${i}">
          <img src="${p.url}" alt="${escapeHtml(p.caption || "")}" loading="lazy" />
          ${p.caption ? '<span class="photo-tile__caption-dot"></span>' : ""}
        </div>`
      )
      .join("");
  }

  function openViewer(index) {
    currentIndex = index;
    updateViewer();
    viewer.classList.add("is-active");
    telegram.tap();
  }

  function updateViewer() {
    const photo = currentPhotos[currentIndex];
    if (!photo) return;
    gsap.fromTo(
      viewerImg,
      { opacity: 0, scale: 0.96 },
      { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out" }
    );
    viewerImg.src = photo.url;
    viewerImg.alt = photo.caption || "";
    viewerCaption.textContent = photo.caption || "";
  }

  function closeViewer() {
    viewer.classList.remove("is-active");
  }

  function step(delta) {
    if (currentPhotos.length === 0) return;
    currentIndex = (currentIndex + delta + currentPhotos.length) % currentPhotos.length;
    updateViewer();
    telegram.tap();
  }

  tabs.addEventListener("click", (e) => {
    const tab = e.target.closest(".category-tab");
    if (!tab) return;
    telegram.tap();
    tabs.querySelectorAll(".category-tab").forEach((t) => t.classList.remove("is-active"));
    tab.classList.add("is-active");
    currentCategory = tab.dataset.category;
    renderGrid();
    gsap.from(grid.children, { opacity: 0, y: 12, duration: 0.4, stagger: 0.03 });
  });

  grid.addEventListener("click", (e) => {
    const tile = e.target.closest(".photo-tile");
    if (!tile) return;
    openViewer(Number(tile.dataset.index));
  });

  viewerClose.addEventListener("click", closeViewer);
  viewerPrev.addEventListener("click", () => step(-1));
  viewerNext.addEventListener("click", () => step(1));

  // basic swipe support
  let touchStartX = 0;
  viewer.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX;
  });
  viewer.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) step(dx > 0 ? -1 : 1);
  });

  renderGrid();
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
