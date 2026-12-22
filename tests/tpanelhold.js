// toasts don't draw over an open full panel (story shot cold_casefile, 412x915): a trophy or banner that is up when the
// case file (or any card, the menu pages, the map) opens steps back and comes back after it closes; one that arrives
// while a panel is open waits for it to close.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false } }, '&seed=6&calm');
  const vis = (id) => a.evaluate((id) => { const e = document.getElementById(id); return !!e && !e.hidden && e.getClientRects().length > 0; }, id);
  // up first, then the panel opens
  await a.evaluate(() => window.__pc.quietTest.trophy()); await a.waitForFunction(() => !document.getElementById('trToast').hidden, null, { timeout: 8000 }).catch(() => errs.push('the trophy never came up'));
  await a.evaluate(() => window.__pc.openModal('<h2>Case file</h2><p>Open questions.</p><button type="button" id="mClose">Close</button>')); await a.waitForTimeout(300);
  const over = await vis('trToast'); console.log('trophy over the open case file: ' + over); if (over) errs.push('the trophy stayed over the open panel');
  await a.screenshot({ path: 'w_panelhold_open.png' });
  // a banner that arrives while it's open waits
  await a.evaluate(() => window.__pc.quietTest.banner('Test banner', 'while a panel is open')); await a.waitForTimeout(1500); const bOver = await vis('banner'); console.log('banner while open: ' + bOver); if (bOver) errs.push('a banner drew over the open panel');
  await a.evaluate(() => window.__pc.closeModal());
  const back = await a.waitForFunction(() => !document.getElementById('trToast').hidden || !document.getElementById('banner').hidden, null, { timeout: 15000 }).then(() => true).catch(() => false); console.log('came back after close: ' + back); if (!back) errs.push('the held trophy and banner never came back');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
