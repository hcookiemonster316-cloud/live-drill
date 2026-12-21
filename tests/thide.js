// the city holds while the phone is away (mobile rec 330): hiding the page for a while in the middle of a timed mode
// (a foot chase, a de-escalation's clock, a Rec Room practice round) and coming back returns with the same time left:
// the chase's runners haven't moved, the talk-down's clock bar hasn't shrunk, and the shared pause clock counted the gap;
// a "tap to pick it back up" veil holds it until you're ready. The page is hidden here by the browser's own flag for 4 s
// (a real minute behaves the same: every clock reads hidden-or-veiled, not wall time).
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false } }, '&seed=23&calm');
  const hide = (ms) => a.evaluate(async (ms) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); await new Promise((r) => setTimeout(r, ms)); delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }, ms);
  // the foot chase
  await a.evaluate(() => { window.__fc = window.__pc.late.FOOT.open({ where: 'Bay St' }, () => {}); }); await a.waitForTimeout(1200);
  const s0 = await a.evaluate(() => { const s = window.__fc.state; return [s.sus.at, +s.sus.f.toFixed(3), s.me.at, +(s.me.f || 0).toFixed(3)]; }); const h0 = await a.evaluate(() => window.__pc.heldMs());
  await hide(4000); await a.waitForTimeout(600); const s1 = await a.evaluate(() => { const s = window.__fc.state; return [s.sus.at, +s.sus.f.toFixed(3), s.me.at, +(s.me.f || 0).toFixed(3)]; }); const veil = await a.evaluate(() => !!document.querySelector('.backV')); const h1 = await a.evaluate(() => window.__pc.heldMs());
  console.log('foot chase: before ' + JSON.stringify(s0) + ', after 4 s away ' + JSON.stringify(s1) + ', veil ' + veil + ', pause clock +' + Math.round((h1 - h0) / 1000) + ' s');
  if (Math.abs(s1[1] - s0[1]) > .12 || s1[0] !== s0[0]) /* a step can land between the read and the page going away */ errs.push('the suspect ran on while the page was away'); if (!veil) errs.push('no veil after coming back to a chase'); if (h1 - h0 < 3500) errs.push('the pause clock missed the gap');
  await a.evaluate(() => { const v = document.querySelector('.backV'); if (v) v.click(); }); await a.waitForTimeout(800); const s2 = await a.evaluate(() => +window.__fc.state.sus.f.toFixed(3) + window.__fc.state.sus.at * 10);
  if (s2 === s1[1] + s1[0] * 10) errs.push('the chase did not pick back up after the tap'); await a.keyboard.press('Escape'); await a.waitForTimeout(500);
  // the de-escalation clock (a talk-down call)
  const t = await C.open(a, '(x) => x.deesc'); if (!t) console.log('de-escalation: no talk-down call came up on this seed (skipped)'); else {
    await a.waitForFunction(() => document.getElementById('deT'), null, { timeout: 15000 }).catch(() => {}); await a.waitForTimeout(800);
    const sc = () => a.evaluate(() => { const e = document.getElementById('deT'); if (!e) return null; const m = /scaleX\(([\d.]+)\)/.exec(e.style.transform || ''); return m ? +m[1] : 1; });
    const b0 = await sc(); await hide(4000); await a.waitForTimeout(300); const b1 = await sc(); console.log('de-escalation clock: ' + b0 + ' -> ' + b1 + ' after 4 s away'); if (b0 != null && b1 != null && b0 - b1 > .05) errs.push('the talk-down clock ran while the page was away (' + b0 + ' -> ' + b1 + ')'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
