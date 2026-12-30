// オフラインでも開けるように、アプリのファイルをiPhoneにしまっておく仕組み
const CACHE = 'aibou-r3-v206';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'sprite.js', 'pk.js', 'skillcam.js', 'lift.js', 'dribble.js', 'drill.js', 'hints.js', 'bank.js', 'lessons.js', 'basics.js', 'basics2.js', 'jr1.js', 'jr2.js', 'jr3.js', 'jr4.js', 'jr5.js', 'add1.js', 'add2.js', 'add3.js', 'add4.js', 'add5.js', 'lessons2.js', 'stuck.js', 'stuck_math.js', 'stuck_math2.js', 'stuck_math3.js', 'stuck_choice.js', 'stuck_jp.js', 'stuck_en.js', 'stuck_ss.js', 'stuck_lesson.js', 'glossary.js', 'order.js', 'ruby.js', 'brain.js', 'manifest.webmanifest',
  'fonts/DotGothic16.ttf', 'fonts/PressStart2P.ttf', 'fonts/Num.ttf', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k.startsWith('aibou-r3-')).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// 新しい版があればそれを使い、電波がないときはしまっておいた版を使う
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    // ブラウザの古い控えを使わず、いつも最新をとりにいく（同じサイトのファイルだけ）
    fetch(e.request.url.startsWith(self.location.origin) ? new Request(e.request.url, { cache: 'no-cache' }) : e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
