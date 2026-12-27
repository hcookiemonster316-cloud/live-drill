// the long-press ping on a phone (mobile rec 49, phonehud.js + game.js): a still finger shows a ring from 200 ms, the
// ping goes out at 650 ms while the finger is still down, the lift does not ping again, and a finger that moves cancels it;
// a short tap that walks you marks the spot you'll stop at (mobile rec 53)
// covers academy/phonehud.js
const { chromium } = require('playwright');
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { const v = await a.evaluate(fn, arg); if (v) return v; await a.waitForTimeout(250); } return null; };
(async () => { const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&seed=4&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, tutDone: 1, story: { 0: 99 }, stat: { shifts: 6 }, cfg: { rollCall: 'off', callCine: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await poll(a, () => { const pc = window.__pc; pc.closeModal(); if (pc.late && pc.late.unpause) pc.late.unpause(); return !pc.paused && document.getElementById('modal').hidden && document.getElementById('dlg').hidden; }, null, 10000);
  // a held finger: real touch input through the browser (what a phone sends)
  const cdp = await ctx.newCDPSession(a), W0 = 390 * .3, H0 = 664 * .45, touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const st = () => a.evaluate(() => ({ n: (window.__pc.S.stat || {}).pings || 0, ring: !document.querySelector('.lpRing').hidden && document.querySelector('.lpRing').classList.contains('go') }));
  const r = {}; const n0 = (await st()).n; await touch('touchStart', W0, H0); await a.waitForTimeout(100); r.early = (await st()).ring; await a.waitForTimeout(250); const m = await st(); r.ring = m.ring;
  await a.screenshot({ path: 'tlpring.png' }); await a.waitForTimeout(450); const m2 = await st(); r.pinged = m2.n - n0; r.ringAfter = m2.ring; await touch('touchEnd'); await a.waitForTimeout(150); r.afterLift = (await st()).n - n0;
  await a.waitForTimeout(10500); const n1 = (await st()).n; await touch('touchStart', W0, H0); await a.waitForTimeout(300); await touch('touchMove', W0 + 30, H0); await a.waitForTimeout(500); const m3 = await st(); r.moved = m3.n - n1; r.movedRing = m3.ring; await touch('touchEnd');
  // a short tap that walks you somewhere marks the spot you'll stop at (mobile rec 53), as a click does on desktop
  await a.evaluate(() => { window.__goMk = 0; new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains('goMark')) window.__goMk++; }))).observe(document.body, { childList: true }); });
  await a.waitForTimeout(400); await touch('touchStart', 390 * .5, 664 * .62); await a.waitForTimeout(80); await touch('touchEnd'); await a.waitForTimeout(300); r.goMark = await a.evaluate(() => window.__goMk);
  // a second tap on the same spot within 300 ms is the same walk: the route is kept, not restarted (polish19)
  r.rep = await a.evaluate(() => { const pc = window.__pc, P = pc.P, x = Math.round(P.x) + 4.5, y = Math.round(P.y) + .5; P.path = []; pc.goTo(x, y, () => 1); const p1 = P.path; pc.goTo(x, y, () => 2); const same = p1.length > 0 && P.path === p1; P.path = []; return same ? 1 : p1.length ? 0 : -1; });
  // a finger on the call marker takes the call even with someone standing beside it (mobile rec 54)
  const cm = await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(0); for (let i = 0; i < 30 && !pc.curCall; i++) pc.dispatchCall(); const c = pc.curCall; if (!c) return null; pc.holdCalls(999); c.x = Math.round(pc.P.x) + 2.5; c.y = Math.round(pc.P.y) + .5; const cz = pc.citizens; if (cz && cz[0]) { cz[0]._x0 = [cz[0].x, cz[0].y]; cz[0].x = c.x + .25; cz[0].y = c.y; } const ix = (c.x - c.y) * 32, iy = (c.x + c.y) * 16, cam = pc.cam, rc = document.getElementById('view').getBoundingClientRect(); return [rc.left + rc.width / 2 + (ix - cam.x) * cam.z, rc.top + rc.height / 2 + (iy - 20 - cam.y) * cam.z]; });
  if (cm) { await a.waitForTimeout(300); await touch('touchStart', cm[0], cm[1]); await a.waitForTimeout(80); await touch('touchEnd'); await a.waitForTimeout(300); r.callTap = await a.evaluate(() => { const c = window.__pc.curCall; return c ? !!c.accepted : 'gone'; }); } else r.callTap = 'no call';
  console.log(JSON.stringify(r));
  if (r.early) errs.push('the ring showed before 200 ms'); if (!r.ring) errs.push('no ring under a still finger at 320 ms'); if (r.pinged !== 1) errs.push('the ping did not go out while held: ' + r.pinged); if (r.ringAfter) errs.push('the ring stayed after the ping');
  if (!r.goMark) errs.push('a tap to walk did not mark the spot'); if (r.callTap !== true && r.callTap !== 'gone') errs.push('a tap on the call marker did not take the call: ' + r.callTap); if (r.rep === 0) errs.push('a repeat tap within 300 ms restarted the route');
  if (r.afterLift !== 1) errs.push('the lift pinged again: ' + r.afterLift); if (r.moved) errs.push('a finger that moved still pinged'); if (r.movedRing) errs.push('the ring stayed after the finger moved');
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
