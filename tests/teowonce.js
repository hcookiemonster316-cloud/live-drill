// end of watch runs once a shift (polish30): Polish29's 60-minute bot closed the shift report from code, and every close
// re-ran end of watch and counted another shift (73 in one). Now the shift is counted once, a report closed from code
// comes back as it was (its Next button still works), and Next starts the next shift. Conditions, waited by frames.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false } }, '&seed=8&calm');
  const sh0 = await a.evaluate(() => ((window.__pc.S.stat || {}).shifts) || 0);
  await a.waitForFunction(() => window.__pc.W && window.__pc.clock > 2, null, { timeout: 30000, polling: 'raf' }).catch(() => errs.push('the shift clock never ran')); await a.evaluate(() => { const pc = window.__pc; if (pc.holdCalls) pc.holdCalls(999); if (pc.dropCall) pc.dropCall(); pc.closeModal(); pc.setClock(725); });
  const rpt = () => a.waitForFunction(() => !!document.querySelector('#modal:not([hidden]) #eNext'), null, { timeout: 30000, polling: 'raf' }).then(() => true).catch(() => false);
  if (!(await rpt())) errs.push('no shift report at the end of the shift');
  for (let k = 0; k < 3; k++) { await a.evaluate(() => window.__pc.closeModal()); if (!(await rpt())) { errs.push('the report did not come back after close ' + (k + 1)); break; } }
  const sh1 = await a.evaluate(() => ((window.__pc.S.stat || {}).shifts) || 0); console.log('shifts', sh0, '->', sh1);
  if (sh1 !== sh0 + 1) errs.push('shifts went ' + sh0 + ' -> ' + sh1 + ' (want +1)');
  await a.evaluate(() => document.getElementById('eNext').click());
  const next = await a.waitForFunction(() => window.__pc.clock < 100 && !document.querySelector('#modal:not([hidden]) #eNext'), null, { timeout: 30000, polling: 'raf' }).then(() => true).catch(() => false);
  if (!next) errs.push('Next on the brought-back report did not start the next shift');
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
