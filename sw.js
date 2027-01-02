// RadiEye service worker. Bump CACHE whenever index.html, vendor files or models change.
const CACHE = "radieye-home-0f21b46f3a";
/* v172: the models get their own cache. A model file only changes when its name changes, so a version bump
   has no reason to throw 22 MB of GLBs away: CACHE is cleared on activate, MODEL_CACHE is not. The precache
   list below is unchanged - it is split at install time, not rewritten. */
const MODEL_CACHE = "radieye-models-v2";
const IMG_CACHE = "radieye-img-v1";   // pictures from Wikimedia Commons that the user has already opened
const IMG_MAX = 60;
const CORE = [
  "./",
  "./index.html",
  "./app.html",
  "./js/tables.js",
  "./js/tool-config.js", "./js/modules/imaging-3d.js", "./js/modules/anatomy-layers-dissection.js", "./js/modules/learning-quiz.js", "./js/modules/spotter.js", "./js/modules/review-scheduler.js", "./js/modules/topics-articles.js", "./js/modules/modality-ladders.js", "./js/modules/imaging-lab.js", "./js/tools.js", "./js/misses.js", "./js/sheet-toggle.js", "./js/dicom.js", "./js/shared-state.js",
  "./data.public.json",
  "./joint-limits.json",
  "./js/dissect.js",
  "./css/app.css", "./perf.js",
  "./js/bar.js",
  "./js/card.js",
  "./js/backend-config.js",
  "./js/backend.js",
  "./js/find.js",
  "./js/store.js",
  "./js/modes.js",
  "./js/joints.js",
  "./js/panel.js",
  "./dicom-viewer.html",
  "./pro-lab.html",
  "./content-hub.html",
  "./content/physics-bank.json",
  "./content/cases-expansion.json",
  "./content/artifacts-bank.json",
  "./js/share-state.js",
  "./js/dicom-sync.js",
  "./articles.js",
  "./content/feed.json",
  "./content/ladders.json",
  "./content/radiation.json",
  "./content/radiology-specialties.json",
  "./content/glossary-ar.json",
  "./icons/logo-dark.webp","./icons/logo-light.webp",
  "./welcome-390.webp","./welcome-1280.webp","./welcome-390-light.webp","./welcome-1280-light.webp",
  "./welcome-390.jpg","./welcome-1280.jpg","./welcome-390-light.jpg","./welcome-1280-light.jpg",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/logo-mark-dark.png",
  "./icons/logo-mark-light.png",
  "./icons/logo-full-dark.png", "./icons/logo-full-light.png", "./css/identity.css", "./css/identity-screens.css", "./css/tracks.css", "./css/model-first.css", "./js/tracks.js", "./screenshots/body-still.png",
  "./css/d3.css",
  "./js/ar-dicts.js",
  "./js/feedback.js",
  "./css/feedback.css",
  "./icons/radieye-logo.jpg",
  "./rights.html",
  "./assets/home-body.jpg",
  "./assets/home-body-keyed.webp",
  "./assets/home-body-3q.webp",
  "./icons/ic-articles.svg",
  "./icons/ic-bone.svg",
  "./icons/ic-cases.svg",
  "./icons/ic-condition.svg",
  "./icons/ic-dicom.svg",
  "./icons/ic-imaging.svg",
  "./icons/ic-lab.svg",
  "./icons/ic-ladders.svg",
  "./icons/ic-layers.svg",
  "./icons/ic-move.svg",
  "./icons/ic-physiology.svg",
  "./icons/ic-poses.svg",
  "./icons/ic-positioning.svg",
  "./icons/ic-progress.svg",
  "./icons/ic-review.svg",
  "./icons/ic-search.svg",
  "./icons/ic-spotter.svg",
  "./icons/ic-topics.svg",
  "./fonts/ibm-plex-sans-arabic-400-arabic.woff2",
  "./fonts/ibm-plex-sans-arabic-400-latin.woff2",
  "./fonts/ibm-plex-sans-arabic-500-arabic.woff2",
  "./fonts/ibm-plex-sans-arabic-500-latin.woff2",
  "./fonts/ibm-plex-sans-arabic-600-arabic.woff2",
  "./fonts/ibm-plex-sans-arabic-600-latin.woff2",
  "./fonts/ibm-plex-sans-arabic-700-arabic.woff2",
  "./fonts/ibm-plex-sans-arabic-700-latin.woff2",
  "./fonts/inter-var-latin.woff2",
  "./fonts/jetbrains-mono-latin.woff2",
  "./vendor/three/three.module.js",
  "./vendor/three/addons/controls/OrbitControls.js",
  "./vendor/three/addons/loaders/GLTFLoader.js",
  "./vendor/three/addons/utils/BufferGeometryUtils.js",
  "./vendor/three/addons/libs/meshopt_decoder.module.js",
  "./vendor/dicom/codec-loader.js",
  "./css/studio-theme.css",
  "./js/home-link.js",
  "./js/ladders.js",
  // and either plain skin (no decoder needed) if the compressed layers cannot be read.
  "./models/v86/female-skin.glb",
  "./models/v86/male-skin-plain.glb",
  "./models/v86/female-skin-plain.glb",
  "./models/v86/weights-v172-male.json.gz",
  "./models/v86/weights-v172-female.json.gz",
  "./content-hub.html",
  "./pro-lab.html",
  "./rights.html",
  "./css/00-tokens.css",
  "./js/find.js",
  "./js/card.js",
  "./js/bar.js",
  "./js/dissect.js",
  "./js/ladders.js",
  "./js/pose-panel.js",
  "./js/rig.js",
  "./js/share-state.js",
  "./js/mobile-tools.js",
  "./js/modules/anatomy-layers-dissection.js",
  "./js/modules/imaging-3d.js",
  "./js/modules/imaging-lab.js",
  "./js/modules/learning-quiz.js",
  "./js/modules/modality-ladders.js",
  "./js/modules/review-scheduler.js",
  "./js/modules/spotter.js",
  "./js/modules/topics-articles.js",
];

