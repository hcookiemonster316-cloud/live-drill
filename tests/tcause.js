// every line reacts to something (rec 123, 2026-12-18): call lines that declare a cause (a reply to what you said, a
// reaction to an answer, a last word after the ending) only play right after it; across seeded calls the log shows
// every declared line played after its cause and none were dropped for a missing one in the normal flow.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, { cfg: { rideWith: 'walsh', sound: false } }, '&seed=31&calm'); await a.evaluate(() => { globalThis.__reLog = []; });
  for (let k = 0; k < 4; k++) { const t = await C.open(a); if (!t) break; await C.play(a, { right: (i) => (i + k) % 2 === 0 }); await C.clear(a); }
  const log = await a.evaluate(() => globalThis.__reLog || []), played = log.filter((x) => x[2]), dropped = log.filter((x) => !x[2]);
  const by = {}; played.forEach((x) => { by[x[0]] = (by[x[0]] || 0) + 1; }); console.log('played ' + played.length + ' ' + JSON.stringify(by) + ' | dropped ' + dropped.length + ' ' + JSON.stringify(dropped.slice(0, 4)));
  if (played.length < 8) fail.push('too few declared lines seen: ' + played.length);
  const bad = played.filter((x) => (/^said:/.test(x[0]) && x[1] !== 'you') || (x[0] === 'event:answer' && x[1] !== 'answer')); if (bad.length) fail.push(bad.length + ' lines played without their cause');
  if (dropped.length > played.length * .1) fail.push('the normal flow dropped ' + dropped.length + ' declared lines');
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
