// =============================================================================
// pages/music.js
// -----------------------------------------------------------------------------
// A small vinyl-styled audio player. Tracks are local files under
// /assets/music, with metadata (file name + optional title) read from the
// Firestore "music" collection (see firebase.js → getMusicTracks). The disc
// visually spins only while audio is actually playing.
// =============================================================================

export function initMusic({ data, telegram }) {
  const disc = document.getElementById("vinyl-disc");
  const trackNameEl = document.getElementById("track-name");
  const playBtn = document.getElementById("play-btn");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const progressBar = document.getElementById("progress-bar");
  const progressFill = document.getElementById("progress-fill");
  const trackList = document.getElementById("track-list");

  const tracks = data.musicTracks || [];
  let currentIndex = 0;
  const audio = new Audio();
  audio.preload = "metadata";

  function renderTrackList() {
    if (tracks.length === 0) {
      trackList.innerHTML = `<p style="text-align:center;">Добавь mp3 в assets/music/ и создай документ в коллекции "music".</p>`;
      return;
    }
    trackList.innerHTML = tracks
      .map(
        (t, i) => `
        <div class="track-list__item glass ${i === currentIndex ? "is-active" : ""}" data-index="${i}">
          <span>${i === currentIndex ? "♪" : "○"}</span>
          <span>${escapeHtml(t.name)}</span>
        </div>`
      )
      .join("");
  }

  function loadTrack(index, { autoplay = false } = {}) {
    if (tracks.length === 0) return;
    currentIndex = (index + tracks.length) % tracks.length;
    const track = tracks[currentIndex];
    audio.src = track.url;
    trackNameEl.textContent = track.name;
    renderTrackList();
    progressFill.style.width = "0%";
    if (autoplay) play();
  }

  function play() {
    if (tracks.length === 0) return;
    audio.play().catch(() => {});
    disc.classList.add("is-playing");
    playBtn.textContent = "❚❚";
  }

  function pause() {
    audio.pause();
    disc.classList.remove("is-playing");
    playBtn.textContent = "▶";
  }

  playBtn.addEventListener("click", () => {
    telegram.tap();
    if (audio.paused) play();
    else pause();
  });

  prevBtn.addEventListener("click", () => {
    telegram.tap();
    loadTrack(currentIndex - 1, { autoplay: !audio.paused });
  });

  nextBtn.addEventListener("click", () => {
    telegram.tap();
    loadTrack(currentIndex + 1, { autoplay: !audio.paused });
  });

  trackList.addEventListener("click", (e) => {
    const item = e.target.closest("[data-index]");
    if (!item) return;
    telegram.tap();
    loadTrack(Number(item.dataset.index), { autoplay: true });
  });

  progressBar.addEventListener("click", (e) => {
    if (!audio.duration) return;
    const rect = progressBar.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    audio.currentTime = ratio * audio.duration;
  });

  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    progressFill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
  });

  audio.addEventListener("ended", () => {
    loadTrack(currentIndex + 1, { autoplay: true });
  });

  if (tracks.length > 0) {
    loadTrack(0);
  } else {
    trackNameEl.textContent = "Нет треков";
  }
  renderTrackList();
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
