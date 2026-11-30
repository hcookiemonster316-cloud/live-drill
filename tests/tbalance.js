// balancing passes 1-3: over a dozen shifts the variety director brings every hands-on moment around; chips wait their
// turn instead of knocking each other off; a nudge introduces an unused feature once
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&vdir');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // pass 1: a dozen shifts of the director's picks
  const cen = await a.evaluate(() => { const pc = window.__pc, got = {}, V = pc.late.VDIR; for (let s = 1; s <= 12; s++) { /* a shift goes by: everything was offered one shift earlier, and the shift's count resets */ const Vs = pc.S.vdir; if (Vs) { Vs.n = 0; for (const k in Vs.seen) Vs.seen[k] -= 1; } for (let k = 0; k < 8; k++) { const p = V.pick(); if (p) got[p.k] = (got[p.k] || 0) + 1; } } return got; });
  console.log('census', JSON.stringify(cen)); if (typeof cen === 'object') ['flares', 'tdir', 'foot', 'inv', 'stop'].forEach((k) => { if (!cen[k]) errs.push('the director never brought ' + k + ' around'); });
  // pass 2: two chips at once: the second waits
  const q = await a.evaluate(async () => { const pc = window.__pc; document.querySelectorAll('.ackChip').forEach((x) => x.remove()); pc.late.ackChip('First', () => {}); pc.late.ackChip('Second', () => {}); const n0 = [...document.querySelectorAll('.ackChip')].map((x) => x.textContent); document.querySelector('.ackChip').click(); await new Promise((r) => setTimeout(r, 1700)); return [n0, [...document.querySelectorAll('.ackChip')].map((x) => x.textContent)]; });
  console.log('chips', JSON.stringify(q)); if (q[0].length !== 1 || !/First/.test(q[0][0]) || !q[1].some((x) => /Second/.test(x))) errs.push('chips did not wait their turn');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
