// dialogue plan item 17: a regular remembers what you asked them; asking the same thing again gets a "you asked me that"
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } }))); await a.reload(); await a.waitForFunction(() => window.__pc && window.__pc.late && window.__pc.late.TOP, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const T = window.__pc.late.TOP, tp = { k: 'person', label: 'Ruth Abernathy', n: { id: 'ruth', name: 'Ruth Abernathy' } }; const one = T.answer(tp, 'gus', 'Gus'), two = T.answer(tp, 'gus', 'Gus'), other = T.answer(tp, 'bea', 'Bea'), ped = T.answer(tp, null, null), ped2 = T.answer(tp, null, null); return { one, two, other, ped, ped2 }; });
  console.log(JSON.stringify(r)); const bad = []; if (/asked me that|Again\?|Didn't we|checking if my story/.test(r.one)) bad.push('first ask got the repeat'); if (!/asked me that|Again\?|Didn't we|checking if my story/.test(r.two)) bad.push('second ask not noticed'); if (/asked me that/.test(r.other)) bad.push('another regular thought they were asked');
  if (/asked me that|Again\?/.test(r.ped2)) bad.push('passer-by remembered');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
