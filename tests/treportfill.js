// reports as fill-in sentences (interaction rec 5): one sentence, three blanks, a word bank; the right words lock the
// report with a stamp and score 10; a wrong word is struck and corrected
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  const run = (wrong) => a.evaluate(async (wrong) => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); let row = null; const c = { title: 'Noise complaint', where: 'Founders Plaza', t0: 0 }; pc.PREM.report(c, (r) => { row = r; });
    const w = (ms) => new Promise((r) => setTimeout(r, ms)); await w(200); const hrs = [...document.querySelectorAll('.rfBank button')].map((x) => x.textContent).filter((t) => /hrs$/.test(t)), right = hrs.find((t) => /^06/.test(t)) || hrs[0], bad = hrs.find((t) => t !== right);
    for (const want of [wrong ? bad : right, 'Founders Plaza', 'Noise complaint']) { const bt = [...document.querySelectorAll('.rfBank button')].find((x) => x.textContent === want && !x.disabled); if (bt) bt.click(); await w(150); }
    const lock = !document.querySelector('.rfLock').hidden, struck = document.querySelectorAll('.rfB.no s').length; await w(2800); return { row, lock, struck }; }, wrong);
  const r1 = await run(false); console.log('right', JSON.stringify(r1)); if (!r1.row || r1.row[2] !== 10 || !r1.lock) errs.push('three right words did not lock the report');
  const r2 = await run(true); console.log('one wrong', JSON.stringify(r2)); if (!r2.row || r2.row[2] !== 8 || r2.lock || r2.struck !== 1) errs.push('a wrong word was not struck and scored');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
