const cacheName = "posna-trpeza-v1";
const shell = ["/", "/trpeza.webp", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"];
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(shell);
    const page = await cache.match("/");
    const html = await page.text();
    const assets = [...new Set(html.match(/\/_next\/static\/[^"'\\\s<>]+\.(?:js|css)/g) ?? [])];
    await cache.addAll(assets);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith("posna-trpeza-") && key !== cacheName) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () => (await caches.match("/")) ?? Response.error()));
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && new URL(request.url).pathname.startsWith("/_next/static/")) {
      const cache = await caches.open(cacheName);
      await cache.put(request,response.clone());
    }
    return response;
  })());
});
