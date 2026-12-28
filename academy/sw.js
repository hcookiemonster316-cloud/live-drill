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
self.addEventListener('activate', (e) => e.waitUntil((async () => { const keep = await currentCode(), prev = await metaText('prev'); for (const k of await caches.keys()) if (k !== CACHE && k !== keep && k !== prev && k !== 'pc-meta') await caches.delete(k); /* rec 47: the version before stays one deploy longer, for games still running on it */ await self.clients.claim(); })()));
async function manifest() { try { const r = await fetch('precache.json', { cache: 'no-cache' }); return r.ok ? await r.json() : null; } catch (e) { return null; } }
async function metaText(k) { try { const m = await (await caches.open('pc-meta')).match(k); return m ? await m.text() : null; } catch (e) { return null; } }
async function currentCode() { try { const m = await (await caches.open('pc-meta')).match('current'); return m ? await m.text() : null; } catch (e) { return null; } }
async function precache() {
  const m = await manifest(); if (!m || !m.files) return; const name = CODE + m.v, base = new URL('./', self.location).href;
  const meta = await caches.open('pc-meta'), oldName = await currentCode(), old = oldName ? await caches.open(oldName) : null, oldHashes = old ? await (await meta.match('hashes') || new Response('{}')).json() : {};
  const c = await caches.open(name), paths = Object.keys(m.files); let i = 0;
  const one = async (p) => { const url = new URL(p, base).href; if (await c.match(url)) return; const h = m.files[p]; const prev = old && oldHashes[p] === h ? await old.match(url) : null; if (prev) { await safePut(name, url, prev); return; } const res = await fetch(url, { cache: old ? 'reload' : 'default' }); /* rec 347: on the first install the page has just downloaded these very files, so the HTTP cache answers (reload, which skips it, stays for updates, where hashes changed) */ if (!res.ok) throw new Error(p + ' ' + res.status); if (!(await safePut(name, url, res))) throw new Error('no room for ' + p); };
  const miss = []; const try3 = async (p) => { for (let k = 0; k < 3; k++) { try { await one(p); return; } catch (e) { if (k === 2) miss.push(p); else await new Promise((ok) => setTimeout(ok, 800 * (k + 1))); } } }; /* polish29: one file that failed used to fail the whole precache, so 'current' kept pointing at the old code for good (an old, broken copy kept loading on the owner's phone); now each file tries three times and the new version takes over either way, the missing ones fetched from the network when asked */
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < paths.length) await try3(paths[i++]); })); // six at a time
  const got = Object.assign({}, m.files); miss.forEach((p) => delete got[p]); await meta.put('hashes', new Response(JSON.stringify(got))); await meta.put('miss', new Response(JSON.stringify(miss))); if (oldName && oldName !== name) await meta.put('prev', new Response(oldName)); await meta.put('current', new Response(name));
}
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin !== location.origin) return; // never Firebase or other live data
  if (u.pathname.endsWith('/sw.js') || u.pathname.endsWith('/precache.json')) return; if (/\/howto\/.*\.(mp4|vtt)$/.test(u.pathname)) return; // tutorial videos stream from the network, never into the cache
  if (r.headers.has('range')) { if (/\.(mp3|ogg|opus)(\?|$)/.test(u.pathname)) e.respondWith(ranged(r)); return; } // music in pieces, from a whole saved file
  e.respondWith(BIG.test(u.pathname) || /fonts\./.test(u.hostname) ? stale(r) : /\.(js|css)$/.test(u.pathname) ? code(r, e.clientId) : fresh(r));
});
async function put(r, res) { if (res && (res.ok || res.type === 'opaque')) await safePut(CACHE, r, res.clone()); return res; }
// recs 48-50: a cache write never breaks a fetch. A full disk drops the music played longest ago and tries once more; a
// versioned file replaces its older versions instead of piling up next to them
const PLAYED = {}; let playedLoaded = false, playedT = 0;
async function played(url) { if (!playedLoaded) { playedLoaded = true; try { Object.assign(PLAYED, JSON.parse(await metaText('played') || '{}')); } catch (e) {} } PLAYED[url.split('?')[0]] = Date.now(); clearTimeout(playedT); playedT = setTimeout(() => caches.open('pc-meta').then((m) => m.put('played', new Response(JSON.stringify(PLAYED)))).catch(() => {}), 5000); }
async function evictMusic(n) { try { const c = await caches.open(CACHE), keys = (await c.keys()).filter((k) => /\.(mp3|ogg|opus)(\?|$)/.test(k.url)); keys.sort((a, b) => (PLAYED[a.url.split('?')[0]] || 0) - (PLAYED[b.url.split('?')[0]] || 0)); for (const k of keys.slice(0, n)) await c.delete(k); return keys.length; } catch (e) { return 0; } }
async function safePut(name, key, res) { const url = typeof key === 'string' ? key : key.url;
  try { const c = await caches.open(name); if (/\?v=/.test(url)) { const path = url.split('?')[0]; for (const k of await c.keys()) if (k.url !== url && k.url.split('?')[0] === path && /\?v=/.test(k.url)) await c.delete(k); } await c.put(key, res); return true; }
  catch (e) { if (!e || e.name !== 'QuotaExceededError') return false; if (!(await evictMusic(name.indexOf(CODE) === 0 ? 1e4 : 8))) return false; /* code wins: a full disk drops every saved track before it drops a code file (polish29) */ try { await (await caches.open(name)).put(key, res); return true; } catch (e2) { return false; } } }
