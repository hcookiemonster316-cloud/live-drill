// a pinch on the HUD never zooms the page (mobile rec 277): on a phone (412x915, Android Chrome emulation) a real pinch
// gesture (CDP) over the chips row, the action bar and an open card leaves visualViewport.scale at 1, and a pinch on the
// street still zooms the city's own camera. The spring-back (phonehud.js: a one-frame maximum-scale=1) can only be
// confirmed on an iPhone, where Safari ignores user-scalable=no; here the page must simply never be left zoomed.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.625 }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false } }, '&seed=3&calm'); const c = await ctx.newCDPSession(a);
  const pinch = async (sel, k) => { const at = await a.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel); if (!at) return null;
    await c.send('Input.synthesizePinchGesture', { x: at[0], y: at[1], scaleFactor: k || 2.5, relativeSpeed: 800, gestureSourceType: 'touch' }); await a.waitForTimeout(700); return a.evaluate(() => visualViewport.scale); };
  for (const sel of ['#hChips', '.hBot', '#hTop, .hTop, #hud']) { const s = await pinch(sel); console.log('pinch over ' + sel + ': page scale ' + s); if (s != null && Math.abs(s - 1) > .01) errs.push('a pinch over ' + sel + ' left the page at scale ' + s); }
  await a.evaluate(() => window.__pc.motorPool()); await a.waitForTimeout(500); { const s = await pinch('#modal .feCard, #modal > *'); console.log('pinch over a card: page scale ' + s); if (s != null && Math.abs(s - 1) > .01) errs.push('a pinch over a card left the page at scale ' + s); } await a.evaluate(() => window.__pc.closeModal());
  const z0 = await a.evaluate(() => { const pc = window.__pc; pc.S.zoom = .9; pc.cam.zUser = .9; pc.cam.z = .9; return .9; }); await a.waitForTimeout(300); await c.send('Input.synthesizePinchGesture', { x: 206, y: 480, scaleFactor: 1.8, relativeSpeed: 800, gestureSourceType: 'touch' }); await a.waitForTimeout(700); const z1 = await a.evaluate(() => [window.__pc.cam.z, visualViewport.scale]);
  console.log('pinch on the street: camera ' + z0.toFixed(2) + ' -> ' + z1[0].toFixed(2) + ', page ' + z1[1]); if (Math.abs(z1[1] - 1) > .01) errs.push('a pinch on the street zoomed the page'); if (!(z1[0] > z0 + .05)) errs.push('a pinch on the street did not zoom the city');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
