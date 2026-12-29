// covers academy/mechb.js (satisfaction 10, Mech-AH): a quiet FIRST TIME stamp on the call card for a kind of call
// you've never had this career. The same kind again has no stamp; the stamp stays on its own card while it's up.
// Shots on phone and desktop with the card up.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { xp: 900, calls: 12, fst: {}, cfg: { sound: false, callCine: false } }, '&seed=10&calm');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
    const r = await a.evaluate(() => { const pc = window.__pc; pc.dispatchCall(); const c = pc.curCall; if (!c) return null; const card = document.getElementById('callCard'); return { t: c.title, first: false }; });
    await a.waitForTimeout(200); r.first = await a.evaluate(() => !!document.querySelector('#callCard .ccFirst'));
    if (!r) { errs.push(vp.tag + ': no call came'); await ctx.close(); continue; }
    if (!r.first) errs.push(vp.tag + ': a never-seen kind of call had no FIRST TIME stamp ' + JSON.stringify(r));
    await a.waitForTimeout(600); await a.screenshot({ path: SHOTS + 'tmechah_first_' + vp.tag + '.png' });
    // the same kind again: no stamp
    const r2 = await a.evaluate(() => { const pc = window.__pc, t = pc.curCall.title; pc.dropCall(); for (let i = 0; i < 60; i++) { pc.dispatchCall(); const c = pc.curCall; if (c && c.title.split(':')[0] === t.split(':')[0]) return { t: c.title, first: !!c.fst }; if (c) pc.dropCall(); } return { t: null }; });
    if (r2.t && r2.first) errs.push(vp.tag + ': the same kind of call was stamped FIRST TIME twice ' + JSON.stringify(r2));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
