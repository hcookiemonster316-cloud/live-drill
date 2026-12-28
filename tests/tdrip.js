// the drip after the paperwork (polish30): the third debrief of a first shift let about ten things land inside 40 s (the
// rank line, the menu banner, a Learned chip, the level and Explorer banners, Top off, the season's opener). From the
// moment a clear's paperwork closes, pacing.js holds anything new for a settle, then lets banners, chips and beats out
// one at a time, each only once the screen has held no prompt for a breath. Checked by conditions, sampled every frame.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, {}, '&quiet&seed=8&calm');
  if (!(await a.evaluate(() => !!(window.__pc.PACE && window.__pc.PACE.laneBusy)))) { console.log('ERRORS pacing.js has no drip lane'); await b.close(); process.exit(1); }
  await a.evaluate(() => { const pc = window.__pc; if (pc.holdCalls) pc.holdCalls(999); if (pc.dropCall) pc.dropCall(); }); /* a call card would hold the lane; dispatch is under test in tdisphold */
  await a.waitForFunction(() => window.__pc.free && !window.__pc.PACE.full(), null, { timeout: 60000, polling: 'raf' }).catch(() => errs.push('the street never came free'));
  if (await a.evaluate(() => window.__pc.PACE.drip)) errs.push('dripping before any call cleared');
  await a.evaluate(() => { window.__pc.PACE.onCallDone(); window.__pc.openModal('<div class="dbf"><b>ROUTINE · CALL CLEARED</b></div>'); });
  for (let i = 0; i < 20; i++) await a.evaluate(() => new Promise((ok) => requestAnimationFrame(ok)));
  // the pile, all at once, the moment the debrief closes
  await a.evaluate(() => { const p = window.__pc; p.closeModal(); window.__dr = { log: [], max: 0, t0: performance.now() };
    p.quietTest.banner('Drip test one', 'first'); p.quietTest.banner('Drip test two', 'second'); p.late.ackChip('Drip chip', () => {}); p.PACE.beat(() => p.quietTest.banner('Drip test three', 'third'), { key: 'dripT', any: true });
    const vis = (e) => e && !e.hidden && e.getClientRects().length && getComputedStyle(e).opacity > .3;
    const f = () => { const D = window.__dr, n = performance.now() - D.t0, bn = document.getElementById('banner'), ch = [...document.querySelectorAll('.ackChip:not(.sent)')].find((x) => vis(x) && /Drip chip/.test(x.innerText));
      const up = []; if (vis(bn) && /Drip test/.test(bn.innerText)) up.push(bn.innerText.match(/Drip test \w+/)[0]); if (ch) up.push('chip'); D.max = Math.max(D.max, up.length);
      for (const k of up) if (!D.log.some((x) => x[0] === k)) D.log.push([k, Math.round(n)]); if (D.log.length < 4 && n < 120000) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const done = await a.waitForFunction(() => window.__dr.log.length >= 4, null, { timeout: 150000, polling: 1000 }).then(() => true).catch(() => false);
  const D = await a.evaluate(() => window.__dr); console.log('shown (ms after the close):', JSON.stringify(D.log), 'most at once', D.max);
  if (!done) errs.push('not everything came out of the drip: ' + JSON.stringify(D.log));
  if (D.max > 1) errs.push(D.max + ' of the pile on screen at once');
  if (D.log.length && D.log[0][1] < 5000) errs.push('the first thing came ' + D.log[0][1] + ' ms after the debrief (settle is 6 s)');
  for (let i = 1; i < D.log.length; i++) if (D.log[i][1] - D.log[i - 1][1] < 4000) errs.push(D.log[i][0] + ' only ' + (D.log[i][1] - D.log[i - 1][1]) + ' ms after ' + D.log[i - 1][0]);
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); })();