const MODELS = CORE.filter((u) => u.indexOf("./models/") === 0);
const SHELL = CORE.filter((u) => u.indexOf("./models/") !== 0);

let _installOk = false;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(SHELL.map((u) => c.add(u))))
      .then(() => caches.open(MODEL_CACHE))
      .then((c) => Promise.allSettled(MODELS.map((u) => c.add(u))))
      .then(() => { if (_installOk) return self.skipWaiting(); })
  );
});

self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.keys())
      .then((entries) => {
        if (entries.length < Math.max(1, SHELL.length - 5)) return; // keep the old cache if precaching did not finish
        return caches.keys()
          .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== IMG_CACHE && k !== MODEL_CACHE).map((k) => caches.delete(k))))
          .then(() => self.clients.claim());
      })
  );
});

// Files that change with every release. Everything else this app ships (models, vendor
// libraries, icons) is versionless, so it stays cache first.
const APP_FILES = ["", "index.html", "app.html", "dicom-viewer.html", "articles.js", "perf.js", "js/modes.js", "js/joints.js", "js/panel.js", "content/feed.json", "data.json", "joint-limits.json", "manifest.webmanifest", "sw.js",
  /* these change with every release too: serving them cache-first against a fresh shell is
     exactly how a page ends up half old and half new, which reads to a visitor as broken */
  "js/tool-config.js", "js/tools.js", "js/misses.js", "js/sheet-toggle.js", "js/shared-state.js", "js/tables.js", "js/tracks.js", "js/dicom.js", "js/ar-dicts.js", "css/identity.css", "css/app.css", "css/d3.css", "css/model-first.css", "css/tracks.css",
  "welcome-390.webp", "welcome-1280.webp", "welcome-390-light.webp", "welcome-1280-light.webp",
  "welcome-390.jpg", "welcome-1280.jpg", "welcome-390-light.jpg", "welcome-1280-light.jpg",
  "icons/logo-dark.webp", "icons/logo-light.webp"];

function appPath(url) {
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin) return null;
  if (url.pathname.indexOf(scope.pathname) === 0) return url.pathname.slice(scope.pathname.length);
  return url.pathname.replace(/^\//, "");
}

function isAppFile(url) {
  const rel = appPath(url);
  return rel !== null && APP_FILES.indexOf(rel) !== -1;
}

// Network first, cache second, and a cached index.html as the last resort for a
// navigation so an offline reload still opens the app shell.
function networkFirst(req) {
  return fetch(req, { cache: "no-store" })
    .then((res) => remember(req, res))
    .catch(() => caches.match(req).then((hit) => {
      if (hit) return hit;
      if (req.mode === "navigate") return caches.match("./index.html").then((shell) => shell || Response.error());
      return Response.error();
    }));
}

function remember(req, res) {
  if (res && res.ok) {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(req, copy));
  }
  return res;
}

async function cachedImage(req) {
  const cache = await caches.open(IMG_CACHE);
  const hit = await cache.match(req.url);
  if (hit) return hit;
  try {
    let res;
    try { res = await fetch(new Request(req.url, { mode: "cors", credentials: "omit" })); } catch (_) { res = await fetch(req); }
    if (res && (res.ok || res.type === "opaque")) {
      cache.put(req.url, res.clone());
      const keys = await cache.keys();
      if (keys.length > IMG_MAX) await Promise.all(keys.slice(0, keys.length - IMG_MAX).map((k) => cache.delete(k)));
    }
    return res;
  } catch (err) {
    return Response.error();
  }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    // Firebase and fonts always go to the network. Only picture requests to Wikimedia are kept, so images seen once still open offline.
    if (req.destination === "image" && /(^|\.)wikimedia\.org$/.test(url.hostname)) e.respondWith(cachedImage(req));
    return;
  }

  // The app's own files (its HTML, its scripts, its JSON) are network first, with the
  // cache as the offline fallback. A returning visitor therefore gets the build that is
  // deployed right now on the first load, instead of the one the previous service worker
  // cached, and still gets a working page when there is no network.
  const isNav = req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");
  if (isNav || isAppFile(url)) {
    e.respondWith(networkFirst(req));
    return;
  }
  // cache and survives a version bump. Cache first, filled on first use and at install for the three the
  // first visit needs.
  const rel = appPath(url);
  if (rel !== null && rel.indexOf("models/") === 0) {
    e.respondWith(caches.open(MODEL_CACHE).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.ok) c.put(req, res.clone());
      return res;
    }))));
    return;
  }

  // Models and vendor files: cache first, fill the cache on the first visit.
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => remember(req, res))));
});

self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});
