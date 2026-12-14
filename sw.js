/* الكود تحت الكبوت · نسخة الموبايل — عامل الخدمة.
   بيخزّن كل ملفات التطبيق عشان يفتح بدون إنترنت من أول مرة. الطقس بس بيمرق على الشبكة
   وبيرجع لآخر قراءة محفوظة لو مفيش نت. */
var CACHE = 'cuth-ios-v1';
var ASSETS = [
  './', 'index.html', 'style.css', 'theme.js', 'app.js', 'manifest.webmanifest',
  'img/car-silver.webp', 'img/car-white.webp', 'img/car-black.webp', 'img/car-platinum.webp',
  'img/car-graphite.webp', 'img/car-red.webp', 'img/car-blue.webp', 'img/car-beige.webp',
  'img/apple-touch-icon.png', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-maskable.png', 'img/favicon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(ASSETS.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  /* التنقل: الشبكة الأول وبعدها الكاش، عشان التحديثات توصل */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (r) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put('index.html', copy); });
        return r;
      }).catch(function () {
        return caches.match('index.html').then(function (r) { return r || caches.match('./'); });
      })
    );
    return;
  }

  /* الطقس: الشبكة الأول وبعدها آخر قراءة محفوظة */
  if (url.hostname.indexOf('open-meteo.com') !== -1) {
    e.respondWith(
      fetch(req).then(function (r) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return r;
      }).catch(function () { return caches.match(req); })
    );
    return;
  }

  /* ملفات التطبيق: الكاش الأول */
  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (r) {
        if (r && r.status === 200 && url.origin === location.origin) {
          var copy = r.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return r;
      }).catch(function () { return caches.match('index.html'); });
    })
  );
});
