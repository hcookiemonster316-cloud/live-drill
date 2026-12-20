// what the call is about is what the scene is about (items 83 and 292, 2026-12-17): range and academy calls play with no
// street business (traffic, plates, a walk-around, a kitchen towel), and call questions never say "the chapter".
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, {}, '&seed=12&calm');
  const OFF = /\btraffic\b|every driver|run the plate|walk-?around|sat all shift|dish towel/i; let n = 0, qn = 0;
  for (let k = 0; k < 3; k++) { const t = await C.open(a, (x) => x.kind === 'hq' || /\brange\b|on the line|\blane (two|four|\d)\b|qualification|armory/i.test(x.title + ' ' + x.text)); if (!t) { console.log('no range call'); break; } n++;
    const r = await C.play(a, {}); r.log.forEach((l) => { if (OFF.test(l.text || '') && !l.q) fail.push(t + ': off-setting line: ' + l.text.slice(0, 80)); (l.ch || []).forEach((o) => { if (OFF.test(o)) fail.push(t + ': off-setting option: ' + o.slice(0, 60)); }); if (l.q) { qn++; if (/\bchapter\b/.test(l.text) && !/chapter of Florida law|Chapter \d/.test(l.text)) fail.push('chapter in a call question: ' + l.text.slice(0, 80)); } }); await C.clear(a); }
  console.log(n + ' range calls, ' + qn + ' questions'); if (!n) fail.push('no range call dispatched');
  console.log(fail.length ? 'ERRORS ' + fail.slice(0, 6).join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
