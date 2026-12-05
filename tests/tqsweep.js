// the three-question rule, swept (PLAN100 item 52): plays a run of calls through to the end, picking the first option at
// every choice, and fails if any interaction asked more than three questions (dialogue() records them in __pc.QOVER)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=29';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 1500, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  let played = 0;
  for (let k = 0; k < 6; k++) {
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); if (pc.curCall) pc.dropCall(); pc.dispatchCall(); });
    await a.waitForTimeout(400); const ok = await a.evaluate(() => { const pc = window.__pc; if (!pc.curCall) return false; pc.openCall(); return true; }); if (!ok) continue; played++;
    for (let i = 0; i < 80; i++) { await a.waitForTimeout(250); const st = await a.evaluate(() => { const d = document.getElementById('dlg'), m = document.getElementById('modal'); if (d && !d.hidden) { const o = d.querySelector('.dlgOpts button:not(.dlgQuiet)'); if (o) { o.click(); return 'opt'; } d.click(); return 'line'; } if (m && !m.hidden) { const bt = m.querySelector('#mDone, .qAct button, button'); if (bt) bt.click(); return 'modal'; } return 'none'; }); if (st === 'none' && i > 6) break; }
  }
  const q = await a.evaluate(() => window.__pc.QOVER || []); console.log('calls played:', played, '· over three questions:', JSON.stringify(q));
  if (played < 3) errs.push('fewer than three calls played'); if (q.length) errs.push(q.length + ' interactions asked more than three questions');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
