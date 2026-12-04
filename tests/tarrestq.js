// a procedure you know cold (PLAN100 items 2 and 57): after three arrests by the book, the arrest can be run as one move;
// the cuffs are still done by hand, all three steps count, and "one in custody" goes out on the radio
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=16';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, stat: { arrestBook: 1 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, f = pc.late && pc.late.arrestLines ? pc.late.arrestLines : pc.arrestLines; const c1 = { title: 'Shoplifter', where: 'Main St' }; const before = f(c1).map((l) => l[0] + ':' + (l[2] || '')).join(' | ');
    pc.S.stat.arrestBook = 3; const c = { title: 'Shoplifter', where: 'Main St' }, L = f(c), first = L[0]; const opt = first[1][0]; opt.fx(); const quick = L[1][1](); 
    return { before, firstQ: first[2], opt: opt.t, quick: quick.map((l) => l[0]).join(','), hasWait: quick.some((l) => l[0] === 'wait') }; });
  console.log(JSON.stringify(r));
  if (/done this before/.test(r.before)) errs.push('the shortcut showed before three arrests by the book');
  if (!/done this before/.test(r.firstQ) || !/By the book/.test(r.opt)) errs.push('no shortcut after three arrests by the book');
  if (!r.hasWait) errs.push('the shortcut skipped the cuffs');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
