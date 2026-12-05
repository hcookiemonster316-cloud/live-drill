// street life by the hour (PLAN100 item 80): a night shift has fewer people out than a day shift in the same district
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  async function count(shift) { const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); a.on('pageerror', (e) => errs.push(e.message)); const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=33';
    await a.goto(U); await a.evaluate((shift) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift, unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })), shift);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.peds, null, { timeout: 30000 });
    const n = await a.evaluate(() => window.__pc.peds.length); await a.close(); return n; }
  const day = await count('day'), night = await count('night'); console.log('people out: day', day, '· night', night);
  if (!(night < day)) errs.push('night has as many people out as day');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
