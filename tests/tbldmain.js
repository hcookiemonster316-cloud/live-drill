// rec 78: no building is painted on the main thread while driving. After the loading card, a seeded patrol car drives
// from one far road tile to the next for DRIVE_S seconds (default 120); the worker paints buildings ahead of the
// camera, and on-screen misses wait a frame or two for it (one main-thread paint a frame at most). The counter of
// main-thread building paints (__pc.SPRMAIN, also in the speed report as bmain) must not move.
const { chromium } = require('playwright');
const DRIVE = +(process.env.DRIVE_S || 120) * 1000;
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=11');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && (!document.getElementById('ld') || document.getElementById('ld').hidden), null, { timeout: 60000 });
  const clear = () => a.evaluate(() => { const pc = window.__pc; try { if (pc.curCall) pc.dropCall(); pc.closeModal(); } catch (e) {} document.querySelectorAll('.lorePop [data-a]:not([data-a="read"])').forEach((x) => x.click()); const d = document.getElementById('dlg'); if (!d.hidden) d.click(); pc.late.unpause(); });
  for (let i = 0; i < 4; i++) { await clear(); await a.waitForTimeout(300); }
  for (let i = 0; i < 14 && !(await a.evaluate(() => window.__pc.P.inCar)); i++) { await clear(); await a.evaluate(() => { const P = window.__pc.P; if (!P.path || !P.path.length) document.getElementById('bCar').click(); }); await a.waitForTimeout(1200); } /* walk to the cruiser */
  if (!(await a.evaluate(() => window.__pc.P.inCar))) fail.push('could not get in the car');
  const m0 = await a.evaluate(() => window.__pc.SPRMAIN); if (m0 == null) fail.push('no main-thread paint counter');
  const t0 = Date.now(); let legs = 0, dist = 0;
  while (Date.now() - t0 < DRIVE) {
    await clear();
    const moving = await a.evaluate(() => { const P = window.__pc.P; return P.path && P.path.length > 1; });
    if (!moving) { const ok = await a.evaluate((n) => { const pc = window.__pc, P = pc.P, W = pc.W; if (!pc._roads || pc._roadsW !== W) { const N = Math.round(Math.sqrt(W.g.length)), R0 = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (W.g[y * N + x] === pc.TROAD) R0.push([x, y]); pc._roads = R0; pc._roadsW = W; } const R = pc._roads; let r = 2166136261 ^ n; const rnd = () => { r = Math.imul(r ^ (r >>> 15), 2246822507); r ^= r >>> 13; return ((r >>> 0) % 100000) / 100000; }; for (let k = 0; k < 40; k++) { const t = R[Math.floor(rnd() * R.length)]; if (t && Math.hypot(t[0] - P.x, t[1] - P.y) > 30) { pc.goTo(t[0] + .5, t[1] + .5); return Math.round(Math.hypot(t[0] - P.x, t[1] - P.y)); } } return 0; }, legs); if (ok) { legs++; dist += ok; } }
    await a.waitForTimeout(1000); if (process.env.DBG) console.log(await a.evaluate(() => { const P = window.__pc.P; return JSON.stringify({ car: P.inCar, path: P.path && P.path.length, x: +P.x.toFixed(1), y: +P.y.toFixed(1), roads: (window.__pc.W.road || []).length, busy: window.__pc.dbg() }); }));
  }
  const r = await a.evaluate(() => ({ main: window.__pc.SPRMAIN, inCar: window.__pc.P.inCar })); if (process.env.DBG2) console.log(JSON.stringify(await a.evaluate(() => (window.__SMD || []).slice(-45))));
  console.log('drove', Math.round((Date.now() - t0) / 1000), 's,', legs, 'legs, about', dist, 'tiles; main-thread building paints after loading:', r.main - m0, '(' + m0 + ' before the drive)');
  if (legs < 3) fail.push('the car barely drove (' + legs + ' legs)');
  if (r.main - m0 > 0) fail.push(r.main - m0 + ' buildings painted on the main thread while driving');
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
