// the call journal (PLAN100 item 20): each shift's best moment is kept for good (the thirty that mattered most), and
// the watch journal's "Moments to remember" shows the ten best with where, when and what happened
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=21';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.WL, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const WL = window.__pc.WL, S = window.__pc.S; for (let i = 0; i < 70; i++) { WL.start(); WL.add(i === 3 ? 'court' : 'call', 'Thing ' + i + '.', 'Moment ' + i); WL.close({ sh: i, shift: 'Day', district: 'Central', grade: 'B' }); }
    const h = WL.screen((x) => String(x), { partners: [] }); return { n: (S.moments || []).length, j: S.journal.length, hasOld: /Moment 3\b/.test(h), items: (h.match(/<li>/g) || []).length }; });
  console.log(JSON.stringify(r));
  if (r.n !== 30) errs.push('the kept moments are not capped at thirty: ' + r.n); if (!r.hasOld) errs.push('the court moment from shift 4 fell off after the log rolled over'); if (r.j !== 60) errs.push('the shift log cap changed');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
