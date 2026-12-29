// covers academy/drill.js, academy/clsjoin.js, academy/marks23.js (satisfaction 91, Mech-AH): a technique you showed a
// classmate on their call is drilled on the academy grounds later. A later shift, by the PT pad outside the station, the
// classmate and a recruit stand there; walk up and the classmate says your technique word for word and that it was
// yours (shown stage); Mech-AI: as a drill: the recruit tries it half right first, the classmate corrects and shows
// it, the recruit steps into it and gets it, and the stage lets go; then +1 trust with them and 5 RP; it's drilled once. Shots on phone and desktop.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { xp: 900, lname: 'Reyes', taught: { pike: { t: 'Take the passenger side, a step behind the door, and watch his hands', way: 'book', sc: 'a traffic stop', n: 'Cadet Pike', sh: -5, seen: 0 } }, cfg: { sound: false, callCine: false } }, '&seed=91&calm&shown');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
    // walk toward the station's PT pad
    await a.evaluate(() => { const pc = window.__pc, l = pc.W.lots.find((q) => q.door && (q.kind === 'hq' || q.kind === 'substation')), d = pc.doorSpot(l); pc.P.inCar = false; pc.P.path = []; pc.P.x = d[0] - 3 + 6; pc.P.y = d[1] + 1.4 + 4; });
    await a.waitForTimeout(2500); /* the class is out on the pad by the time you're near */
    const xp0 = await a.evaluate(() => window.__pc.S.xp);
    await a.evaluate(() => { const pc = window.__pc, l = pc.W.lots.find((q) => q.door && (q.kind === 'hq' || q.kind === 'substation')), d = pc.doorSpot(l); pc.P.x = d[0] - 3 + 1.6; pc.P.y = d[1] + 1.4 + 2; });
    let said = '', seen = ''; for (let i = 0; i < 80 && !/A step back\. Take/.test(said); i++) { said = await a.evaluate(() => { const pc = window.__pc; if (!document.getElementById('modal').hidden) pc.closeModal(); document.querySelectorAll('.rv').forEach((x) => { const k = x.querySelector('[data-a=keep]'); if (k) k.click(); else x.click(); }); return ((pc.POL || {}).barks || []).map((x) => x.text).join('|'); }); seen += '|' + said; if (/Right up close/.test(said)) await a.screenshot({ path: SHOTS + 'tmechai_drill_try_' + vp.tag + '.png' }); if (!/A step back\. Take/.test(said)) await a.waitForTimeout(250); }
    if (!/Right up close/.test(seen)) errs.push(vp.tag + ': the recruit never tried it first (' + seen.slice(-200) + ')');
    if (!/A step back\. Take the passenger side.*That's how Reyes did it on my traffic stop/.test(said)) errs.push(vp.tag + ': the classmate did not drill your technique (' + said + ')');
    await a.waitForTimeout(900); await a.screenshot({ path: SHOTS + 'tmechai_drill_fix_' + vp.tag + '.png' });
    { let got = ''; for (let i = 0; i < 40 && !/I can see everything/.test(got); i++) { got = await a.evaluate(() => ((window.__pc.POL || {}).barks || []).map((x) => x.text).join('|')); if (!/I can see everything/.test(got)) await a.waitForTimeout(200); } if (!/I can see everything/.test(got)) errs.push(vp.tag + ': the recruit never got it'); else { await a.waitForTimeout(500); await a.screenshot({ path: SHOTS + 'tmechai_drill_got_' + vp.tag + '.png' }); } }
    await a.waitForFunction(() => !document.body.classList.contains('pcStage'), null, { timeout: 12000 }).catch(() => errs.push(vp.tag + ': the drill held the stage and never let go'));
    await a.waitForFunction((x0) => window.__pc.S.xp > x0, xp0, { timeout: 12000 }).catch(() => errs.push(vp.tag + ': the drill paid nothing'));
    const st = await a.evaluate(() => ({ seen: window.__pc.S.taught.pike.seen, tr: (window.__pc.S.npc || {}).pike || 0 })); if (!st.seen || !st.tr) errs.push(vp.tag + ': no trust or not marked drilled ' + JSON.stringify(st));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
