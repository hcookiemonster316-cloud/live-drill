// Patrol City service worker: the game opens fast on repeat visits and keeps working on a weak signal.
// Code (optimization rec 2): the build writes precache.json, every code file with a hash of its contents. A new version
// downloads only the files whose hash changed (the rest are copied from the last version's cache), is put together in a
// cache of its own, and takes over all at once, so an old file is never mixed with new ones. Code is then served from
// that cache with no network wait. Without a manifest (a local copy), code is network-first with a 3 s timeout.
// Pages: network first, the saved copy if the network is slow or gone. Study data and music: the saved copy right away,
// refreshed in the background. Music asked for in pieces (<audio> range requests) is answered from a whole saved file.
const VERSION = '__BUILD__'; // stamped by the build, so every deploy is a new worker
const CACHE = 'pc-v3'; // pages, data and music
const CODE = 'pc-code-'; // + manifest version: one cache per code version
const BIG = /\.(json|mp3|ogg|opus|woff2?|png|jpg|webp)(\?|$)/;
self.addEventListener('install', (e) => e.waitUntil(precache().then(() => self.skipWaiting(), () => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil((async () => { const keep = await currentCode(); for (const k of await caches.keys()) if (k !== CACHE && k !== keep && k !== 'pc-meta') await caches.delete(k); await self.clients.claim(); })()));
async function manifest() { try { const r = await fetch('precache.json', { cache: 'no-cache' }); return r.ok ? await r.json() : null; } catch (e) { return null; } }
async function currentCode() { try { const m = await (await caches.open('pc-meta')).match('current'); return m ? await m.text() : null; } catch (e) { return null; } }
async function precache() {
  const m = await manifest(); if (!m || !m.files) return; const name = CODE + m.v, base = new URL('./', self.location).href;
  const meta = await caches.open('pc-meta'), oldName = await currentCode(), old = oldName ? await caches.open(oldName) : null, oldHashes = old ? await (await meta.match('hashes') || new Response('{}')).json() : {};
  const c = await caches.open(name), paths = Object.keys(m.files); let i = 0;
  const one = async (p) => { const url = new URL(p, base).href; if (await c.match(url)) return; const h = m.files[p]; const prev = old && oldHashes[p] === h ? await old.match(url) : null; if (prev) { await c.put(url, prev); return; } const res = await fetch(url, { cache: 'reload' }); if (!res.ok) throw new Error(p + ' ' + res.status); await c.put(url, res); };
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < paths.length) await one(paths[i++]); })); // six at a time
  await meta.put('hashes', new Response(JSON.stringify(m.files))); await meta.put('current', new Response(name));
}
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin !== location.origin) return; // never Firebase or other live data
  if (u.pathname.endsWith('/sw.js') || u.pathname.endsWith('/precache.json')) return; if (/\/howto\/.*\.(mp4|vtt)$/.test(u.pathname)) return; // tutorial videos stream from the network, never into the cache
  if (r.headers.has('range')) { if (/\.(mp3|ogg|opus)(\?|$)/.test(u.pathname)) e.respondWith(ranged(r)); return; } // music in pieces, from a whole saved file
  e.respondWith(BIG.test(u.pathname) || /fonts\./.test(u.hostname) ? stale(r) : /\.(js|css)$/.test(u.pathname) ? code(r) : fresh(r));
});
async function put(r, res) { if (res && (res.ok || res.type === 'opaque')) { const c = await caches.open(CACHE); await c.put(r, res.clone()); } return res; }
// a versioned file (music?v=10) is matched exactly, so a new version is never answered with the old one (rec 15)
const look = (r) => caches.match(r, { ignoreSearch: !new URL(r.url).search });
async function stale(r) {
  const hit = await look(r), net = fetch(r).then((res) => put(r, res)).catch(() => null);
  return hit || (await net) || Response.error();
}
// code from this version's cache; anything not in the manifest (or no manifest) goes to the network, with a timeout
async function code(r) {
  const n = await currentCode(); if (n) { const hit = await (await caches.open(n)).match(r, { ignoreSearch: true }); if (hit) return hit; }
  const net = fetch(r, { cache: 'no-cache' }).then((res) => put(r, res)), slow = new Promise((ok) => setTimeout(ok, 3000, null)); // rec 12: a weak signal waits 3 s at most
  try { const res = await Promise.race([net, slow]); if (res && res.ok) return res; } catch (e) {}
  const hit = await caches.match(r, { ignoreSearch: true }); if (hit) return hit; return net.then((res) => res || Response.error(), () => Response.error());
}
// music asked for by range: answered from the whole saved file; the first time, the network answers and the whole file is
// saved in the background so the next play (and offline play) comes from the cache
const FILLING = new Set();
async function ranged(r) {
  const hit = await look(r); if (hit) { const buf = await hit.arrayBuffer(), m = /bytes=(\d+)-(\d*)/.exec(r.headers.get('range') || ''), a = m ? +m[1] : 0, b = m && m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
    return new Response(buf.slice(a, b + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': hit.headers.get('Content-Type') || (/\.(opus|ogg)(\?|$)/.test(r.url) ? 'audio/ogg' : 'audio/mpeg'), 'Content-Range': 'bytes ' + a + '-' + b + '/' + buf.byteLength, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } }); }
  const key = r.url; if (!FILLING.has(key)) { FILLING.add(key); fetch(r.url).then((res) => (res.ok ? caches.open(CACHE).then((c) => c.put(r.url, res)) : null)).catch(() => {}).finally(() => FILLING.delete(key)); }
  return fetch(r);
}
// pages: network first; the saved copy if the network is slow or gone. A page asked for by version (the game found its
// page older than its code) always waits for the network
async function fresh(r) {
  const net = fetch(r, { cache: 'no-cache' }).then((res) => put(r, res));
  const slow = new Promise((ok) => setTimeout(ok, new URL(r.url).searchParams.has('v') ? 20000 : 3500, null));
  try { const res = await Promise.race([net, slow]); if (res) return res; } catch (e) {}
  const hit = await caches.match(r, { ignoreSearch: true }); if (hit) return hit;
  return net.catch(() => Response.error());
}
