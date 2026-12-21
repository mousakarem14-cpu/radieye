// RadiEye service worker. Bump CACHE whenever index.html, vendor files or models change.
const CACHE = "radieye-v83";
const IMG_CACHE = "radieye-img-v1";   // pictures from Wikimedia Commons that the user has already opened
const IMG_MAX = 60;
const CORE = [
  "./",
  "./index.html",
  "./dicom-viewer.html",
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
  "./vendor/dicom/codec-loader.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== IMG_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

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

  const isNav = req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");
  if (isNav) {
    e.respondWith(fetch(req).then((res) => remember(req, res)).catch(() => caches.match(req)));
    return;
  }
  // Live feed JSON: network first so newly approved cases/lessons appear immediately.
  if (url.pathname.includes("/content/") || url.pathname.endsWith("/feed.json")) {
    e.respondWith(fetch(req, { cache: "no-store" }).then((res) => remember(req, res)).catch(() => caches.match(req)));
    return;
  }
  // Models and vendor files: cache first, fill the cache on the first visit.
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => remember(req, res))));
});
