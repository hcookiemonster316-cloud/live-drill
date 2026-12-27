// covers academy/offline.js, academy/sw.js, academy/game.js (the end-of-watch hook, the pause header): mobile 394, an
// offline start works end to end. With the service worker on (?swtest lets it run on this http test server), one shift
// ends, offline.js saves what a shift needs (facts, bank, the shift's music), and the pause header says Ready offline.
// Then the network goes away, the page reloads, a shift starts, its facts load, a music cue comes from the cache and a
// call plays to its end.
const { chromium } = require('playwright'); const C0 = require('./_calls.js'); const http = require('http'), fs = require('fs'), path = require('path');
// its own small server (a fresh origin), so going offline is real: the server stops and every request fails
const REPO = path.resolve(__dirname, '..'), ROOT = process.env.ROOT ? path.resolve(REPO, process.env.ROOT) : REPO; // the same files the run's server serves (the built _site on CI)
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.opus': 'audio/ogg', '.mp3': 'audio/mpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const socks = new Set(); const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }); srv.on('connection', (k) => { socks.add(k); k.on('close', () => socks.delete(k)); });
let PORT2 = 0; const C = Object.assign({}, C0, { boot: (a, save, q) => { const g = a.goto.bind(a); a.goto = (u, o) => g(String(u).replace(/localhost:\d+\//, 'localhost:' + PORT2 + '/'), o); return C0.boot(a, save, q).finally(() => { a.goto = g; }); }, BASE: (q) => C0.BASE(q).replace(/localhost:\d+\//, 'localhost:' + PORT2 + '/') });
(async () => { await new Promise((ok) => srv.listen(0, () => { PORT2 = srv.address().port; ok(); })); const errs = []; const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=3&calm&swtest');
  await a.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.getRegistration().then((r) => !!(r && r.active)), null, { timeout: 30000 }).catch(() => errs.push('no service worker'));
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=3&calm&swtest'); // a load under the worker's control caches the code as it passes
  await a.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => errs.push('the page is not controlled by the worker'));
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=3&calm&swtest'); // the next launch is the first one the worker serves from start to finish, so the page and its code pass through it
  await a.evaluate(() => window.__pc.endOfWatch()); const t0 = Date.now();
  await a.waitForFunction(() => window.__pc.S.offReady, null, { timeout: 240000 }).catch(() => errs.push('never ready offline'));
  const info = await a.evaluate(async () => { const o = window.__pc.OFFL; const m = o && (await o.left()); return { ready: window.__pc.S.offReady, all: m && m.all, left: m && m.left.length }; });
  console.log('warm', JSON.stringify(info), Math.round((Date.now() - t0) / 1000) + ' s');
  await a.evaluate(() => window.__pc.closeModal()); await C.clear(a);
  if (await a.$('#bPause')) { await a.tap('#bPause'); await a.waitForTimeout(700); const head = await a.evaluate(() => (document.querySelector('.pmHead small') || {}).textContent || ''); console.log('pause header:', head); if (!/Ready offline/i.test(head)) errs.push('the pause header does not say Ready offline'); await a.keyboard.press('Escape'); }
  if (process.env.DBG) console.log(await a.evaluate(async () => { const out = []; for (const k of await caches.keys()) { const c = await caches.open(k), ks = await c.keys(); out.push(k + ': ' + ks.length + ' ' + ks.filter((x) => !/\.(js|opus|mp3)/.test(x.url)).map((x) => x.url.replace(location.origin, '')).slice(0, 8).join(' ')); } return out.join('\n') + '\nworkerStart ' + performance.getEntriesByType('navigation')[0].workerStart + ' url ' + location.href.slice(-50) + '\nctl ' + (navigator.serviceWorker.controller && navigator.serviceWorker.controller.scriptURL); }));
  srv.close(); socks.forEach((k) => k.destroy()); /* the line goes dead */
  a.on('framenavigated', (f) => { if (f === a.mainFrame()) console.log('nav', f.url().slice(-60)); });
  await a.goto(C.BASE('&seed=3&calm&swtest')).catch((e) => errs.push('offline load failed: ' + String(e.message).slice(0, 80)));
  await a.waitForSelector('#start:not([hidden])', { timeout: 30000 }).catch(() => errs.push('no start screen offline')); await a.waitForTimeout(1500); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }).catch(() => errs.push('no street offline')); await a.waitForTimeout(1500); await C.clear(a);
  const off = await a.evaluate(async () => { const pc = window.__pc; let music = false; try { let u = null; for (const k of await caches.keys()) { const hit = (await (await caches.open(k)).keys()).find((x) => /music\/shift_/.test(x.url)); if (hit) { u = hit.url; break; } } const r = u && (await fetch(u)); music = !!(r && r.ok); } catch (e) {} return { w: !!pc.W, nfacts: (pc.late.factList(pc.W.D.lessons) || []).length, music, online: navigator.onLine }; });
  console.log('offline', JSON.stringify(off)); if (!off.w) errs.push('no street offline'); if (!off.nfacts) errs.push('no facts offline'); if (!off.music) errs.push('no music offline');
  const t = await C.open(a); if (!t) errs.push('no call offline'); else { const r = await C.play(a, { right: () => true }); const n = (r && r.log && r.log.length) || 0; console.log('call lines offline', n); if (n < 3) errs.push('the call did not play offline'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); try { srv.close(); } catch (e) {} await b.close(); process.exit(errs.length ? 1 : 0);
})();
