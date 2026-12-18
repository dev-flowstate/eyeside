// Eyeside service worker: lets the app open, and the live guide run, with no internet.
// Plain JS in /public, so Vite copies it as-is to /sw.js.
//
// - The page: network first (always the newest version), cached copy when offline.
// - Built files in /assets: cache first. Their names change with every build, so a cached copy is never stale.
// - The COCO-SSD model (about 5 MB, from Google's storage): cache first, so detection works offline
//   after the guide has been opened once with internet.
// - Everything else, including POST /api/describe, goes straight to the network.

const CACHE = 'eyeside-v1';
const MODEL_PREFIX = 'https://storage.googleapis.com/tfjs-models/';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(['/', '/manifest.webmanifest', '/icon.svg', '/icons/icon-192.png'])),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    // One page app: every address (including ?near=0.25 tuning links) is the same page.
    event.respondWith(networkFirst(request, '/'));
  } else if ((url.origin === self.location.origin && url.pathname.startsWith('/assets/')) || url.href.startsWith(MODEL_PREFIX)) {
    event.respondWith(cacheFirst(request));
  } else if (url.origin === self.location.origin && !url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request, request));
  }
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

async function networkFirst(request, cacheKey) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(cacheKey, response.clone());
    }
    return response;
  } catch {
    return (await caches.match(cacheKey)) ?? Response.error();
  }
}
