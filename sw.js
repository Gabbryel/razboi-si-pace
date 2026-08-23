const C = 'rp-dict-v4';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', './index.html'])));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const isNav = e.request.mode === 'navigate' || e.request.destination === 'document';
  if (isNav) {
    // network-first: online iei mereu varianta nouă; offline, cache-ul
    e.respondWith(
      fetch(e.request).then(res => {
        const cl = res.clone();
        caches.open(C).then(c => { c.put(e.request, cl); c.put('./index.html', res.clone()); });
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
  } else {
    // cache-first pentru fonturi/iconițe
    e.respondWith(
      caches.match(e.request).then(r => r || fetch(e.request).then(res => {
        const cl = res.clone();
        caches.open(C).then(c => c.put(e.request, cl));
        return res;
      }))
    );
  }
});
