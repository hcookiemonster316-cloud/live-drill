// covers academy/heat.js, academy/playtest.js (speed report), academy/game.js (DRS.kx): mobile 355, a long shift plans
// for heat. A played minute is shortened to 6 s (?heatmin); after "ten minutes" the page adds work to every frame (a
// stand-in for a warm phone), and the watcher must step resolution down one notch once, hold auto-adjust's climb at that
// notch when the work goes away, write the step into the speed report, and never step a second time.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=4&calm&heat&heatmin=6000');
  await a.waitForFunction(() => window.__pc && window.__pc.FJ && window.__pc.DRS, null, { timeout: 20000 });
  // let the base minute pass, then hold the resolution at full so the step has room to show
  await a.waitForFunction(() => window.__pcHeat && window.__pcHeat.base, null, { timeout: 60000 }); console.log('base', JSON.stringify(await a.evaluate(() => window.__pcHeat.base))); await a.evaluate(() => { window.__pc.DRS.k = 1; window.__pc.drsSet(1); });
  const before = await a.evaluate(() => ({ heat: window.__pc.DRS.heat || null, k: window.__pc.DRS.k }));
  if (before.heat) errs.push('stepped before ten minutes: ' + JSON.stringify(before.heat));
  await a.waitForFunction(() => window.__pcHeat.played >= 10.2 * 6000, null, { timeout: 90000 }); // past minute 10 of play
  if (await a.evaluate(() => !!window.__pc.DRS.heat)) errs.push('stepped with no added work');
  await a.evaluate(() => { window.__load = true; const f = () => { if (!window.__load) return; const t = performance.now(); while (performance.now() - t < 30); requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await a.waitForFunction(() => !!window.__pc.DRS.heat, null, { timeout: 60000 }).catch(() => errs.push('no heat step under a heavier frame'));
  const h = await a.evaluate(() => ({ heat: window.__pc.DRS.heat, kx: window.__pc.DRS.kx, lever: window.__pc.DRS.lever }));
  console.log('step', JSON.stringify(h));
  if (h.heat && !(h.heat.to < h.heat.from || h.heat.to === h.heat.from && h.heat.from <= .6)) errs.push('the step did not lower resolution (or hold it at the floor)');
  await a.evaluate(() => { window.__load = false; }); await a.waitForTimeout(9000);
  const after = await a.evaluate(() => { const pc = window.__pc; return { k: pc.DRS.k, kx: pc.DRS.kx, heat: pc.DRS.heat, rep: pc.PT.speedReport().heat, txt: pc.PT.speedText(pc.PT.speedReport()).split('\n').find((l) => /^Heat:/.test(l)) || '' }; });
  console.log('after', JSON.stringify(after));
  if (h.kx && after.k > h.kx + 1e-6) errs.push('auto-adjust climbed past the held notch: ' + after.k + ' > ' + h.kx);
  if (after.heat !== null && h.heat && after.heat.at !== h.heat.at) errs.push('a second heat step');
  if (!after.rep) errs.push('the speed report has no heat line'); if (!/held (one step down|where it was)/.test(after.txt)) errs.push('speed text: ' + after.txt);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
