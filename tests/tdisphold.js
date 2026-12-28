// dispatch waits for the paperwork (polish29): Polish28's first-hour run had the next call's radio line and CAD card
// arrive the moment the first debrief opened. From a cleared call, pacing.js's dispHold() holds dispatch while the
// report, the beat card or the debrief is up, then gives a breath once the last one closes, then lets go. A clear with
// no debrief lets go on its own, and the breath ends (conditions, waited by frames).
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, {}, '&quiet&seed=8&calm');
  const has = await a.evaluate(() => !!(window.__pc.PACE && window.__pc.PACE.dispHold));
  if (!has) { console.log('ERRORS pacing.js has no dispHold'); await b.close(); process.exit(1); }
  const h = () => a.evaluate(() => window.__pc.PACE.dispHold());
  if (await h()) errs.push('dispatch held with no call cleared');
  await a.evaluate(() => { document.querySelectorAll('#modal:not([hidden]), #dlg:not([hidden])').forEach(() => window.__pc.closeModal && window.__pc.closeModal()); window.__pc.PACE.onCallDone(); });
  if (!(await h())) errs.push('no hold between the clear and the debrief');
  await a.evaluate(() => window.__pc.openModal('<div class="dbf"><b>ROUTINE · CALL CLEARED</b></div>'));
  for (let i = 0; i < 20; i++) await a.evaluate(() => new Promise((ok) => requestAnimationFrame(ok)));
  if ((await h()) !== 2) errs.push('no hold while the debrief is up');
  await a.evaluate(() => window.__pc.closeModal());
  const br = await h(); if (!(br > 0)) errs.push('no breath right after the debrief closed'); console.log('breath after the close', br, 's');
  const off = await a.waitForFunction(() => !window.__pc.PACE.dispHold(), null, { timeout: 20000, polling: 'raf' }).then(() => true).catch(() => false);
  if (!off) errs.push('the hold never let go after the breath');
  if (await a.evaluate(() => window.__pc.PACE.dq)) errs.push('the hold state was not cleared');
  // an open journal later in the shift does not hold calls (the hold is only for the cleared call's paperwork)
  await a.evaluate(() => window.__pc.openModal('<div>Journal</div>')); if (await h()) errs.push('a later card held dispatch'); await a.evaluate(() => window.__pc.closeModal());
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); })();
