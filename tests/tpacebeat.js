// pacing (owner's rule, 2026-12-24): story and payoff beats go through pacing.js's beat queue, never their own timers.
// On a seeded run: messages (radio lines and toasts) in the first minute, and the longest quiet stretch over two minutes,
// printed for the commit; two queued beats land at least eight seconds apart and only when the street is free; a payoff
// waits only for the last payoff.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 412, height: 915 } })).newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { home: 0, unlocked: [0, 1], story: { 0: 3 } }, '&seed=8');
  await a.evaluate(() => { window.__msgs = []; const t0 = performance.now(), note = (k) => window.__msgs.push([Math.round(performance.now() - t0), k]);
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1 && n.textContent.trim()) note('radio'); }))).observe(document.getElementById('radio'), { childList: true, subtree: true });
    let last = ''; new MutationObserver(() => { const t = document.getElementById('toast'); const x = (t.textContent || '').trim(); if (x && x !== last && !t.hidden) { last = x; note('toast'); } }).observe(document.getElementById('toast'), { childList: true, subtree: true, characterData: true, attributes: true }); });
  const hasQ = await a.evaluate(() => !!(window.__pc.PACE && window.__pc.PACE.beat));
  if (hasQ) await a.evaluate(() => { window.__beatT = []; const t0 = performance.now(); const P = window.__pc.PACE; P.beat(() => window.__beatT.push(performance.now() - t0), { after: 1 }); P.beat(() => window.__beatT.push(performance.now() - t0), { after: 1 }); P.beat(() => window.__beatT.push(-1), { after: 1, key: 'dup' }); P.beat(() => window.__beatT.push(-2), { after: 1, key: 'dup' }); });
  for (let s = 0; s < 120; s += 5) { await a.waitForTimeout(5000); await C.clear(a); }
  const m = await a.evaluate(() => window.__msgs); const first = m.filter((x) => x[0] <= 60000).length; let gap = 0, prev = 0; m.concat([[120000]]).forEach((x) => { gap = Math.max(gap, x[0] - prev); prev = x[0]; });
  console.log('messages in the first minute', first, '| over two minutes', m.length, '| longest quiet stretch', Math.round(gap / 1000) + ' s');
  if (hasQ) { const bt = await a.evaluate(() => window.__beatT); console.log('beats', JSON.stringify(bt.map((x) => Math.round(x / 100) / 10)));
    const real = bt.filter((x) => x > 0); if (real.length < 2) errs.push('queued beats did not both land'); else if (real[1] - real[0] < 7900) errs.push('two beats landed ' + Math.round(real[1] - real[0]) + ' ms apart'); if (bt.filter((x) => x < 0).length !== 1) errs.push('a keyed duplicate beat was not dropped');
    const pay = await a.evaluate(async () => { const P = window.__pc.PACE, t = []; const t0 = performance.now(); P.beat(() => t.push(performance.now() - t0), { pay: true, any: true }); P.beat(() => t.push(performance.now() - t0), { pay: true, any: true }); await new Promise((r) => setTimeout(r, 4000)); return t; });
    if (pay.length !== 2 || pay[1] - pay[0] < 1300 || pay[1] - pay[0] > 3000) errs.push('payoffs did not land one at a time, 1.4 s apart: ' + JSON.stringify(pay)); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
