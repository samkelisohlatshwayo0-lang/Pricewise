const CACHE = "pricewise-v3";
const FILES = ["/Pricewise/", "/Pricewise/index.html", "/Pricewise/manifest.json"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  e.waitUntil(clients.claim());
});
self.addEventListener('fetch', e => {
  // For Google Sheet - try live, if offline show saved app
  if (e.request.url.includes("docs.google.com")) {
    e.respondWith(fetch(e.request).catch(() => caches.match("/Pricewise/index.html")));
    return;
  }
  e.respondWith(
    fetch(e.request).then(res => {
      let copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("/Pricewise/index.html")))
  );
});
