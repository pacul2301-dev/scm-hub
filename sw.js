/* sw.js — Service worker: cache aset statis (stale-while-revalidate). TIDAK PERNAH meng-cache panggilan API (GAS/Google) atau data. */
const VERSI = 'scmhub-v1.0.0', ASET = ['./', 'index.html', 'css/style.css', 'js/config.js', 'js/ikon.js', 'js/qr.js', 'js/api.js', 'js/ui.js', 'js/app.js', 'js/hal-dash.js', 'js/hal-plan.js', 'js/hal-ops.js', 'js/hal-gudang.js', 'js/hal-log.js', 'js/hal-lap.js', 'js/boot.js', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(ASET)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;          // semua lintas-origin (GAS, Google, fonts) langsung ke jaringan
  e.respondWith(caches.match(e.request).then(hit => {
    const jaringan = fetch(e.request).then(r => { if (r && r.ok) { const c = r.clone(); caches.open(VERSI).then(ch => ch.put(e.request, c)); } return r; }).catch(() => hit || (e.request.mode === 'navigate' ? caches.match('index.html') : undefined));
    return hit || jaringan;
  }));
});
