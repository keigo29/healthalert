// ファイルを変えたら VERSION を上げる
const VERSION = 'zutsu-v21';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'icons/bar-chart.png', 'icons/bell.png', 'icons/brain.png', 'icons/calendar.png', 'icons/cloud.png', 'icons/dashboard.png', 'icons/down.png', 'icons/error.png', 'icons/frowning-face.png', 'icons/help.png', 'icons/high-priority.png', 'icons/journal.png', 'icons/keep-dry.png', 'icons/link.png', 'icons/ok.png', 'icons/paint-palette.png', 'icons/partly-cloudy-day.png', 'icons/pill.png', 'icons/save.png', 'icons/search.png', 'icons/slightly-smiling-face.png', 'icons/snow.png', 'icons/stethoscope.png', 'icons/storm.png', 'icons/sun.png', 'icons/umbrella.png', 'icons/windy-weather.png',
  'https://unpkg.com/lucide@0.468.0/dist/umd/lucide.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('zutsu-') && k !== VERSION && k !== 'zutsu-config').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// 気圧の予報はいつも新しく取る。アプリのファイルはネットが無いとき手元の写しを使う
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || ['api.open-meteo.com', 'archive-api.open-meteo.com', 'api.github.com'].includes(new URL(e.request.url).hostname)) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

// ===== 通知（アプリを閉じていても。定期的な裏の更新ができる端末だけ） =====
// 設定は zutsu-config のキャッシュにある（アプリが書く）。決めた時刻をすぎたら1日1回、明日のリスクを見て知らせる
const LV = { low: ['低め', 'おだやかな一日になりそう'], mid: ['やや高め', 'こまめに休んでね'], high: ['高め', 'むりしないで、ゆっくりね'] };
const ymd = n => [n.getFullYear(), n.getMonth() + 1, n.getDate()].map(v => String(v).padStart(2, '0')).join('-');
async function checkTomorrow() {
  const cache = await caches.open('zutsu-config');
  const c = await (await cache.match('config'))?.json().catch(() => null);
  if (!c || !c.on) return;
  const now = new Date(), today = ymd(now), hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  if (hm < c.time || c.lastSent === today) return;
  const t = new Date(now); t.setDate(t.getDate() + 1); const tomorrow = ymd(t);
  const d = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.place.lat}&longitude=${c.place.lon}&hourly=pressure_msl&timezone=auto&forecast_days=3`)).json();
  const p = d.hourly.pressure_msl;
  let drop = 0;
  d.hourly.time.forEach((tm, i) => { if (tm.startsWith(tomorrow) && p[i] != null && p[i + 3] != null) drop = Math.max(drop, p[i] - p[i + 3]); });
  const score = Math.min(100, Math.round(c.personal ? drop * 30 / c.personal.t : drop * 20));
  const level = score >= 60 ? 'high' : score >= 30 ? 'mid' : 'low';
  await cache.put('config', new Response(JSON.stringify({ ...c, lastSent: today })));
  if (c.min === 'high' ? level !== 'high' : level === 'low') return;
  await self.registration.showNotification(`明日の頭痛リスクは ${LV[level][0]}（${score}点）`,
    { body: `3時間で ${drop.toFixed(1)}hPa 下がる予報です。${LV[level][1]}`, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'zutsu-tomorrow' });
}
self.addEventListener('periodicsync', e => { if (e.tag === 'zutsu-forecast') e.waitUntil(checkTomorrow().catch(() => {})); });
// 通知を押したらアプリを開く
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(ws => ws.length ? ws[0].focus() : self.clients.openWindow('./')));
});
