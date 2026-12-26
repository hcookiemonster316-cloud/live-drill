// railroad crossings (polish18, drv15.js + game.js __pcXing): in the Industrial Park a lit crossing holds a car whose
// next step is onto the rails, and the car queued behind it, and lets both go when the train clears; the cruiser on a
// route waits at the gate and crosses after; driving yourself, waiting it out pays 2 and rolling a lit crossing costs 3.
// covers academy/drv15.js
const { chromium } = require('playwright');
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { const v = await a.evaluate(fn, arg); if (v) return v; await a.waitForTimeout(250); } return null; };
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ width: 1100, height: 760 }, { width: 390, height: 844 }]) {
  const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&seed=6&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 3, unlocked: [0, 1, 2, 3], shift: 'day', unit: 'patrol', xp: 9000, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99, 1: 99, 2: 99, 3: 99 }, stat: { shifts: 6 }, cfg: { rollCall: 'off' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && globalThis.__drv15 && self.__pcXing, null, { timeout: 30000 });
  await a.evaluate(() => { const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; window.__pc.holdCalls(999); });
  await poll(a, () => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); if (pc.late && pc.late.unpause) pc.late.unpause(); return !pc.paused && document.getElementById('modal').hidden; }, null, 10000) || errs.push('the game stayed paused');
  if (!(await a.evaluate(() => window.__pc.W.railY != null))) { const d = await a.evaluate(() => window.__pc.W.did); errs.push('not in the Industrial Park (district ' + d + ')'); await a.close(); continue; }
  // a train parked on a crossing: its lights come on
  const X = await a.evaluate(() => { const pc = window.__pc, W = pc.W, xg = W.props.filter((p) => p.t === 'xing'), p = xg[Math.floor(xg.length / 2)]; pc.FX.train = { x: p.x + 4, cars: 7, sp: 0 }; pc.FX.trainT = 999; return { x: Math.round(p.x + .3), ry: W.railY }; });
  await poll(a, (x) => window.__pc.W.props.some((p) => p.t === 'xing' && p.on && Math.abs(p.x - x) < 3.5), X.x, 5000) || errs.push('the crossing did not light');
  const r = await a.evaluate((X) => { const H = self.__pcXing, R = globalThis.__drv15, out = {}; const c1 = { x: X.x, y: X.ry - 1, path: [[X.x, X.ry], [X.x, X.ry + 1]] }, c2 = { x: X.x, y: X.ry - 2, path: [[X.x, X.ry - 1]] }, c3 = { x: X.x, y: X.ry, path: [[X.x, X.ry + 1]] };
    out.first = H(c1); out.queue = H(c2); out.onRails = H(c3); return out; }, X);
  if (!r.first) errs.push('a car about to cross a lit crossing was not held'); if (!r.queue) errs.push('the car behind it did not queue'); if (r.onRails) errs.push('a car already on the rails was held (it must clear)');
  // the cruiser on a route waits at the gate
  const p0 = await a.evaluate((X) => { const pc = window.__pc, P = pc.P; P.x = X.x; P.y = X.ry - 1; P.path = [[X.x, X.ry], [X.x, X.ry + 1], [X.x, X.ry + 2]]; return P.y; }, X);
  await a.waitForTimeout(1200); const held = await a.evaluate(() => window.__pc.P.y); if (Math.abs(held - p0) > .05) errs.push('the cruiser on a route rolled onto a lit crossing: ' + held);
  // the train clears: everyone goes
  await a.evaluate(() => { window.__pc.FX.train = null; });
  await poll(a, (X) => window.__pc.P.y > X.ry + .5, X, 6000) || errs.push('the cruiser did not cross after the train cleared');
  const gone = await a.evaluate((X) => self.__pcXing({ x: X.x, y: X.ry - 1, path: [[X.x, X.ry]] }), X); if (gone) errs.push('still held after the train cleared');
  // driving yourself: wait it out (+2), roll it (-3)
  const d = await a.evaluate(async (X) => { const pc = window.__pc, R = globalThis.__drv15, S = pc.S, KD = (v) => ({ v, on: true }), sc = () => (S.drv ? S.drv.s : 80), wait = (ms) => new Promise((res) => setTimeout(res, ms)), out = {};
    const lit = async () => { pc.FX.train = { x: X.x + 4, cars: 7, sp: 0 }; for (let i = 0; i < 40 && !pc.W.props.some((p) => p.t === 'xing' && p.on && Math.abs(p.x - X.x) < 3.5); i++) await wait(50); };
    const dark = async () => { pc.FX.train = null; for (let i = 0; i < 40 && pc.W.props.some((p) => p.t === 'xing' && p.on); i++) await wait(50); };
    S.drv = null; pc.P.path = []; pc.P.x = X.x; pc.P.y = X.ry - 1.5; await lit(); let s0 = sc(); R.tick(.1, 4, KD(0), 0); R.tick(.1, 4, KD(0), 0); await dark(); R.tick(.1, 4, KD(1), 0); out.wait = sc() - s0;
    await lit(); s0 = sc(); pc.P.y = X.ry - 1; R.tick(.1, 4, KD(3), .3); pc.P.y = X.ry + .2; R.tick(.1, 4, KD(3), .3); out.roll = sc() - s0; await dark(); R.tick(.1, 4, KD(3), .3); out.after = sc() - s0;
    out.st = [S.stat.xingWait, S.stat.xingRoll]; return out; }, X);
  console.log(vp.width, JSON.stringify(r), JSON.stringify(d));
  if (d.wait !== 2) errs.push('waiting out the train did not pay 2: ' + d.wait); if (d.roll !== -3) errs.push('rolling a lit crossing did not cost 3: ' + d.roll); if (d.after !== -3) errs.push('rolling it then paid the wait too: ' + d.after);
  await a.close(); }
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
