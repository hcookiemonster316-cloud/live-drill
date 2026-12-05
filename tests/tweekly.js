// weekly goals (PLAN100 item 29): the district's weekly goal counts calls per real calendar week and district, and the
// academy's class standing counts this week's RP; both start over on a new week key
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=32';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, week: { k: '2001w1', rp: 999, f: 9, w: 9 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.COOP, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S; pc.COOP.dgAdd(); pc.COOP.dgAdd(); const k = Object.keys(S.dg || {}).find((x) => /w\d+:0$/.test(x)); pc.ACAD.weekAdd('rp', 25); return { k, n: k ? S.dg[k] : 0, week: S.week }; });
  console.log(JSON.stringify(r));
  if (!r.k || r.n !== 2) errs.push('the district goal did not count two calls under this week and district'); if (!r.week || r.week.k === '2001w1' || !(r.week.rp >= 25 && r.week.rp < 999)) errs.push('last week\'s class standing did not start over');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
