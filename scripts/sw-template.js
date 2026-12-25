// Service worker. scripts/build-offline.mjs fills in the two lists after each
// build and writes the result to out/sw.js. Each entry is [path, content hash],
// so an update downloads only the files that changed.
const CORE = /* CORE */ [];
const REST = /* REST */ [];

const CACHE = "chesh";
const BASE = self.location.pathname.replace(/sw\.js$/, "");
const REVISION = new Map([...CORE, ...REST]);
const keyFor = (path) => `${BASE}${path}?rev=${REVISION.get(path)}`;

async function save(cache, path) {
  if (await cache.match(keyFor(path))) return;
  const response = await fetch(BASE + path, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  await cache.put(keyFor(path), response);
}

async function saveAll(list, atOnce) {
  const cache = await caches.open(CACHE);
  const queue = list.map(([path]) => path);
  const worker = async () => {
    while (queue.length) await save(cache, queue.shift());
  };
  await Promise.all(Array.from({ length: atOnce }, worker));
}

self.addEventListener("install", (event) => event.waitUntil(saveAll(CORE, 6)));

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
    const cache = await caches.open(CACHE);
    const wanted = new Set([...REVISION.keys()].map((path) => new URL(keyFor(path), self.location).href));
    for (const request of await cache.keys()) if (!wanted.has(request.url)) await cache.delete(request);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  const path = decodeURIComponent(url.pathname.slice(BASE.length));
  if (!REVISION.has(path)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(keyFor(path));
    if (saved) return saved;
    const response = await fetch(event.request);
    if (response.ok && response.status === 200) event.waitUntil(cache.put(keyFor(path), response.clone()));
    return response;
  })());
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
  if (event.data?.type === "SAVE_REST") event.waitUntil(saveAll(REST, 2).catch(() => {})); // two at a time, so the open book loads first; resumes on the next visit
});
