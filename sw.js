// RadiEye service worker. Bump CACHE whenever index.html, vendor files or models change.
const CACHE = "radieye-v221";
/* v172: the models get their own cache. A model file only changes when its name changes, so a version bump
   has no reason to throw 22 MB of GLBs away: CACHE is cleared on activate, MODEL_CACHE is not. The precache
   list below is unchanged - it is split at install time, not rewritten. */
const MODEL_CACHE = "radieye-models-v1";
const IMG_CACHE = "radieye-img-v1";   // pictures from Wikimedia Commons that the user has already opened
const IMG_MAX = 60;
const CORE = [
  "./v175-ladders.js",
  "./css/17-workspace-v208.css",
  "./css/14-design-v205.css",
  "./css/15-workspace-v206.css",
  "./css/16-workspace-v207.css",
  "./css/18-mobile-v209.css",
  "./js/v209-mobile-tools.js",
  "./css/19-editorial-v214.css",
  "./css/20-workspace-v215.css",
  "./",
  "./index.html",
  "./js/v217-dissect.js",
  "./css/21-dissect-v217.css",
  "./css/22-v221.css",
  "./perf.js",
  "./css/00-tokens.css",
  "./css/01-base.css",
  "./css/02-theme.css",
  "./css/03-fx.css",
  "./css/04-v76.css",
  "./css/12-v191.css",
  "./js/v192-bar.js",
  "./js/v194-card.js",
  "./js/v195-card.js",
  "./css/05-v80.css",
  "./css/06-v147.css",
  "./css/07-v155.css",
  "./css/08-v156.css",
  "./css/09-late.css", "./css/11-control-panel.css",
  "./css/13-find.css",
  "./js/v202-find.js",
  "./js/ar-dicts.js",
  "./js/tables.js",
  "./js/store.js",
  "./v107-modes.js",
  "./v108-joints.js",
  "./v169-panel.js",
  "./dicom-viewer.html",
  "./rights.html",
  "./articles.js",
  "./content/feed.json",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./vendor/three/three.module.js",
  "./vendor/three/addons/controls/OrbitControls.js",
  "./vendor/three/addons/loaders/GLTFLoader.js",
  "./vendor/three/addons/utils/BufferGeometryUtils.js",
  "./vendor/three/addons/libs/meshopt_decoder.module.js",
  "./vendor/dicom/codec-loader.js",
  // v87: a profile that has only ever opened the male body still gets the female skin offline,
  // and either plain skin (no decoder needed) if the compressed layers cannot be read.
  "./models/v86/female-skin.glb",
  "./models/v86/male-skin-plain.glb",
  "./models/v86/female-skin-plain.glb"
];

const MODELS = CORE.filter((u) => u.indexOf("./models/") === 0);
const SHELL = CORE.filter((u) => u.indexOf("./models/") !== 0);

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL))
      .then(() => caches.open(MODEL_CACHE))
      .then((c) => c.addAll(MODELS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== IMG_CACHE && k !== MODEL_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Files that change with every release. Everything else this app ships (models, vendor
// libraries, icons) is versionless, so it stays cache first.
const APP_FILES = ["", "index.html", "dicom-viewer.html", "articles.js", "perf.js", "v107-modes.js", "v108-joints.js", "v169-panel.js", "content/feed.json", "manifest.webmanifest", "sw.js"];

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
  // v172: a model file is keyed by its name, which changes when the file changes, so it lives in its own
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

// v136: the in-app update bar asks the waiting worker to take over, then reloads.
self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});
