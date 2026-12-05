// evidence photos, premise history, the route line (interaction recs 15, 36, 75): a wide, a mid and a scaled close-up
// make three prints; the wrong lens for a slot asks for a retake; running the address finds the prior call there; the
// route line rides the draw list while driving
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // photos: a close lens on the wide slot is a retake; then wide, mid, close with a scale
  await a.evaluate(() => { window.__r = 'unset'; window.__ph = window.__pc.late.PHOTOS.open({ where: 'the back door', sign: 'Corner Market' }, (r) => { window.__r = r; }); }); await a.waitForSelector('.photoG.in');
  const say = () => a.evaluate(() => document.querySelector('.phOut').textContent);
  await a.evaluate(() => { window.__ph.set({ L: 2 }); window.__ph.shoot(); }); const s0 = await say(); if (!/too tight/i.test(s0)) errs.push('a close lens on the wide shot was not caught: ' + s0);
  await a.evaluate(() => { window.__ph.set({ L: 0, cx: 1080, cy: 450 }); window.__ph.shoot(); }); const s1 = await say(); if (!/Good wide/.test(s1)) errs.push('the wide shot did not pass: ' + s1);
  await a.evaluate(() => { window.__ph.set({ L: 1, cx: 1350, cy: 520 }); window.__ph.shoot(); }); const s2 = await say(); if (!/Good mid/.test(s2)) errs.push('the mid shot did not pass: ' + s2);
  await a.evaluate(() => { const m = window.__ph.mark; window.__ph.set({ L: 2, cx: m.x, cy: m.y }); window.__ph.shoot(); }); const s3 = await say(); if (!/No scale/.test(s3)) errs.push('a close-up without a scale passed: ' + s3);
  await a.evaluate(() => { const m = window.__ph.mark; window.__ph.set({ L: 2, cx: m.x, cy: m.y, scale: { x: m.x - 50, y: m.y + 25 } }); }); await a.waitForTimeout(100);
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  await a.evaluate(() => window.__ph.shoot()); await a.waitForSelector('.phDone'); const prints = await a.evaluate(() => document.querySelectorAll('.phStrip figure.ok').length); await a.click('.phDone'); await a.waitForTimeout(400);
  const r = await a.evaluate(() => window.__r); console.log('photos', r, 'prints', prints); if (r !== 3) errs.push('three good shots did not score three (' + r + ')'); if (prints !== 3) errs.push('the strip did not hold three prints (' + prints + ')');
  // Escape walks away
  await a.evaluate(() => { window.__r = 'unset'; window.__pc.late.PHOTOS.open({}, (r) => { window.__r = r; }); }); await a.waitForSelector('.photoG.in'); await a.keyboard.press('Escape'); await a.waitForTimeout(400); if (await a.evaluate(() => window.__r) !== null || await a.$('.photoG')) errs.push('Escape did not leave the camera');
  // premise history: a prior call at this spot comes back on the run
  const pr = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, W = pc.W, sh = pc.MEM.shiftNo; for (let k = 0; k < 8 && !pc.call; k++) { pc.closeModal(); pc.dispatchCall(); if (!pc.call) await new Promise((ok) => setTimeout(ok, 400)); } /* a call can be held back for a moment by whatever else is on screen */ const c = pc.call; if (!c) return 'no call'; S.callSpots = S.callSpots || {}; (S.callSpots[W.did] = S.callSpots[W.did] || []).push([Math.round(c.x), Math.round(c.y), sh - 1, 'Noise complaint', c.where]); c.accepted = true; pc.late.premRun(c); for (let i = 0; i < 50 && !Array.isArray(c.premH); i++) await new Promise((r) => setTimeout(r, 100)); /* a loaded machine runs the timer late */ return [Array.isArray(c.premH) ? c.premH.length : c.premH, (document.querySelector('.ccPrem') || {}).textContent, pc.call === c, document.getElementById('callCard').innerHTML.slice(0, 300)]; });
  console.log('premise', JSON.stringify(pr)); if (!Array.isArray(pr) || pr[0] < 1) errs.push('the premise run did not find the prior call'); else if (pr[2] && !/Noise complaint \(last shift\)/.test(pr[1] || '')) errs.push('the card did not show the prior call');
  // the route line is in the draw list while driving a route
  const rt = await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); pc.dropCall(); pc.P.inCar = true; const c = { x: pc.P.x + 12, y: pc.P.y + 8 }; pc.goTo(Math.round(pc.P.x + 14), Math.round(pc.P.y + 10), () => {}); for (let i = 0; i < 30 && !pc.P.path.some((p) => p.s); i++) { document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); const d = document.getElementById('dlg'); if (!d.hidden) d.click(); await new Promise((r) => setTimeout(r, 100)); } return [pc.P.path.length, !!pc.late.ROUTE, pc.P.path.some((p) => p.s)]; });
  console.log('route', JSON.stringify(rt)); if (Array.isArray(rt) && rt[0] > 1 && !rt[2]) errs.push('the route line was not drawn (no cached screen points)');
  if (process.env.SHOT2) await a.screenshot({ path: process.env.SHOT2 });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