// a versioned file (music?v=10) is matched exactly, so a new version is never answered with the old one (rec 15)
const look = (r) => caches.match(r, { ignoreSearch: !new URL(r.url).search });
async function stale(r) { if (/\.(mp3|ogg|opus)(\?|$)/.test(r.url)) played(r.url);
  const hit = await look(r), net = fetch(r).then((res) => put(r, res)).catch(() => null);
  return hit || (await net) || Response.error();
}
// code from this version's cache; anything not in the manifest (or no manifest) goes to the network, with a timeout
// rec 46: a running game keeps the code version it started with, so a deploy mid-session never mixes a new lazy module into
// an old game; the new version takes over at the next launch. Pins survive the worker being stopped (kept in pc-meta).
let PINS = null;
async function pinFor(id) { if (!id) return currentCode(); if (!PINS) { try { PINS = JSON.parse(await metaText('pins') || '{}'); } catch (e) { PINS = {}; } }
  if (PINS[id]) { try { if (await caches.has(PINS[id])) return PINS[id]; } catch (e) {} }
  const n = await currentCode(); if (!n) return null; PINS[id] = n; try { const live = new Set((await self.clients.matchAll({ includeUncontrolled: true })).map((c) => c.id)); for (const k in PINS) if (!live.has(k) && k !== id) delete PINS[k]; await (await caches.open('pc-meta')).put('pins', new Response(JSON.stringify(PINS))); } catch (e) {} return n; }
async function code(r, cid) {
  const n = await pinFor(cid); if (n) { const hit = await (await caches.open(n)).match(r, { ignoreSearch: true }); if (hit) return hit; }
  const net = fetch(r, { cache: 'no-cache' }).then((res) => put(r, res)), slow = new Promise((ok) => setTimeout(ok, n ? 20000 : 3000, null)); // rec 12: a weak signal waits 3 s at most; a file this version is missing waits for the network, so an old copy of the same name isn't mixed in
  try { const res = await Promise.race([net, slow]); if (res && res.ok) return res; } catch (e) {}
  const hit = await caches.match(r, { ignoreSearch: true }); if (hit) return hit; return net.then((res) => res || Response.error(), () => Response.error());
}
// music asked for by range: answered from the whole saved file; the first time, the network answers and the whole file is
// saved in the background so the next play (and offline play) comes from the cache
const FILLING = new Set();
async function ranged(r) {
  played(r.url); const hit = await look(r); if (hit) { const buf = await hit.blob(), m = /bytes=(\d+)-(\d*)/.exec(r.headers.get('range') || ''), a = m ? +m[1] : 0, b = m && m[2] ? Math.min(+m[2], buf.size - 1) : buf.size - 1; /* rec 59: a slice of the saved Blob, not a copy of the whole file */
    return new Response(buf.slice(a, b + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': hit.headers.get('Content-Type') || (/\.(opus|ogg)(\?|$)/.test(r.url) ? 'audio/ogg' : 'audio/mpeg'), 'Content-Range': 'bytes ' + a + '-' + b + '/' + buf.size, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } }); }
  // rec 348: the usual first ask is the whole track from the start (bytes=0-): the file is fetched once and split in two,
  // one stream answering the player as the bytes arrive and one saved whole (it was a range from the network plus a
  // second full download in the background). A seek into an unsaved track still goes to the network for its piece.
  const key = r.url, m = /bytes=(\d+)-(\d*)/.exec(r.headers.get('range') || '');
  if (m && +m[1] === 0 && !m[2] && !FILLING.has(key)) { FILLING.add(key); try { const full = await fetch(r.url); const size = +full.headers.get('Content-Length') || 0;
      if (full.ok && full.body && size && !/gzip|br|deflate/.test(full.headers.get('Content-Encoding') || '')) { const [x, y] = full.body.tee(), ty = full.headers.get('Content-Type') || (/\.(opus|ogg)(\?|$)/.test(r.url) ? 'audio/ogg' : 'audio/mpeg');
        safePut(CACHE, r.url, new Response(y, { status: 200, headers: { 'Content-Type': ty, 'Content-Length': String(size) } })).catch(() => {}).finally(() => FILLING.delete(key));
        return new Response(x, { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': ty, 'Content-Range': 'bytes 0-' + (size - 1) + '/' + size, 'Content-Length': String(size), 'Accept-Ranges': 'bytes' } }); }
      FILLING.delete(key); if (full.ok) { safePut(CACHE, r.url, full.clone()).catch(() => {}); return full; } } catch (e) { FILLING.delete(key); } }
  if (!FILLING.has(key)) { FILLING.add(key); fetch(r.url, { priority: 'low' }).then((res) => (res.ok ? safePut(CACHE, r.url, res) : null)).catch(() => {}).finally(() => FILLING.delete(key)); }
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

// recs 55-56: the whole soundtrack saved for offline in one go. Where the browser has Background Fetch (Chrome, Edge,
// Android) it downloads in the background, even with the game closed, and lands in the music cache here
self.addEventListener('backgroundfetchsuccess', (e) => { const bf = e.registration; e.waitUntil((async () => { const recs = await bf.matchAll(); let n = 0; for (const rec of recs) { try { const res = await rec.responseReady; if (res && res.ok && (await safePut(CACHE, rec.request.url, res))) n++; } catch (x) {} } try { await e.updateUI({ title: 'Patrol City soundtrack saved (' + n + ' tracks)' }); } catch (x) {} })()); });
self.addEventListener('backgroundfetchfail', (e) => { e.waitUntil((async () => { for (const rec of await e.registration.matchAll()) { try { const res = await rec.responseReady; if (res && res.ok) await safePut(CACHE, rec.request.url, res); } catch (x) {} } })()); }); // what did arrive is kept; the rest is fetched on the next try
