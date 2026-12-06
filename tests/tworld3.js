// the academy's own week (PLANWORLD 25, 28, 35, 37, 39): weekdays and weekends, payday and rent day, the midterm on day
// 10, a look back at the week on Fridays, and a quieter last two days before the exam
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=23';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 }, cal: { day: 5 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.TT, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, T = pc.TT(), S = pc.S, o = {};
    o.mon = T.wd(1); o.sat = T.weekend(6) && !T.weekend(5); o.pay = T.payday(1) && T.payday(15) && !T.payday(7); o.mid = T.midterm(10);
    S.cal.day = 6; o.market = T.allow('market') && !T.allow('rush'); o.wkTraffic = T.traffic() < 1 && T.people() > 1;
    S.cal.day = 5; o.week = /The week/.test(T.weekHTML(['3 people helped'])); o.endHtml = /The week/.test(pc.WV().emit('end').join(''));
    S.cal.day = 10; o.midLine = /Midterm/.test(T.rollLine() || '');
    { const f1 = pc.front({ on: -1, off: 1e9, st: 0 }), f2 = pc.front({ on: -1, off: -1, st: 1 }); o.front = [f1.rain, f2.rain]; }
    S.cal.day = 2; o.rush = pc.CLOCK.now(0, 7).some((r) => r[2] === 'rush'); S.cal.day = 6; o.noRush = !pc.CLOCK.now(0, 7).some((r) => r[2] === 'rush') && pc.CLOCK.now(0, 9).some((r) => r[2] === 'market');
    { const m = pc.EVT; o.wx = m && m.weather && typeof m.weather().label === 'string'; o.ev = !!(m && m.ev && m.ev.name); }
    S.cal.day = 19; o.quiet = T.pace() > 1; { const W0 = { did: 0, lots: pc.W.lots, props: [], walkable: () => true }; pc.termDress(W0); o.flags = W0.props.filter((p) => p.grad).length; } S.cal.day = 5; return o; });
  console.log(JSON.stringify(r));
  if (r.mon !== 'Monday' || !r.sat) errs.push('the academy week is off');
  if (!r.pay) errs.push('no payday on the 1st and the 15th');
  if (!r.market || !r.wkTraffic) errs.push('weekends feel like weekdays');
  if (!r.week || !r.endHtml) errs.push('no look back at the week on a Friday');
  if (!r.mid || !r.midLine) errs.push('no midterm on day 10');
  if (!(r.flags >= 2)) errs.push('no graduation flags outside HQ in the last days: ' + r.flags);
  if (!(r.front && r.front[0] === true && r.front[1] === false)) errs.push('rain did not come in and clear as a front: ' + JSON.stringify(r.front));
  if (!r.rush || !r.noRush) errs.push('the rush hour and the market do not follow the weekday: ' + [r.rush, r.noRush]);
  if (!r.wx || !r.ev) errs.push('no weather or event of the week');
  if (!r.quiet) errs.push('the last days before the exam are not quieter');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
