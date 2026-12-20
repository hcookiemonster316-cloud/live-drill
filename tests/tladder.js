// the truth comes out in steps (rec 125, 2026-12-18): every call type in the first two districts has a ladder, and a
// seeded call played three ways ends at three different rungs: taking it at face value stays at rung 1, asking reaches
// rung 2, asking and then pressing on the gap reaches the secret, and the call ends on what you found out.
const { chromium } = require('playwright'); const C = require('./_calls.js'); const path = require('path');
(async () => {
  const fail = []; const LD = await import(path.join(__dirname, '..', 'academy', 'ladders.js')), FA = await import(path.join(__dirname, '..', 'academy', 'fadata.js'));
  const titles = [0, 1, 2, 3].flatMap((l) => (FA.CALLS[l] || []).map((x) => x[0])); const miss = titles.filter((t) => !LD.LADDERS[t]); if (miss.length) fail.push('no ladder for: ' + miss.join(', '));
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, {}, '&seed=21&calm');
  const ends = {};
  for (const [way, pick] of [['face value', (o) => o.findIndex((t) => /as it is/i.test(t))], ['ask', (o) => o.findIndex((t) => /^Ask where|Look past|Leave it there/i.test(t))], ['press', (o) => o.findIndex((t) => /^Ask where|Look past|whether it.s loaded/i.test(t))]]) {
    await a.evaluate(() => { globalThis.__rungLog = []; });
    const t = await C.open(a, (x) => x.title === 'Unsecured gun reported at a house'); if (!t) { fail.push('no house call dispatched'); break; }
    const r = await C.play(a, { choose: (o) => { const k = pick(o); return k >= 0 ? k : Math.floor(Math.random() * o.length); } });
    const rung = await a.evaluate(() => { const L = globalThis.__rungLog || []; return L.length ? L[L.length - 1][1] : 1; }); const S0 = (LD.LADDERS[t] || {}).sum || [], found = r.log.find((l) => S0.some((x) => x && (l.text || '').indexOf(x.replace(/\.$/, '')) >= 0)); /* what you found, told as narration */
    if (way === 'ask') console.log(r.log.slice(-10).map((l) => (l.who || '') + ': ' + String(l.text || l.stuck || '').slice(0, 90)).join('\n'));
    ends[way] = rung; console.log(way + ': rung ' + rung + ' | ' + (found ? found.text : '(no found-out line)'));
    if (rung >= 2 && !found) fail.push(way + ': reached rung ' + rung + ' but the call never said what you found'); await C.clear(a);
  }
  if (!(ends['face value'] === 1 && ends.ask === 2 && ends.press === 3)) fail.push('paths did not end at rungs 1, 2, 3: ' + JSON.stringify(ends));
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
