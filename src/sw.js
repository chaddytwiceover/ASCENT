// Offline copy of one build. File names carry a hash, so Vary can be ignored.
// vite.config.ts fills in the version and file list.
const cacheName = "ascent-__VERSION__";
const files = [/* files */];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(files)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((n) => n.startsWith("ascent-") && n !== cacheName)
            .map((n) => caches.delete(n)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
async function page(request) {
  // Newest page when the network answers quickly, the saved one otherwise.
  try {
    return await fetch(request, { signal: AbortSignal.timeout(4000) });
  } catch (error) {
    const saved = await caches.match("/", { ignoreVary: true });
    if (saved) return saved;
    throw error;
  }
}
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    request.mode === "navigate"
      ? page(request)
      : caches
          .match(request, { ignoreVary: true })
          .then((saved) => saved ?? fetch(request)),
  );
});
