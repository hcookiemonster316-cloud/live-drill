// covers academy/game.js (drsTick): smooth 18, cap work after a long stall. A 300 ms stall on the main thread (a stand-in
// for garbage collection or a tab switch) stays out of auto-adjust's window, so one hitch can't step quality down, and
// the frames after it come back at the usual pace (median within 1.3x of the one before).
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=2&calm'); await a.waitForTimeout(1500);
  const r = await a.evaluate(() => new Promise((done) => { const ft = []; let last = 0, n = 0, stalled = false; const before = []; const after = [];
    const f = (t) => { if (last) { const d = t - last; if (!stalled) before.push(d); else after.push(d); } last = t; n++;
      if (n === 90 && !stalled) { stalled = true; const s = performance.now(); while (performance.now() - s < 300); }
      if (after.length >= 31) { const med = (x) => x.slice().sort((p, q) => p - q)[x.length >> 1]; const ts = window.__pc.DRS.ts.slice(); done({ before: +med(before).toFixed(1), after: +med(after.slice(1)).toFixed(1), stall: Math.round(after[0]), maxTs: Math.round(Math.max(0, ...ts)), nTs: ts.length }); return; }
      requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  console.log(JSON.stringify(r));
  if (r.maxTs >= 250) errs.push('the stall went into auto-adjust\'s window (' + r.maxTs + ' ms)');
  if (r.after > r.before * 1.3 + 1) errs.push('frames after the stall ran slower: median ' + r.after + ' vs ' + r.before);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
