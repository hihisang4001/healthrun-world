// 와이파이가 없는 운동장에서도 화면이 다시 열리게 저장해 둔다. 저장 이름은 'hw-' 로 시작해 올해 앱 것과 섞이지 않는다
var VERSION = 'hw-v261231.0423';
var PRECACHE = ['./', './index.html', './tv.html', './html5-qrcode.min.js', './qrcode.min.js', './img/plane.png', './img/card_world.png', './kids.js', './font/Jua-korean.woff2', './font/Jua-latin.woff2'];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(VERSION).then(function (cache) {
    return Promise.all(PRECACHE.map(function (url) { return cache.add(new Request(url, { cache: 'reload' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return /^hw-v/.test(k) && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// 인터넷이 되면 새것, 안 되거나 4초 넘게 걸리면 저장해 둔 것. 구글 시트 통신(POST)은 건드리지 않는다
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || /script\.google|open-meteo|open\.neis/.test(new URL(req.url).hostname)) return;
  event.respondWith(new Promise(function (resolve) {
    var done = false;
    function finish(res) { if (!done && res) { done = true; resolve(res); } }
    function saved() { return caches.open(VERSION).then(function (c) { return c.match(req, { ignoreSearch: true }); }); }
    var net = fetch(req.mode === 'navigate' ? new Request(req.url, { cache: 'no-cache' }) : req).then(function (res) {
      if (res && (res.ok || res.type === 'opaque')) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    });
    net.then(finish, function () { saved().then(function (hit) { finish(hit || Response.error()); }); });
    setTimeout(function () { saved().then(finish); }, 4000);
  }));
});
