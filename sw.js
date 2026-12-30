/* Offline shell and image cache for the Live Board GitHub Pages site. */
const SHELL_CACHE = 'live-board-shell-v5-admins-supabase-items-new-member-guide';
const IMAGE_CACHE = 'live-board-images-v1';
const APP_URL = self.registration.scope;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    const response = await fetch(APP_URL, { cache: 'reload' });
    if (response.ok) await cache.put(APP_URL, response.clone());
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('live-board-shell-') && key !== SHELL_CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function cacheCloudinaryImage(url) {
  if (typeof url !== 'string' || !/^https:\/\/res\.cloudinary\.com\//i.test(url)) return;
  try {
    const cache = await caches.open(IMAGE_CACHE);
    const request = new Request(url, { mode: 'no-cors', credentials: 'omit' });
    if (await cache.match(request)) return;
    const response = await fetch(request);
    if (response.ok || response.type === 'opaque') await cache.put(request, response.clone());
  } catch (error) {
    // Keep offline caching best-effort; the live board still works online.
  }
}

self.addEventListener('message', event => {
  const data = event.data;
  if (!data || data.type !== 'CACHE_BOARD_IMAGES' || !Array.isArray(data.urls)) return;
  const urls = [...new Set(data.urls)].slice(-80);
  event.waitUntil((async () => {
    const keep = new Set(urls);
    const cache = await caches.open(IMAGE_CACHE);
    const keys = await cache.keys();
    await Promise.all(keys.filter(request => !keep.has(request.url)).map(request => cache.delete(request)));
    await Promise.all(urls.map(cacheCloudinaryImage));
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Keep previously viewed board screenshots available without a connection.
  if (request.destination === 'image' && url.hostname === 'res.cloudinary.com') {
    event.respondWith((async () => {
      const cache = await caches.open(IMAGE_CACHE);
      const cached = await cache.match(request, { ignoreVary: true });
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok || response.type === 'opaque') await cache.put(request, response.clone());
        return response;
      } catch (error) {
        return cached || Response.error();
      }
    })());
    return;
  }

  // Network-first navigation keeps the GitHub Pages copy fresh, then falls back to cache.
  const scopeURL = new URL(self.registration.scope);
  if (request.mode === 'navigate' && url.origin === scopeURL.origin && url.pathname.startsWith(scopeURL.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(APP_URL, response.clone());
        return response;
      } catch (error) {
        return await cache.match(APP_URL) || new Response(
          '<!doctype html><meta charset="utf-8"><title>Live Board</title><p>This board has not been cached on this device yet. Open it once while online, then try again offline.</p>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 503 }
        );
      }
    })());
  }
});
