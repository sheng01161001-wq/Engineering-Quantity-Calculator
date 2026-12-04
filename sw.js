// 工程數量計算機 離線快取。更新內容時把版本號 +1。
const CACHE = 'qcalc-v61';
const FILES = ['./', './index.html', './manifest.webmanifest?v=47',
  './icon-192.png?v=47', './icon-512.png?v=47', './apple-touch-icon.png?v=47', './logo-full.png?v=1', './favicon.ico?v=47', './install.js?v=5'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.indexOf('/daily-report/') >= 0) return;   // 施工日報表產生器有自己的離線快取，計算機不要管
  // 頁面：先抓網路（拿到最新版），沒網路才用快取
  if (req.mode === 'navigate') {
    // no-cache：不要用瀏覽器暫存的舊網頁（GitHub 會叫手機暫存 10 分鐘），每次都跟伺服器確認
    e.respondWith(fetch(req.url, { cache: 'no-cache' }).then(r => {
      const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  // 其他檔案（含字型）：先用快取，背景更新
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => {
      if (r && (r.ok || r.type === 'opaque') && (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com/.test(url.host))) {
        const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy));
      }
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});
