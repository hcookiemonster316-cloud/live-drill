// dispatch knows you (PLAN100 item 14): once a style leads, calls that fit it come about half again as often (never
// more: the mix stays varied), and the dispatcher sometimes says why; with no style the odds don't move
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=11';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.VAR, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const V = window.__pc.VAR, BLD = window.__pc.late && window.__pc.late.BLD; const list = [['Neighbors arguing over a fence', 3, 'any', 'Two neighbors are yelling.'], ['Car parked in a fire lane', 3, 'any', 'A car is blocking the lane.'], ['Lost wallet turned in', 3, 'any', 'Somebody found a wallet.'], ['Kids on the roof', 3, 'any', 'Kids climbing.']].concat(Array.from({ length: 14 }, (_, i) => ['Odd job number ' + i, 3, 'any', 'Something small.']));
    const count = () => { let n = 0; for (let i = 0; i < 2000; i++) if (/arguing/.test(V.pickCall(list)[0])) n++; return n; };
    const B = window.__pc.BLD, real = B.style; B.style = () => null; const base = count(); B.style = () => 'talker'; const sty = 'talker';
    const fit = count(); let said = 0; for (let i = 0; i < 600; i++) { V.pickCall(list); /* about 1 in 45 picks fits and is said: 600 keeps a seeded run from landing on none */ const m = V.dispatchText({ title: 'Neighbors arguing over a fence', where: 'Elm St', text: 'Two neighbors are yelling.', prio: 3 }).msg; if (/good with people|somebody who listens|talk people down/.test(m)) said++; } B.style = real; return { base, fit, sty, said }; });
  console.log(JSON.stringify(r));
  if (r.base > 250) errs.push('with no style a fitting call came too often: ' + r.base);
  if (r.sty === 'talker' && !(r.fit > r.base * 1.15 && r.fit < r.base * 1.9)) errs.push('a talker\'s fitting calls did not come about half again as often: ' + r.base + ' -> ' + r.fit);
  if (!(r.said > 0)) errs.push('the dispatcher never said why'); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
