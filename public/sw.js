/* Only the offline notice is cached. Never cache or intercept application data,
   personal information, availability, API, analytics or other POST requests. */
const OFFLINE_CACHE = "bailamos-pwa-offline-v1";
const OFFLINE_PATH = "/pwa/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(OFFLINE_CACHE).then((cache) => cache.add(OFFLINE_PATH)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("bailamos-pwa-offline-") && key !== OFFLINE_CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || request.mode !== "navigate" || url.origin !== self.location.origin) return;
  // Application and administration screens always behave like the original website.
  if (/^\/(api|admin|apply)(\/|$)/.test(url.pathname) || /^\/classes\/private(\/|$)/.test(url.pathname)) return;
  event.respondWith(fetch(request).catch(async () => {
    return (await caches.match(OFFLINE_PATH, { cacheName: OFFLINE_CACHE })) || Response.error();
  }));
});
