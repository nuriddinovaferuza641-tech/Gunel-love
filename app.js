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
const initializedScreens = new Set();
let appData = null;
let currentScreen = null;

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
async function boot() {
  telegram.init();

  const canvas = document.getElementById("starfield-canvas");
  initStarfield(canvas);
  initPetals(document.getElementById("petal-field"), { count: 12 });

  document.getElementById("bg-flower-peony").innerHTML = peonyBloomSVG();
  document.getElementById("bg-flower-lily").innerHTML = lilyBloomSVG();

  document.getElementById("loader-seal").innerHTML = constellationSealSVG({ id: "loader-seal-svg" });

  appData = await loadAllContent();

  const loader = document.getElementById("loader");
  gsap.to(loader, {
    opacity: 0,
    duration: 0.6,
    onComplete: () => loader.classList.add("is-hidden"),
  });

  initIntro({
    gsap,
    telegram,
    onOpenGift: () => enterHome(),
  });

  setupRouter();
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

  if (!isEntry) {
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
}

// Sprinkle the tiny MLP nods across a couple of screens only — decoration,
// never the focus. Fluttershy + Rarity are placed as a pair, tucked in
// corners that stay clear of the topbar, so they read as a found-it easter
// egg rather than a UI element.
function decoratePage(screenName) {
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
}

boot();
