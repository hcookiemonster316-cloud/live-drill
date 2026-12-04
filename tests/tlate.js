// after the story (PLAN100 item 21): from Vice President up, the goals "within reach" include the late-career work
// (the sergeant's board, cold cases, special nights), they come first once no case or chapter is in progress, and the
// report's panel says what the last thirty ranks are for
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=5';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 6200, calls: 300, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99, 1: 99, 2: 99, 3: 99, 4: 99 }, sgt: { runs: 3, good: 2, bad: 1, caught: 0, last: -1 }, stat: { invCold: 1 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.REACH, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const R = window.__pc.REACH; const c = R.candidates().filter((g) => g.late).map((g) => g.k + ' ' + g.sub); const top = R.top(3).map((g) => g.k); const h = R.reportHtml(); return { c, top, head: (/<h4>([^<]*)<\/h4>/.exec(h) || [])[1] || '' }; });
  console.log(JSON.stringify(r));
  if (!r.c.some((x) => /^late:sgt .*3 of 5/.test(x))) errs.push('no sergeant\'s board goal with its count');
  if (!r.c.some((x) => /^late:cold 1 closed/.test(x))) errs.push('no cold case goal');
  if (!r.top.some((k) => /^late:/.test(k))) errs.push('late goals do not reach the top three with no case in progress');
  if (!/Within reach|After the story/.test(r.head)) errs.push('no reach panel heading');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
