/**
 * MedTranslate Offline-First Service Worker
 *
 * Caches:
 *  - App shell & hashed static bundles (network-first with offline cache fallback)
 *  - Core/full dictionary indexes & meta.json (stale-while-revalidate: instant offline load + background refresh on new deploys)
 *  - Detail shards & optional R2 pronunciation MP3s (cache-first on demand)
 */

const CACHE_NAME = 'medtranslate-v2';
const DATA_CACHE = 'medtranslate-data-v2';

const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './data/meta.json', './data/core-index.json'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k !== DATA_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Dictionary indexes & meta.json: stale-while-revalidate so deploys refresh cleanly without losing offline speed
  if (url.pathname.endsWith('/data/meta.json') || url.pathname.endsWith('-index.json')) {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        const networkPromise = fetch(req)
          .then((fresh) => {
            if (fresh.ok) cache.put(req, fresh.clone());
            return fresh;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
    return;
  }

  // Detail shards and optional audio files: cache-first for instant offline access
  if (url.pathname.includes('/data/shards/') || url.pathname.endsWith('.mp3')) {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        const fresh = await fetch(req);
        if (fresh.ok) cache.put(req, fresh.clone());
        return fresh;
      })
    );
    return;
  }

  // App shell & assets: network-first with fast cache fallback
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});
