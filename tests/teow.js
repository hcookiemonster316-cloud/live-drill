// End of Watch plays "End of Watch" (item 7, 2026-12-17): the end of a shift with cutscenes on opens on the car scene
// (the watch log read back, the partner's goodbye) over the "End of Watch" cue, then the report, whose grade lands within
// 150 ms of a beat of that cue. No triangle beeps are left in endOfWatch.
const { chromium } = require('playwright'); const C = require('./_calls.js'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  const src = fs.readFileSync(path.join(__dirname, '..', 'academy', 'game.js'), 'utf8'), body = (src.match(/function endOfWatch1\(\) \{[^]*?\n\}/) || [''])[0]; if (/\[523, 659, 784\]/.test(body)) fail.push('beeps still in endOfWatch'); if (!/moodPlay\('@debrief_1'\)/.test(src)) fail.push('no End of Watch cue');
  await C.boot(a, { sound: true, cfg: { rideWith: 'walsh', sound: true } }, '&seed=6&calm&cuts');
  await a.evaluate(() => { const pc = window.__pc; pc.WL.call({ title: 'Unsecured gun reported at a house', where: 'Palmetto Row', vcn: 'Wendy Zhao' }, { n: 2, right: 2 }); pc.WL.pursuit('term', false, 'Main and Harbor'); pc.closeModal(); pc.endOfWatch(); });
  let car = false, caps = ''; for (let i = 0; i < 120; i++) { const s = await a.evaluate(() => { const c = document.querySelector('.brief.sc .bfCap'); return { car: !!document.querySelector('.brief.sc'), cap: c ? c.textContent : '', rpt: !!document.querySelector('#modal .rpt') }; }); if (s.car) { car = true; if (s.cap && caps.indexOf(s.cap) < 0) caps += ' | ' + s.cap; if (i === 8) await a.screenshot({ path: 'w_eow_car.png' }); } if (s.rpt) break; await a.waitForTimeout(250); }
  if (!car) fail.push('no end-of-watch car scene'); if (!/Called off the pursuit|Palmetto Row/.test(caps)) fail.push('watch log not read back: ' + caps.slice(0, 200));
  await a.waitForFunction(() => globalThis.__eowReveal, null, { timeout: 8000 }).catch(() => fail.push('grade never revealed'));
  await a.waitForTimeout(400); await a.screenshot({ path: 'w_eow_report.png' });
  const bt = await a.evaluate(() => globalThis.__eowBeat); console.log('beat at reveal: ' + JSON.stringify(bt) + ' caps: ' + caps.slice(0, 160));
  if (bt) { const [r, beat] = bt, off = Math.min(r, beat - r); if (off > .15) fail.push('grade reveal ' + Math.round(off * 1000) + ' ms off the beat'); } else fail.push('no cue running at the reveal');
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
