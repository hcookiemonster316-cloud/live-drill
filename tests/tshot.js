// shot and reverse shot in the live city (item 21, 2026-12-17): during a call scene the camera moves toward whoever is
// speaking on most changes of speaker (logged by the dialogue camera), and never while a choice is open.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, { cfg: { rideWith: 'walsh', sound: false } }, '&seed=9&calm');
  let changes = 0, shots = 0;
  for (let k = 0; k < 3; k++) { await a.evaluate(() => { globalThis.__shotLog = []; }); const t = await C.open(a); if (!t) { fail.push('no call'); break; }
    const r = await C.play(a); let last = null; r.log.forEach((l) => { const w = l.who; if (!w || w === 'narr' || /radio/i.test(l.text || '') || l.q) return; if (w !== last) { changes++; last = w; } });
    shots += await a.evaluate(() => (globalThis.__shotLog || []).length); await C.clear(a); }
  const moves = await a.evaluate(() => globalThis.__shotLog || []); console.log('speaker changes ' + changes + ', camera moves ' + shots);
  if (!changes) fail.push('no speaker changes seen'); else if (shots < changes * .8) fail.push('camera moved on ' + shots + ' of ' + changes + ' speaker changes');
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
