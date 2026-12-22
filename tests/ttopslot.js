// covers academy/phonehud.js (slot)
// banners and trophies never cover the status cards (polish 4): where the gap between the ID card and the clock is too
// narrow for the card (an iPad mini upright, a 760 px desktop window) it rises from just above the action bar, clear of
// the bar; on a wide desktop it stays in the top gap. Checks the box against the status cards, the bar and the screen.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  for (const [n, w, h, t, low] of [['mini_up', 744, 1133, 1, 1], ['desk_760', 760, 800, 0, 1], ['desk_1440', 1440, 900, 0, 0]]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h }, screen: { width: w, height: h }, isMobile: !!t, hasTouch: !!t })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=9&calm'); await a.evaluate(() => document.querySelectorAll('.lorePop').forEach((x) => x.remove()));
    for (const [k, sel] of [['banner', '#banner:not([hidden]):not(.bow)'], ['trophy', '#trToast.in']]) {
      await a.evaluate((k) => { window.__pc.quietTest[k](); window.__pc.flush(); }, k);
      const ok = await a.waitForSelector(sel, { timeout: 15000 }).then(() => true, () => false); if (!ok) { errs.push(n + ': no ' + k); continue; } await a.waitForTimeout(600);
      const r = await a.evaluate((sel) => { const E = document.querySelector(sel); if (!E) return null; const R = E.getBoundingClientRect(), bar = document.querySelector('.hBot').getBoundingClientRect(); const over = [...document.querySelectorAll('.hTop > *')].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect()).some((q) => Math.min(q.right, R.right) - Math.max(q.left, R.left) > 2 && Math.min(q.bottom, R.bottom) - Math.max(q.top, R.top) > 2); return { top: Math.round(R.top), bottom: Math.round(R.bottom), over, bar: R.bottom > bar.top + 1, off: R.left < 0 || R.right > innerWidth || R.top < 0, low: document.querySelector(sel).classList.contains('bLow') }; }, sel);
      if (!r) { errs.push(n + ' ' + k + ' left before it was measured'); continue; } console.log(n + ' ' + k + ': ' + JSON.stringify(r)); await a.screenshot({ path: 'w_topslot_' + n + '_' + k + '.png' });
      if (r.over) errs.push(n + ' ' + k + ' covers a status card'); if (r.bar) errs.push(n + ' ' + k + ' over the action bar'); if (r.off) errs.push(n + ' ' + k + ' off screen'); if (!!low !== r.low) errs.push(n + ' ' + k + (low ? ' did not drop' : ' dropped on a wide screen'));
      await a.waitForFunction((sel) => !document.querySelector(sel), sel, { timeout: 12000 }).catch(() => {}); }
    await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
