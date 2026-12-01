// ファイルを変えたら VERSION を上げる
const VERSION = 'zutsu-v11';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'https://unpkg.com/lucide@0.468.0/dist/umd/lucide.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('zutsu-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// 気圧の予報はいつも新しく取る。アプリのファイルはネットが無いとき手元の写しを使う
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || ['api.open-meteo.com', 'archive-api.open-meteo.com', 'api.github.com'].includes(new URL(e.request.url).hostname)) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
