// BASTION-KERN service worker — app-shell + tile cache
const SHELL_CACHE = "bk-shell-v1";
const TILE_CACHE = "bk-tiles-v1";
const RUNTIME_CACHE = "bk-runtime-v1";

const CORE = ["/"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((c) => c.addAll(CORE)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => ![SHELL_CACHE, TILE_CACHE, RUNTIME_CACHE].includes(k))
          .map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Tile cache-first
  if (url.hostname.endsWith("basemaps.cartocdn.com")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(TILE_CACHE);
        const hit = await cache.match(req);
        if (hit) return hit;
        try {
          const resp = await fetch(req);
          if (resp.ok) cache.put(req, resp.clone());
          return resp;
        } catch {
          return new Response("", { status: 504 });
        }
      })()
    );
    return;
  }

  // Live feed stale-while-revalidate
  if (url.pathname.startsWith("/api/live/")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(RUNTIME_CACHE);
        const hit = await cache.match(req);
        const network = fetch(req)
          .then((r) => {
            if (r.ok) cache.put(req, r.clone());
            return r;
          })
          .catch(() => hit ?? new Response(JSON.stringify([]), { status: 200, headers: { "content-type": "application/json" } }));
        return hit ? Promise.resolve(hit) : network;
      })()
    );
    return;
  }
});
