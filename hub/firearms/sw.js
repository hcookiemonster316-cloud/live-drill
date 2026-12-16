// Service worker for the Firearms Study Hub app (GitHub Pages edition).
// 416: the page, its icons and the site config are kept on the device, so the hub opens without signal.
// 421: repeat visits are served from the device; only this small file is checked for a new version, and a
//      new build downloads once (old copies are removed). Fonts and the PDF reader are kept after first use.
// 49/337: a daily review reminder from Periodic Background Sync where the browser offers it.
var V = '001cce223737';
var CORE = 'fa-hub-' + V, RT = 'fa-hub-rt', ST = 'fa-hub-state';
var FILES = ['./', 'manifest.webmanifest', 'icon-180.jpg', 'icon-192.webp', 'icon-512.webp', '../../config.js'];
var KEEP = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)\/|^https:\/\/www\.gstatic\.com\/firebasejs\//;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CORE).then(function (c) {
    return c.addAll(FILES.map(function (u) { return new Request(u, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    var old = ks.filter(function (k) { return k.indexOf('fa-hub-') === 0 && k !== CORE && k !== RT && k !== ST; });
    return Promise.all(old.map(function (k) { return caches.delete(k); })).then(function () {
      return self.clients.claim().then(function () {
        if (!old.length) return;
        return self.clients.matchAll({ type: 'window' }).then(function (cs) { cs.forEach(function (c) { c.postMessage({ t: 'updated', v: V }); }); });
      });
    });
  }));
});

self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (r.mode === 'navigate' && u.origin === location.origin && u.pathname.indexOf(new URL('./', self.registration.scope).pathname) === 0) {
    // the page: from the device at once; the network only when nothing is kept yet
    e.respondWith(caches.open(CORE).then(function (c) {
      return c.match(new URL('./', self.registration.scope).href).then(function (hit) {
        return hit || fetch(r).then(function (res) { if (res.ok) c.put(new URL('./', self.registration.scope).href, res.clone()); return res; });
      });
    }));
    return;
  }
  if (u.origin === location.origin) {
    e.respondWith(caches.match(r, { ignoreSearch: false }).then(function (hit) { return hit || fetch(r); }));
    return;
  }
  if (KEEP.test(r.url)) {
    // fonts, the PDF reader and the database library: kept after the first use (their URLs carry a version)
    e.respondWith(caches.open(RT).then(function (c) {
      return c.match(r).then(function (hit) {
        if (hit) return hit;
        return fetch(r).then(function (res) { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; });
      });
    }));
  }
});

// a gentle daily reminder: at most once a day, after the chosen time, and not on days the cadet already studied
function pad(n) { return (n < 10 ? '0' : '') + n; }
function today() { var d = new Date(); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
function remind() {
  return caches.open(ST).then(function (c) { return c.match('l33-state.json'); }).then(function (res) { return res ? res.json() : null; }).then(function (s) {
    if (!s || !s.on) return;
    var d = new Date(), now = pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (now < (s.time || '19:00') || s.last === today() || s.shown === today()) return;
    s.shown = today();
    return caches.open(ST).then(function (c) { return c.put('l33-state.json', new Response(JSON.stringify(s), { headers: { 'content-type': 'application/json' } })); }).then(function () {
      return self.registration.showNotification('Firearms Study Hub', { body: 'Your daily review is ready. Ten minutes keeps it fresh.', tag: 'fa-review', icon: 'icon-192.webp', badge: 'icon-192.webp' });
    });
  }).catch(function () {});
}
self.addEventListener('periodicsync', function (e) { if (e.tag === 'fa-review') e.waitUntil(remind()); });
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL('./', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var k = 0; k < cs.length; k++) { if (cs[k].url.indexOf(url) === 0 && 'focus' in cs[k]) return cs[k].focus(); }
    return self.clients.openWindow(url);
  }));
});
