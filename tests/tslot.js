// dialogue plan item 20: choices of three or more show in a stable shuffled order (same scene, same order), with
// leave/accept kept last and ordered sets left alone, so the best answer has no fixed slot
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8&shuf';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } }))); await a.reload(); await a.waitForFunction(() => window.__pc && window.__pc.shuffleOpts && window.__pc.S, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const f = window.__pc.shuffleOpts, mk = () => [{ t: 'A' }, { t: 'B' }, { t: 'C' }, { t: 'D' }, { t: 'Leave', bye: 1 }]; const pos = [0, 0, 0, 0]; let stable = true, byeLast = true;
    for (let k = 0; k < 200; k++) { const o = f(mk(), null, k), o2 = f(mk(), null, k); if (o.map((x) => x.t).join() !== o2.map((x) => x.t).join()) stable = false; if (o[4].t !== 'Leave') byeLast = false; pos[o.findIndex((x) => x.t === 'A')]++; }
    const ord = f(mk(), { ordered: 1 }, 5).map((x) => x.t).join(''); return { pos, stable, byeLast, ord }; });
  console.log(JSON.stringify(r)); const bad = []; if (!r.stable) bad.push('order not stable for a scene'); if (!r.byeLast) bad.push('leave moved'); if (r.ord !== 'ABCDLeave') bad.push('ordered set shuffled'); if (Math.max(...r.pos) > 200 * .4) bad.push('a slot holds over 40%: ' + r.pos);
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
