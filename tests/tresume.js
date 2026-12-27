// a phone that kills the tab mid-shift (mobile rec 328): hiding the page saves where you stand and the shift clock;
// starting again within half an hour puts you back there (no roll call), with a "Back on shift" note; a stale or
// finished shift starts as usual. Mobile 329: when the phone itself reloads the tab (a reload or a discarded tab, without
// the test's skiptitle), there is no boot, title or start screen: the street comes straight back where you stood.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=6';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  const start = async () => { await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.P, null, { timeout: 60000 }); await a.waitForTimeout(1500); };
  await start();
  // somewhere other than the start: a walkable tile 12 or more tiles away
  const spot = await a.evaluate(() => { const pc = window.__pc, W = pc.W, P = pc.P; for (let r = 12; r < 40; r++) for (let k = 0; k < 16; k++) { const x = Math.floor(P.x + r * Math.cos(k)), y = Math.floor(P.y + r * Math.sin(k)); if (W.walkable(x, y)) { P.x = x + .5; P.y = y + .5; P.path = []; pc.setClock(137); return [P.x, P.y, W.did]; } } return null; });
  if (!spot) errs.push('no spot to stand on');
  await a.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; });
  const saved = await a.evaluate(() => JSON.parse(localStorage.getItem('patrolcity:v1')).resume); console.log('saved', JSON.stringify(saved));
  if (!saved || Math.abs(saved.x - spot[0]) > .2 || saved.clock < 130) errs.push('hiding did not save the spot and clock: ' + JSON.stringify(saved));
  await start(); await a.waitForTimeout(800);
  const back = await a.evaluate(() => { const pc = window.__pc; return { x: pc.P.x, y: pc.P.y, did: pc.W.did, toast: (document.getElementById('toast').textContent || '') }; }); console.log('back', JSON.stringify(back));
  if (!spot || Math.hypot(back.x - spot[0], back.y - spot[1]) > 1 || back.did !== spot[2]) errs.push('the reload did not resume within a tile of where you stood: ' + JSON.stringify(back));
  { const U2 = U.replace('&skiptitle', ''); const sp2 = await a.evaluate(() => { const P = window.__pc.P; return [P.x, P.y, window.__pc.W.did]; });
    await a.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; });
    await a.goto(U2); await a.waitForTimeout(1500); /* opened fresh: the title, as usual */ const t0 = await a.evaluate(() => !!(window.__pc && window.__pc.ATTRACT !== false) && document.getElementById('start').hidden);
    await a.reload(); const ok = await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.P && document.getElementById('start').hidden && document.getElementById('fe').hidden && document.getElementById('ld').hidden && !window.__pc.ATTRACT, null, { timeout: 60000 }).then(() => true, () => false); await a.waitForTimeout(800);
    const r2 = await a.evaluate(() => ({ x: window.__pc.P.x, y: window.__pc.P.y, did: window.__pc.W.did, attract: window.__pc.ATTRACT })); console.log('os reload', JSON.stringify(r2), 'fresh open showed the title:', t0);
    if (!ok || Math.hypot(r2.x - sp2[0], r2.y - sp2[1]) > 1 || r2.did !== sp2[2]) errs.push('an OS reload mid-shift did not drop you straight back on the street: ' + JSON.stringify(r2));
    await a.goto(U); }
  // a stale snapshot (an hour old) starts the shift as usual
  await a.evaluate(() => { const s = JSON.parse(localStorage.getItem('patrolcity:v1')); s.resume = { did: 0, x: 5.5, y: 5.5, clock: 100, sh: s.shift, u: s.unit, at: Date.now() - 36e5 }; localStorage.setItem('patrolcity:v1', JSON.stringify(s)); });
  await start(); const st = await a.evaluate(() => { const pc = window.__pc; return { x: pc.P.x, y: pc.P.y }; }); if (Math.hypot(st.x - 5.5, st.y - 5.5) < 1) errs.push('an hour-old snapshot was resumed');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
