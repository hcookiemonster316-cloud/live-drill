// clean-call streaks (PLAN100 item 7): clean calls count up on the HUD, milestones at 3, 5 and 10 (RP at 5 and 10),
// the best run is kept, and a call that isn't clean ends the run with a gentle line, never a sting
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=19';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S, x0 = S.xp; for (let i = 0; i < 5; i++) pc.streakAfter(true); const h = document.getElementById('hStreak'); const mid = { n: S.callStreak, best: S.bestStreak, hud: h && !h.hidden ? h.textContent : '', rp: S.xp - x0 };
    pc.streakAfter(false); return { mid, after: S.callStreak, best: S.bestStreak, hidden: h ? h.hidden : null }; });
  console.log(JSON.stringify(r));
  if (r.mid.n !== 5 || !/5/.test(r.mid.hud)) errs.push('five clean calls did not show 5 on the HUD'); if (!(r.mid.rp >= 15)) errs.push('no RP at five'); if (r.after !== 0 || r.best !== 5 || !r.hidden) errs.push('a call that was not clean did not end the run, or the best run was lost');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
