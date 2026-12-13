// Tech Fitness offline support. Upload this file next to index.html.
const V = 'techfit-v2';
const NET = /zxing|supabase|openfoodfacts|emailjs|nominatim|tile\.|tiles\.|anthropic|\/rest\/|\/auth\//i;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(['./', './index.html']).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || NET.test(r.url)) return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    // Your own files: newest copy when online, saved copy when offline.
    const key = new Request(u.origin + u.pathname);
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(key, c)); }
      return res;
    }).catch(() => caches.match(key).then(m => m || caches.match('./index.html'))));
    return;
  }
  // Libraries and fonts: saved after the first online visit.
  e.respondWith(caches.match(r).then(m => {
    const n = fetch(r).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); }
      return res;
    }).catch(() => m);
    return m || n;
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./')));
});
