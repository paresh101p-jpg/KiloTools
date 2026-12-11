/*
 * Tools Maya Service Worker — offline-first PWA shell.
 *
 * Precaches the app shell (index.html, CSS, JS, manifest, icons) so the app
 * installs and loads without a network. Tool modules and the catalog are
 * cached at runtime (cache-first) so each opened tool works offline too.
 * Unknown navigation requests fall back to index.html so ?tool=<slug> deep
 * links keep working when offline.
 */

const CACHE_NAME = 'toolsmaya-v33';
const TOOLS_CACHE = 'toolsmaya-tools-v33';

// App shell: everything needed to show the directory + install prompt.
const SHELL_URLS = [
  './',
  './index.html',
  './styles.css?v=20261208k',
  './app.js?v=20261208k',
  './grammar-assistant.js?v=20261204g',
  './manifest.webmanifest',
  './favicon.svg',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  '/assets/analytics.js',
  '/assets/og/logo.png'
];

// Strip query strings / origin for cache-key matching.
function normalize(url) {
  try {
    const u = new URL(url, location.origin);
    return u.pathname;
  } catch {
    return url;
  }
}

async function precacheShell() {
  const cache = await caches.open(CACHE_NAME);
  return cache.addAll(SHELL_URLS);
}

async function cacheFirst(request, cacheName = CACHE_NAME) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const fresh = await fetch(request);
    if (fresh.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, fresh.clone());
    }
    return fresh;
  } catch {
    return cached || new Response('Offline', { status: 503, statusText: 'Offline' });
  }
}

async function networkFirst(request, cacheName = TOOLS_CACHE) {
  try {
    const fresh = await fetch(request);
    if (fresh.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, fresh.clone());
    }
    return fresh;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    throw new Error('offline');
  }
}

self.addEventListener('install', (e) => {
  e.waitUntil(precacheShell().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== CACHE_NAME && k !== TOOLS_CACHE).map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (e) => {
  const url = normalize(e.request.url);

  // App shell: cache-first.
  if (SHELL_URLS.some((s) => normalize(new URL(s, location.origin).href) === url)) {
    e.respondWith(cacheFirst(e.request, CACHE_NAME));
    return;
  }

  // Static assets under /assets/ and /tools/<slug>.js: cache-first.
  if (url.startsWith('/assets/') || /^\/tools\/.+\.js$/.test(url)) {
    e.respondWith(cacheFirst(e.request, TOOLS_CACHE));
    return;
  }

  // Catalog JSON: always fetch fresh from network (never serve stale cache).
  if (url === '/tools_catalog.json') {
    e.respondWith(
      (async () => {
        try {
          const fresh = await fetch(e.request, { cache: 'no-store' });
          if (fresh.ok) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(e.request, fresh.clone());
          }
          return fresh;
        } catch {
          const cached = await caches.match(e.request);
          if (cached) return cached;
          throw new Error('offline');
        }
      })()
    );
    return;
  }

  // HTML navigations: try network, then cache, then shell fallback (SPA).
  if (e.request.mode === 'navigate' || url.endsWith('.html')) {
    e.respondWith(
      (async () => {
        try {
          return await networkFirst(e.request, CACHE_NAME);
        } catch {
          const shell = await caches.match('./index.html');
          if (shell) return shell;
          throw new Error('offline');
        }
      })()
    );
    return;
  }

  // Everything else: cache-first.
  e.respondWith(cacheFirst(e.request, TOOLS_CACHE));
});
