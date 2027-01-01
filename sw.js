// 有網路時抓最新內容，沒網路時用上次存下的版本
const C = 'ai-agent-app', F = ['./', 'index.html', 'app.css', 'app.js', 'data.js', 'quiz.js', 'manifest.webmanifest', 'img/cover.jpg', 'img/island.jpg', 'img/icon-192.png',
  ...[1, 2, 3, 4].map(n => `img/table-${n}.png`), ...Array.from({ length: 16 }, (_, i) => `img/thumb-${i + 1}.jpg`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
