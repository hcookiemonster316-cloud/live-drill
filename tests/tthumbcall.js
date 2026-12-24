// covers academy/keydrive.js (the thumb pad)
// drive me to the call (polish 4): on a 412x915 phone with the thumb pad on, in the car on the street, a "To call" pill
// shows over the turn arrows only while a call is on the card; pressing it answers the card (the call is accepted) and
// the route drives the car toward the call (lit, "En route"); gas then takes the wheel back and the pill goes dark.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, drivePad: true, callCine: false } }, '&seed=34&calm');
  await a.evaluate(() => { window.__pc.VAR.wantPair = () => false; }); /* "two calls holding" (a 22% roll per dispatch) opens a talk that hides the pad: its own tests cover it */
  await a.evaluate(() => { const pc = window.__pc, c = pc.late.pcar; pc.P.x = c.x; pc.P.y = c.y; pc.P.path.length = 0; pc.dropCall(); pc.holdCalls(9999); }); await a.evaluate(() => document.getElementById('bCar') && document.getElementById('bCar').click()); await a.waitForFunction(() => window.__pc.P.inCar, null, { timeout: 6000 }).catch(() => errs.push('could not get in the car')); await C.clear(a);
  await a.waitForFunction(() => { const t = document.getElementById('thumbPad'); return t && !t.hidden; }, null, { timeout: 4000 }).catch(() => errs.push('the pad did not show'));
  const pill = () => a.evaluate(() => { const e = document.querySelector('#thumbPad .tpCall'); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(), o = [...document.querySelectorAll('#thumbPad .tpL button, #thumbPad .tpR button, .hBot')].map((x) => x.getBoundingClientRect()).some((q) => Math.min(q.right, r.right) - Math.max(q.left, r.left) > 1 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 1); return { w: Math.round(r.width), h: Math.round(r.height), on: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, over: o, lit: e.classList.contains('lit'), t: e.innerText }; });
  if (await pill()) errs.push('the pill shows with no call');
  await a.evaluate(() => { const pc = window.__pc; for (let k = 0; k < 40; k++) { pc.dispatchCall(); const c = pc.curCall; if (c && !c.pursuit && Math.hypot(c.x - pc.P.x, c.y - pc.P.y) > 12) break; pc.dropCall(); } pc.holdCalls(9999); });
  await a.waitForFunction(() => { const e = document.querySelector('#thumbPad .tpCall'); return e && !e.hidden; }, null, { timeout: 3000 }).catch(() => errs.push('the pill did not show for a call'));
  await a.waitForFunction(() => !document.body.classList.contains('introOn'), null, { timeout: 12000 }).catch(() => errs.push('the call intro never ended')); await a.waitForTimeout(400);
  const p1 = await pill(); console.log('pill: ' + JSON.stringify(p1)); if (p1) { if (p1.w < 64 || p1.h < 48) errs.push('pill is ' + p1.w + 'x' + p1.h); if (!p1.on) errs.push('pill off screen'); if (p1.over) errs.push('pill overlaps the pad or the bar'); }
  await a.screenshot({ path: 'w_thumbcall.png' });
  const d0 = await a.evaluate(() => { const pc = window.__pc, c = pc.curCall; return Math.hypot(c.x - pc.P.x, c.y - pc.P.y); });
  const r = await a.evaluate(() => { const e = document.querySelector('#thumbPad .tpCall').getBoundingClientRect(); return [e.left + e.width / 2, e.top + e.height / 2]; }); const cdp = await a.context().newCDPSession(a);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r[0], y: r[1] }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await a.waitForTimeout(2500); const st = await a.evaluate(() => { const pc = window.__pc, c = pc.curCall; return { acc: !!(c && c.accepted), d: c ? Math.hypot(c.x - pc.P.x, c.y - pc.P.y) : -1, path: pc.P.path.length, kd: pc.KD.drive }; }); const p2 = await pill();
  console.log('after: ' + JSON.stringify(st) + ' ' + JSON.stringify(p2) + ' from ' + d0.toFixed(1)); await a.screenshot({ path: 'w_thumbcall_route.png' });
  if (!st.acc) errs.push('the call was not accepted'); if (!(st.path > 0 || st.d < d0 - 1)) errs.push('the route did not drive'); if (st.kd) errs.push('the keys still had the wheel'); if (!p2 || !p2.lit || !/en route/i.test(p2.t)) errs.push('the pill is not lit en route');
  const g = await a.evaluate(() => { const e = document.querySelector('#thumbPad [data-p="g"]').getBoundingClientRect(); return [e.left + e.width / 2, e.top + e.height / 2]; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: g[0], y: g[1] }] }); await a.waitForTimeout(500); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await a.waitForTimeout(400);
  const p3 = await pill(), kd = await a.evaluate(() => window.__pc.KD.drive); if (!kd) errs.push('gas did not take the wheel back'); if (p3 && p3.lit) errs.push('the pill stayed lit after gas');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
