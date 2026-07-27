// =============================================================================
// app.js
// -----------------------------------------------------------------------------
// Boot sequence:
//   1. Init Telegram WebApp + background atmosphere (stars, aurora, petals).
//   2. Fetch every piece of Firebase content once, in parallel.
//   3. Hide the loader, play the intro sequence.
//   4. Wire the router (data-nav clicks) and lazily initialize each page's
//      interactivity the first time it's visited.
// No romantic text is ever written here — every string on screen either
// comes from Firestore or is fixed interface chrome (button labels,
// section titles) written once by the developer. Photos and music are local
// files under /assets, deployed as part of this repo on GitHub Pages.
// =============================================================================

import telegram from "./components/telegram.js";
import { initStarfield } from "./components/starfield.js";
import { initPetals } from "./components/petals.js";
import { addMlpNod } from "./components/decorations.js";
import { peonyBloomSVG, lilyBloomSVG } from "./components/flowerArt.js";
import { constellationSealSVG } from "./components/constellationSeal.js";
import {
  getLetters,
  getRandomQuote,
  getPhotosByCategory,
  getReasons,
  getSettings,
  getMusicTracks,
  fetchCollection,
} from "./firebase.js";

import { initIntro } from "./pages/intro.js";
import { initHome } from "./pages/home.js";
import { initLetters } from "./pages/letters.js";
import { initGallery } from "./pages/gallery.js";
import { initWhyYou } from "./pages/whyyou.js";
import { initSad } from "./pages/sad.js";
import { initMusic } from "./pages/music.js";
import { initSurprise } from "./pages/surprise.js";

const gsap = window.gsap;

const SCREEN_IDS = ["home", "letters", "gallery", "why", "sad", "music", "surprise"];
const CONTENT_LOAD_TIMEOUT_MS = 12000; // don't wait forever on a slow/old connection
const initializedScreens = new Set();
let appData = null;
let currentScreen = null;

// ---------------------------------------------------------------------------
// Boot
// -----------------------------------------------------------------------------
// Every stage below is individually guarded with try/catch. The goal is that
// ONE failing piece (a slow Firestore read, a missing CDN script, a bug in a
// single screen) never leaves the whole app stuck on a blank/loading screen —
// it degrades that one piece and keeps going, and if something truly fatal
// happens we show a visible retry message instead of an endless loader.
// ---------------------------------------------------------------------------
async function boot() {
  try {
    telegram.init();
  } catch (err) {
    console.error("[app] Telegram init failed:", err);
  }

  try {
    const canvas = document.getElementById("starfield-canvas");
    initStarfield(canvas);
    initPetals(document.getElementById("petal-field"), { count: 12 });
    document.getElementById("bg-flower-peony").innerHTML = peonyBloomSVG();
    document.getElementById("bg-flower-lily").innerHTML = lilyBloomSVG();
    document.getElementById("loader-seal").innerHTML = constellationSealSVG({ id: "loader-seal-svg" });
  } catch (err) {
    console.error("[app] Background decoration failed (non-fatal):", err);
  }

  try {
    appData = await withTimeout(loadAllContent(), CONTENT_LOAD_TIMEOUT_MS);
  } catch (err) {
    console.error("[app] Failed to load content from Firebase — continuing with empty data:", err);
    appData = emptyAppData();
  }

  hideLoader();

  try {
    initIntro({
      gsap: gsap,
      telegram: telegram,
      onOpenGift: function () {
        enterHome();
      },
    });
  } catch (err) {
    console.error("[app] Intro animation failed — skipping straight to Home:", err);
    enterHome();
  }

  setupRouter();
}

