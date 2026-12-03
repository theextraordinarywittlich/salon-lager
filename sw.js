// Salon-Manager – Service Worker: lädt immer frisch aus dem Netz, nur ohne Verbindung aus dem Zwischenspeicher
const C = 'salon-manager-v1';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const net = r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache' }) : fetch(r);
  e.respondWith(net.then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r.mode === 'navigate' ? './index.html' : r, cp)); } return res; })
    .catch(() => caches.match(r.mode === 'navigate' ? './index.html' : r, { ignoreSearch: true })));
});
