// cinematic coverage per minute (item 483, 2026-12-17): the playtest report carries a framed-seconds curve, counting
// seconds in a scene grammar (dialogue camera, story scene, arrival ring) or driving with nothing over the street.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, {}, '&seed=8&calm&playtest');
  await a.waitForTimeout(3000); const t = await C.open(a); await a.waitForTimeout(4000); await C.play(a, {});
  const r = await a.evaluate(() => ({ f: window.__pc.PT.framed(), rep: window.__pc.PT.report() }));
  console.log(JSON.stringify(r.f) + ' | ' + (r.rep.match(/Framed seconds[^\n]*/) || [''])[0]);
  if (!/Framed seconds per minute \(%\): \d/.test(r.rep)) fail.push('no framed-seconds curve in the report'); if (!r.f.length || !(r.f[0] > 0)) fail.push('no framed seconds counted during a call scene');
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