/** Rejects if `promise` hasn't settled within `ms` — keeps a slow/stuck network from hanging the loader forever. */
function withTimeout(promise, ms) {
  return new Promise(function (resolve, reject) {
    const timer = setTimeout(function () {
      reject(new Error("Timed out after " + ms + "ms"));
    }, ms);
    promise.then(
      function (value) {
        clearTimeout(timer);
        resolve(value);
      },
      function (err) {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

/** Fallback content shape so every page module still has arrays/objects to read, never undefined. */
function emptyAppData() {
  return {
    letters: [],
    quote: null,
    photosOur: [],
    photosFavorites: [],
    photosMine: [],
    reasons: [],
    supportMessages: [],
    settings: {},
    musicTracks: [],
  };
}

function hideLoader() {
  const loader = document.getElementById("loader");
  if (!loader) return;
  if (!gsap) {
    loader.classList.add("is-hidden");
    return;
  }
  gsap.to(loader, {
    opacity: 0,
    duration: 0.6,
    onComplete: function () {
      loader.classList.add("is-hidden");
    },
  });
}

/** Last-resort UI shown only if boot() itself throws — a message instead of an endless blank loader. */
function showFatalError() {
  const loader = document.getElementById("loader");
  if (!loader) return;
  loader.classList.remove("is-hidden");
  loader.innerHTML =
    '<div class="loader__error">' +
    "<p>Не получилось загрузить страницу. Проверь интернет-соединение и обнови страницу.</p>" +
    '<button class="btn btn--primary" id="loader-retry" type="button">Обновить страницу</button>' +
    "</div>";
  const retryBtn = document.getElementById("loader-retry");
  if (retryBtn) {
    retryBtn.addEventListener("click", function () {
      window.location.reload();
    });
  }
}

async function loadAllContent() {
  const [letters, quote, photosOur, photosFavorites, photosMine, reasons, supportMessages, settings, musicTracks] =
    await Promise.all([
      getLetters(),
      getRandomQuote(),
      getPhotosByCategory("our"),
      getPhotosByCategory("favorites"),
      getPhotosByCategory("mine"),
      getReasons(),
      fetchCollection("supportMessages"),
      getSettings(),
      getMusicTracks(),
    ]);

  return {
    letters,
    quote,
    photosOur,
    photosFavorites,
    photosMine,
    reasons,
    supportMessages,
    settings,
    musicTracks,
  };
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------
function setupRouter() {
  document.body.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-nav]");
    if (!trigger) return;
    navigate(trigger.dataset.nav);
  });
}

function enterHome() {
  document.getElementById("bottom-nav").style.display = "flex";
  navigate("home", { isEntry: true });
}

function navigate(screenName, { isEntry = false } = {}) {
  if (!SCREEN_IDS.includes(screenName)) return;
  const targetEl = document.getElementById(`screen-${screenName}`);
  if (!targetEl) return;

  if (currentScreen === screenName) return;

  // lazily initialize the page's interactivity exactly once
  if (!initializedScreens.has(screenName)) {
    initializedScreens.add(screenName);
    initializePage(screenName);
    decoratePage(screenName);
  }

  document.querySelectorAll(".screen").forEach((el) => el.classList.remove("is-active"));
  targetEl.classList.add("is-active");
  currentScreen = screenName;

  updateBottomNav(screenName);

  if (!isEntry && gsap) {
    gsap.fromTo(
      targetEl.querySelector(".screen__inner"),
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
    );
  }

  window.scrollTo(0, 0);
}

function updateBottomNav(screenName) {
  document.querySelectorAll(".bottom-nav__btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.nav === screenName);
  });
}

function initializePage(screenName) {
  const ctx = { data: appData, gsap, telegram, navigate };
  try {
    switch (screenName) {
      case "home":
        initHome(ctx);
        break;
      case "letters":
        initLetters(ctx);
        break;
      case "gallery":
        initGallery(ctx);
        break;
      case "why":
        initWhyYou(ctx);
        break;
      case "sad":
        initSad(ctx);
        break;
      case "music":
        initMusic(ctx);
        break;
      case "surprise":
        initSurprise(ctx);
        break;
    }
  } catch (err) {
    // A single screen's script failing must never block the screen itself
    // from becoming visible — the nav/back button always still work.
    console.error('[app] Failed to initialize screen "' + screenName + '":', err);
  }
}

// Sprinkle the tiny MLP nods across a couple of screens only — decoration,
// never the focus. Fluttershy + Rarity are placed as a pair, tucked in
// corners that stay clear of the topbar, so they read as a found-it easter
// egg rather than a UI element.
function decoratePage(screenName) {
  try {
    if (screenName === "home") {
      addMlpNod(document.getElementById("screen-home"), "top-left", "fluttershy");
      addMlpNod(document.getElementById("screen-home"), "top-right", "rarity");
    }
    if (screenName === "why") {
      addMlpNod(document.getElementById("screen-why"), "top-right");
    }
    if (screenName === "surprise") {
      addMlpNod(document.getElementById("screen-surprise"), "bottom-left", "fluttershy");
      addMlpNod(document.getElementById("screen-surprise"), "bottom-right", "rarity");
    }
  } catch (err) {
    console.error('[app] decoratePage failed for "' + screenName + '":', err);
  }
}

boot().catch(function (err) {
  console.error("[app] Fatal boot error:", err);
  showFatalError();
});
