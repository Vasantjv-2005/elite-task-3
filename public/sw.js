/* NovaShop Service Worker */
const VERSION = "v1.0.1";
const APP_CACHE = `novashop-app-${VERSION}`;
const RUNTIME_CACHE = `novashop-runtime-${VERSION}`;
const IMAGE_CACHE = `novashop-images-${VERSION}`;
const OFFLINE_URL = "/offline.html";

const PRECACHE_URLS = [
  "/",
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/placeholder.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(APP_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => {
          if (!key.includes(VERSION)) return caches.delete(key);
        }),
      );
      await self.clients.claim();
    })(),
  );
});

function isNavigation(request) {
  return (
    request.mode === "navigate" ||
    (request.method === "GET" &&
      request.headers.get("accept")?.includes("text/html"))
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only handle same-origin for most strategies
  const isSameOrigin = url.origin === self.location.origin;

  // App Shell / navigation requests: network-first with offline fallback
  if (isNavigation(request)) {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          const cache = await caches.open(RUNTIME_CACHE);
          cache.put(request, response.clone());
          return response;
        } catch (err) {
          const cached = await caches.match(request);
          return cached || caches.match(OFFLINE_URL);
        }
      })(),
    );
    return;
  }

  // Images: stale-while-revalidate
  if (request.destination === "image") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(IMAGE_CACHE);
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((res) => {
            cache.put(request, res.clone());
            return res;
          })
          .catch(() => undefined);
        return cached || network || fetch(request);
      })(),
    );
    return;
  }

  // Static assets: cache-first
  if (isSameOrigin && /\.(?:js|css|woff2?)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            const copy = res.clone();
            caches.open(RUNTIME_CACHE).then((c) => c.put(request, copy));
            return res;
          }),
      ),
    );
    return;
  }

  // API: network-first for products (fresh list), fallback to cache/offline
  if (isSameOrigin && url.pathname.startsWith("/api/products")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(RUNTIME_CACHE);
        try {
          const res = await fetch(request, { cache: "no-store" });
          cache.put(request, res.clone());
          return res;
        } catch {
          const cached = await cache.match(request);
          return (
            cached ||
            new Response(JSON.stringify({ products: [] }), {
              headers: { "Content-Type": "application/json" },
            })
          );
        }
      })(),
    );
    return;
  }
});

// Push notifications
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "NovaShop", body: "You have a new message." };
  }
  const title = data.title || "NovaShop";
  const body = data.body || "New notification";
  const options = {
    body,
    icon: "/placeholder.svg",
    badge: "/placeholder.svg",
    data: data.url ? { url: data.url } : undefined,
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "/";
  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          const c = client;
          if ("focus" in c) {
            if (
              new URL(c.url).pathname ===
              new URL(targetUrl, location.origin).pathname
            )
              return c.focus();
          }
        }
        if (clients.openWindow) return clients.openWindow(targetUrl);
      }),
  );
});

// Allow app to trigger local notifications via postMessage as a graceful fallback
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "LOCAL_NOTIFY") {
    const { title, body, url } = event.data.payload || {};
    self.registration.showNotification(title || "NovaShop", {
      body: body || "Update available",
      icon: "/placeholder.svg",
      data: url ? { url } : undefined,
    });
  }
});
