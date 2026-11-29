// small deductions and tap the wrong words (interaction recs 41, 35): a deduction offers one right "so..." and one wrong;
// a witness statement in pieces has one that doesn't fit, and tapping it is caught
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&stmt');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  const d = await a.evaluate(() => { const L = window.__pc.late.deduction({ title: 'Noise complaint' }); return { think: L[0][0], n: L[1][1].length, good: L[1][1].filter((o) => o.good).length }; }); console.log('deduction', JSON.stringify(d)); if (d.think !== '@think' || d.n !== 2 || d.good !== 1) errs.push('a deduction is not one detail with one right conclusion');
  await a.evaluate(() => { window.__c = { title: 'Burglary report', where: 'Main St' }; window.__pc.dlg([['castillo', 'Ask her.'], window.__pc.late.statementLine(window.__c, 'castillo')]); });
  for (let i = 0; i < 10 && !(await a.$('.dlgStmt [data-w]')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(250); }
  if (!(await a.$('.dlgStmt [data-w]'))) errs.push('the statement did not show as taps'); else { await a.evaluate(() => { const L = window.__pc.late.statementLine({ title: 'x' }, 'castillo'); const k = L[1].parts.findIndex((p) => p[1]); document.querySelector('.dlgStmt [data-w="' + k + '"]').click(); }); await a.waitForTimeout(300); const c = await a.evaluate(() => window.__c.caught); console.log('caught', c); if (c !== 1) errs.push('tapping the wrong words was not caught'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
