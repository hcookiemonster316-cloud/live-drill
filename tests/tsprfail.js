// rec 121: a building the sprite worker can't paint no longer sends every later building to the main thread. One job is
// corrupted on its way to the worker (its building replaced with nothing, so the worker's paint throws); the worker stays
// up, that one building is painted on the main thread, and the next relight of the street still goes to the worker
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = []; const a = await b.newPage({ viewport: { width: 1100, height: 700 } }); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=9');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { quality: 'high', drs: false, autoQ: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 }); await a.waitForTimeout(3000);
  const has = await a.evaluate(() => !!window.__pc.SPRW); if (!has) { console.log('no sprite worker here (no OffscreenCanvas): skipped'); console.log('no errors'); await b.close(); return; }
  const r0 = await a.evaluate(() => new Promise((ok) => { const pc = window.__pc, w = pc.SPRW, post = w.postMessage; let bad = 0, sent = 0; w.postMessage = function (m, t) { if (m && m.b && !bad) { bad = 1; m = Object.assign({}, m, { b: null }); } if (m && m.b !== undefined) sent++; return post.call(this, m, t); };
    pc.setClock(pc.clock + 240); /* four hours on: the light changes and every building on screen is repainted */ setTimeout(() => ok({ bad, sent, fail: pc.SPRFAIL, alive: !!pc.SPRW }), 4000); }));
  const r1 = await a.evaluate(() => new Promise((ok) => { const pc = window.__pc, w = pc.SPRW; if (!w) return ok({ alive: false }); const post = w.postMessage; let sent = 0; w.postMessage = function (m, t) { if (m && m.b) sent++; return post.call(this, m, t); }; pc.setClock(pc.clock + 240); setTimeout(() => ok({ alive: !!pc.SPRW, sent }), 4000); }));
  console.log(JSON.stringify(r0), JSON.stringify(r1));
  if (!r0.bad) errs.push('no building job was sent to corrupt'); if (r0.bad && !r0.fail) errs.push('the corrupted job did not come back as a failure');
  if (!r0.alive || !r1.alive) errs.push('the sprite worker was dropped after one failed building');
  if (!(r1.sent > 0)) errs.push('the next relight did not go to the worker');
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
