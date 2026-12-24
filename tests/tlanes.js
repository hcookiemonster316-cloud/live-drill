// clear the intersection lane by lane (mechanics item 196): on a Code 3 run the Driving row shows four lane lights as
// you come up on a main-road crossing; at a crawl they light one by one (a car still moving through holds them);
// through with all four lit is "Cleared" (+2 on the Driving score); through at speed with lanes unlit costs 4; off a
// Code 3 run nothing shows
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=4');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__lanes, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); pc.VAR.wantPair = () => false; pc.holdCalls(9999); });
  // a run east along a main road through one crossing, ten ticks a second, at the speed given
  const pass = (speed, prio, opt) => a.evaluate(async ([speed, prio, opt]) => { const pc = window.__pc, LN = window.__lanes, H = LN.H, W = pc.W, R = pc.TROAD, w = (ms) => new Promise((r) => setTimeout(r, ms)), m = (b) => ((b % 11) + 11) % 11 <= 1;
    let sx = null, sy = null; for (let i = 2; i < 12 && sx == null; i++) for (let j = 2; j < 12 && sx == null; j++) { const x = i * 11, y = j * 11; let ok = true; for (let k = -5; k <= 4; k++) if (W.at(x + k, y) !== R || W.at(x + k, y + 1) !== R) ok = false; if (ok) { sx = x; sy = y + 1; } }
    if (sx == null) return 'no crossing'; const east = H.FW.findIndex((f) => f[0] === 1 && f[1] === 0); pc.P.inCar = true; pc.P.dir = east; pc.P.y = sy + .5; pc.P.x = sx - 5.5; pc.P.path = []; for (let q = 0; q < 40 && !(document.getElementById('carHud') || {})._b; q++) await w(100); /* the cruiser panel builds on the next frames */ pc.P.dir = east; pc.P.y = sy + .5; pc.P.x = sx - 5.5;
    pc.dropCall(); if (prio) { pc.dispatchCall(); pc.call.prio = prio; pc.call.accepted = true; }
    for (const o of pc.traffic) o.moving = false; /* the loop below runs between frames: nothing would move out of the way */
    if (opt && opt.block) { const o = pc.traffic[0]; if (o) { o.x = sx + .5; o.y = sy - 1.5; o.moving = true; o.yieldT = 0; window.__blk = o; } }
    const KD = { v: speed, on: true }, s0 = (pc.S.drv || { s: 80 }).s, seen = []; let lit = 0, shown = false, held = 0;
    for (let t = 0; t < 120 && pc.P.x < sx + 4; t++) { if (opt && opt.block && t === 12 && window.__blk) window.__blk.moving = false; if (window.__blk && opt && opt.block && t < 12) { window.__blk.moving = true; window.__blk.x = sx + .5; window.__blk.y = sy - 1.5; }
      pc.P.x += speed * .1; LN.tick(.1, 6, KD); const e = document.querySelector('.carHud .c3L') || document.querySelector('.c3L'); const n = e ? e.querySelectorAll('i.on').length : 0; if (e && !e.hidden) shown = true; if (opt && opt.block && t < 12 && t > 4) held = Math.max(held, LN.Z.lit); lit = Math.max(lit, n); }
    LN.tick(.1, 6, KD); await w(50); const r = pc.S.drv || {}; return { lit, shown, held, ds: (r.s || 0) - (s0 || 0), c3: Object.assign({}, pc.S.c3 || {}) }; }, [speed, prio, opt || null]);
  await a.evaluate(() => { const pc = window.__pc; pc.S.drv = null; pc.S.c3 = { clean: 0, blown: 0 }; pc.S.certs = {}; document.getElementById('carHud').hidden = false; });
  const slow = await pass(.9, 1); console.log('slow', JSON.stringify(slow));
  if (typeof slow === 'string') errs.push(slow); else { if (!slow.shown) errs.push('the lane lights did not show on a Code 3 run'); if (slow.lit !== 4) errs.push('a crawl through did not light all four lanes: ' + slow.lit); if (slow.c3.clean !== 1) errs.push('a clean clear did not count: ' + JSON.stringify(slow.c3)); }
  if (process.env.SHOT) { await a.evaluate(() => { const LN = window.__lanes; LN.Z.id = 'x'; LN.Z.lit = 2; LN.Z.wait = 1; LN.render(); }); await a.waitForTimeout(100); await a.screenshot({ path: process.env.SHOT }); }
  const fast = await pass(5, 1); console.log('fast', JSON.stringify(fast)); if (typeof fast !== 'string' && (fast.c3.blown !== 1 || !(fast.ds < 0))) errs.push('a fast pass with lanes unchecked was not marked: ' + JSON.stringify(fast));
  const off = await pass(.9, 0); console.log('off', JSON.stringify(off)); if (typeof off !== 'string' && (off.shown || off.c3.clean !== slow.c3.clean)) errs.push('the lane lights showed off a Code 3 run: ' + JSON.stringify(off));
  const blk = await pass(.9, 1, { block: 1 }); console.log('blocked', JSON.stringify(blk)); if (typeof blk !== 'string' && blk.held > 0) errs.push('lanes lit while a car was still moving through: ' + blk.held);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
