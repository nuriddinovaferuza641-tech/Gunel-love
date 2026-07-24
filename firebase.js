// =============================================================================
// firebase.js
// -----------------------------------------------------------------------------
// Single source of truth for talking to Firebase.
// Every other module reads content (letters, quotes, photos, reasons,
// support messages, music, settings) through the functions exported here.
// Nothing in this file ever invents or generates text — it only fetches
// what has been written manually by the gift-giver in Firestore.
//
// NOTE ON STORAGE: this project does NOT use Firebase Storage. Photos and
// music are bundled as local files inside /assets and deployed straight to
// GitHub Pages. Firestore is only used for the small pieces of hand-written
// text (captions, titles, letters, quotes, etc.) plus a "file name" pointer
// telling the app which local file each piece of text belongs to.
// =============================================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  query,
  orderBy,
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

// -----------------------------------------------------------------------------
// 1. CONFIGURATION
// -----------------------------------------------------------------------------
// Your project's config (Project settings → General → "Your apps").
// storageBucket is kept here only because the Firebase console includes it
// by default when you copy the config snippet — it is never used since this
// app doesn't call Firebase Storage.
// -----------------------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyD76PU-9Pq-4NXgBBMXQTOgahI_tmgbGG8",
  authDomain: "gunel-love.firebaseapp.com",
  projectId: "gunel-love",
  storageBucket: "gunel-love.firebasestorage.app",
  messagingSenderId: "975055401594",
  appId: "1:975055401594:web:851e4be5cfa438fed7c1c3",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// -----------------------------------------------------------------------------
// 2. LOCAL ASSET PATHS
// -----------------------------------------------------------------------------
// Photos and music live in the repo itself, next to index.html, so they ship
// with GitHub Pages automatically. Firestore documents reference them by
// file name only; these two constants build the actual relative path used
// as an <img src> / audio src.
// -----------------------------------------------------------------------------
const IMAGES_BASE = "assets/images";
const MUSIC_BASE = "assets/music";

function localImagePath(folder, fileName) {
  return `${IMAGES_BASE}/${folder}/${fileName}`;
}

function localMusicPath(fileName) {
  return `${MUSIC_BASE}/${fileName}`;
}

// -----------------------------------------------------------------------------
// 3. SMALL UTILITIES
// -----------------------------------------------------------------------------

/** Fisher–Yates shuffle — used any time the app must show content "in random order". */
function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Picks one random element from an array. Returns null for an empty array. */
function pickRandom(array) {
  if (!array || array.length === 0) return null;
  return array[Math.floor(Math.random() * array.length)];
}

/** Generic "fetch every document in a collection" helper with graceful fallback. */
export async function fetchCollection(name, { order = null } = {}) {
  try {
    const colRef = collection(db, name);
    const q = order ? query(colRef, orderBy(order)) : colRef;
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.error(`[firebase] Failed to load collection "${name}":`, err);
    return [];
  }
}

// -----------------------------------------------------------------------------
// 4. CONTENT READERS
// -----------------------------------------------------------------------------
// Firestore schema this app expects (all text fields are written by hand,
// never generated). Photo/music *files* live locally under /assets — these
// documents only carry the file name plus the hand-written caption/title.
//
//   letters            { title, body }
//   quotes             { text }
//   photos             { file, caption, category: "our" | "mine" }
//                        → resolves to assets/images/<category>/<file>
//   favoritePhotos     { file, caption }
//                        → resolves to assets/images/favorites/<file>
//   reasons            { text }
//   supportMessages    { text }
//   music              { file, title? }
//                        → resolves to assets/music/<file>
//   settings           { birthdayMessage, relationshipStartDate,
//                         heroPhotoFile, heroCaption, surpriseMusicFile }
// -----------------------------------------------------------------------------

export async function getLetters() {
  const letters = await fetchCollection("letters");
  return shuffle(letters);
}

export async function getRandomQuote() {
  const quotes = await fetchCollection("quotes");
  return pickRandom(quotes);
}

export async function getPhotosByCategory(category) {
  // category: "our" | "favorites" | "mine"
  // Each Firestore doc only stores a `file` name; the actual image sits in
  // /assets/images/<folder>/<file> in this repo.
  const folder = category === "favorites" ? "favorites" : category;
  const collectionName = category === "favorites" ? "favoritePhotos" : "photos";

  const docs = await fetchCollection(collectionName);
  const filtered = category === "favorites" ? docs : docs.filter((p) => p.category === category);

  const withUrls = filtered
    .filter((p) => !!p.file)
    .map((p) => ({ ...p, url: localImagePath(folder, p.file) }));

  return shuffle(withUrls);
}

export async function getReasons() {
  const reasons = await fetchCollection("reasons");
  return shuffle(reasons);
}

export async function getRandomSupportMessage() {
  const messages = await fetchCollection("supportMessages");
  return pickRandom(messages);
}

export async function getSettings() {
  try {
    const snap = await getDoc(doc(db, "settings", "main"));
    if (!snap.exists()) return {};
    const settings = snap.data();
    return {
      ...settings,
      // resolve the hero photo's local path from its file name, if provided
      heroPhotoUrl: settings.heroPhotoFile ? localImagePath("hero", settings.heroPhotoFile) : null,
      // resolve the Surprise screen's background music, if provided
      surpriseMusicUrl: settings.surpriseMusicFile ? localMusicPath(settings.surpriseMusicFile) : null,
    };
  } catch (err) {
    console.error("[firebase] Failed to load settings:", err);
    return {};
  }
}

/**
 * Reads track metadata (file name + optional title) from the "music"
 * collection and resolves each to its local file under /assets/music.
 */
export async function getMusicTracks() {
  const docs = await fetchCollection("music");
  return docs
    .filter((t) => !!t.file)
    .map((t) => ({
      name: t.title || t.file.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "),
      url: localMusicPath(t.file),
    }));
}

export { shuffle, pickRandom };
