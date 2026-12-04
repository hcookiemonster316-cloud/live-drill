// balancing passes 1-3: over a dozen shifts the variety director brings every hands-on moment around; chips wait their
// turn instead of knocking each other off; a nudge introduces an unused feature once
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&vdir&seed=3');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // pass 1: a dozen shifts of the director's picks
  const cen = await a.evaluate(() => { const pc = window.__pc, got = {}, V = pc.late.VDIR; for (let s = 1; s <= 12; s++) { /* a shift goes by: everything was offered one shift earlier, and the shift's count resets */ const Vs = pc.S.vdir; if (Vs) { Vs.n = 0; for (const k in Vs.seen) Vs.seen[k] -= 1; } for (let k = 0; k < 8; k++) { const p = V.pick(); if (p) got[p.k] = (got[p.k] || 0) + 1; } } return got; });
  console.log('census', JSON.stringify(cen)); if (typeof cen === 'object') ['flares', 'tdir', 'foot', 'inv', 'stop'].forEach((k) => { if (!cen[k]) errs.push('the director never brought ' + k + ' around'); });
  // pass 2: two chips at once: the second waits
  const q = await a.evaluate(async () => { const pc = window.__pc; document.querySelectorAll('.ackChip').forEach((x) => x.remove()); pc.late.ackChip('First', () => {}); pc.late.ackChip('Second', () => {}); const n0 = [...document.querySelectorAll('.ackChip')].map((x) => x.textContent); document.querySelector('.ackChip').click(); await new Promise((r) => setTimeout(r, 1700)); return [n0, [...document.querySelectorAll('.ackChip')].map((x) => x.textContent)]; });
  console.log('chips', JSON.stringify(q)); if (q[0].length !== 1 || !/First/.test(q[0][0]) || !q[1].some((x) => /Second/.test(x))) errs.push('chips did not wait their turn');
  // pass 12: at most three optional beats in a call
  const ex = await a.evaluate(() => { const c = {}, f = window.__pc.late.extraOK; return [f(c), f(c), f(c), f(c)]; }); if (ex.join() !== 'true,true,true,false') errs.push('the beat budget is off: ' + ex);
  // pass 5: a debrief with many parts folds the rest under "more"
  const fold = await a.evaluate(async () => { const pc = window.__pc; pc.POL.debrief({ title: 'Test', where: 'Main', prio: 2, right: 2, n: 2, fast: true, resp: 30, wrap: 'case', calm: true, qs: [], xp: 50, extra: [1, 2, 3, 4, 5, 6, 7, 8].map((k) => ['📋', 'Row ' + k, k, 10, 'detail ' + k]) }, () => {}); await new Promise((r) => setTimeout(r, 300)); const r = [document.querySelectorAll('.dbfRows > .dbfRow').length, document.querySelectorAll('.dbfMore .dbfRow').length, [...document.querySelectorAll('.dbfRows > .dbfRow b')].map((b) => b.firstChild.textContent).join(',')]; pc.closeModal(); return r; });
  console.log('debrief', JSON.stringify(fold)); if (fold[1] !== 5 || !/Row 1,Row 2,Row 3/.test(fold[2])) errs.push('the debrief did not fold the extra rows (weakest shown): ' + JSON.stringify(fold));
  // pass 6: what a stakeout saw comes back as a call at that corner
  const fc = await a.evaluate(() => { const pc = window.__pc; pc.dropCall(); pc.S.followCalls = [{ did: pc.W.did, sh: pc.MEM.shiftNo, t: 'A gray sedan circling the corner', x: Math.round(pc.P.x), y: Math.round(pc.P.y) }]; for (let i = 0; i < 30 && !(pc.call && pc.call.follow); i++) { pc.dropCall(); pc.dispatchCall(); } return pc.call && [pc.call.follow, pc.call.title]; });
  console.log('follow', JSON.stringify(fc)); if (!fc || !fc[0]) errs.push('the stakeout did not come back as a call');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
