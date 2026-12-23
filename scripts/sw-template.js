/* Service worker for offline reading.
 * scripts/build-sw.mjs turns this template into dist/sw.js after every build, filling in
 * the list of files to save and a version that changes whenever any of those files change.
 * Edit this template, not dist/sw.js. */
const VERSION = '__VERSION__';
const PRECACHE = __PRECACHE__;
const CACHE = `ainet-${VERSION}`;
const FONTS = 'ainet-fonts';
const FONT_CSS =
  'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700;800&display=swap';
const SHELL = '/index.html';

// Install: download every page, chapter and asset in small concurrent batches so first-load bandwidth stays responsive.
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const BATCH_SIZE = 8;
      for (let i = 0; i < PRECACHE.length; i += BATCH_SIZE) {
        const chunk = PRECACHE.slice(i, i + BATCH_SIZE);
        await Promise.all(
          chunk.map(async (url) => {
            const res = await fetch(new Request(url, { cache: 'reload' }));
            if (!res.ok) throw new Error(`Precache failed for ${url}: ${res.status}`);
            await cache.put(url, res);
          }),
        );
      }
      try {
        await cacheFonts();
      } catch {
        // Fonts are optional: offline, the system font is used instead.
      }
      await self.skipWaiting();
    })(),
  );
});

async function cacheFonts() {
  const cache = await caches.open(FONTS);
  const css = await fetch(FONT_CSS, { mode: 'cors' });
  if (!css.ok) return;
  const text = await css.clone().text();
  await cache.put(FONT_CSS, css);
  const files = [...text.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map((m) => m[1]);
  await Promise.all(
    files.map(async (u) => {
      if (await cache.match(u)) return;
      const r = await fetch(u, { mode: 'cors' });
      if (r.ok) await cache.put(u, r);
    }),
  );
}

// Activate: remove older versions, take control of open pages and tell them the site is saved.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith('ainet-') && k !== CACHE && k !== FONTS).map((k) => caches.delete(k)));
      await self.clients.claim();
      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const c of clients) c.postMessage({ type: 'OFFLINE_READY', version: VERSION, files: PRECACHE.length });
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    if (url.pathname === '/sw.js' || url.pathname.startsWith('/.netlify/')) return;
    if (req.mode === 'navigate') {
      // Pages: always try the network first so the newest deploy is shown, else the saved app.
      event.respondWith(networkFirst(req, { fallback: SHELL, timeout: 3500, store: false }));
    } else if (url.pathname.startsWith('/data/')) {
      // Chapters, quiz, glossary and sources: fresh when online, saved copy when not.
      event.respondWith(networkFirst(req, { timeout: 4000, store: true }));
    } else {
      // Hashed scripts and styles never change, so the saved copy is always right.
      event.respondWith(cacheFirst(req));
    }
    return;
  }

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(fontCacheFirst(req));
  }
});

async function networkFirst(req, { fallback, timeout, store }) {
  const cache = await caches.open(CACHE);
  const key = fallback || req.url.split('?')[0];
  const network = fetch(req).then(async (res) => {
    if (store && res.ok) await cache.put(key, res.clone());
    return res;
  });
  network.catch(() => {}); // a failure is handled below; don't report it twice
  try {
    const res = await Promise.race([
      network,
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), timeout)),
    ]);
    if (res.ok || !fallback) return res;
  } catch {
    // Offline or slow: use the saved copy below.
  }
  const saved = await cache.match(key, { ignoreSearch: true, ignoreVary: true });
  if (saved) return saved;
  return network; // nothing saved: wait for the network after all
}

async function cacheFirst(req) {
  // ignoreVary: module scripts are requested with an Origin header that the saved copies lack
  const saved = await caches.match(req, { ignoreVary: true });
  if (saved) return saved;
  const res = await fetch(req);
  if (res.ok && new URL(req.url).pathname.startsWith('/assets/')) {
    const cache = await caches.open(CACHE);
    await cache.put(req, res.clone());
  }
  return res;
}

async function fontCacheFirst(req) {
  const cache = await caches.open(FONTS);
  const saved = await cache.match(req, { ignoreVary: true });
  if (saved) return saved;
  const res = await fetch(req);
  if (res.ok) await cache.put(req, res.clone());
  return res;
}
