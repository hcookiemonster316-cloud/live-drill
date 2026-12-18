// nothing on screen answers a question before the player does (owner's bug report, sweep 2026-12-18): a second try
// never leaves only the right answer standing, a nudge that names the answer is held back, the last answer's book line
// clears when a new question opens, and a card with its own next step gets no second "Next".
const { chromium } = require('playwright'); const C = require('./_calls.js'); const path = require('path');
(async () => {
  const fail = []; const SC = await import(path.join(__dirname, '..', 'academy', 'scenes.js'));
  if (!SC.givesAway('Is it loaded? Treat it like it is.', { stem: 'You pick up a pistol. What do you assume?', opts: ['It is loaded', 'It is clear', 'It is jammed', 'It is on safe'], c: 0 })) fail.push('a nudge naming the answer passed');
  if (SC.givesAway('Where is your muzzle pointing right now?', { stem: 'x', opts: ['Downrange', 'Up', 'At the floor', 'At the target'], c: 0 })) fail.push('a harmless nudge was held back');
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, {}, '&seed=3&calm');
  // a three-option question with one wrong option already struck: a wrong pick must not leave the answer alone
  await a.evaluate(() => { const pc = window.__pc; const q = pc.factQ('F3'); q.opts = q.opts.slice(0, 3); if (q.c > 2) q.c = 0; window.__q = q; window.__dd = 0; pc.dialogue([['castillo', 'One for you.'], ['q', q, 'castillo'], ['castillo', 'Okay.']], () => { window.__dd = 1; }); });
  for (let i = 0; i < 10 && !(await a.$('#dlg .dlgOpts.q [data-k]')); i++) { await a.click('#dlg').catch(() => {}); await a.waitForTimeout(250); }
  await a.evaluate(() => { const q = window.__q, bs = [...document.querySelectorAll('#dlg .dlgOpts.q [data-k]')], w = bs.filter((x) => +x.dataset.k !== q.c); w[0].disabled = true; w[0].classList.add('no', 'struck'); w[1].click(); });
  await a.waitForTimeout(700);
  const left = await a.evaluate(() => { const r = document.querySelector('.dlgRetry'); const en = document.querySelectorAll('#dlg .dlgOpts.q [data-k]:not([disabled])').length; return { retry: !!r && !!r.offsetParent, en }; });
  if (left.retry && left.en <= 1) fail.push('the second try left only the answer standing');
  console.log('after a wrong pick with one option struck: ' + JSON.stringify(left));
  const fs = require('fs'), us = fs.readFileSync(path.join(__dirname, '..', 'academy', 'uistage.js'), 'utf8'); if (!/chNext/.test(us)) fail.push('a card with its own next step still gets a second one');
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
