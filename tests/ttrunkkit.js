// covers academy/feel.js (satisfaction 69, Mech-AF/Mech-AG): your unit's kit stands in the open trunk. The first time
// you walk up to your car on foot after joining a unit, you pop the trunk and see that unit's three pieces (K9 here: the
// kibble, the bowl and the long line); the lid stays up 1.15 s, long enough to read them; it doesn't pop again for the
// same unit; a new unit pops it once more. The first look is a shown moment (shown.js stage: tags and chips fade, the
// camera leans in) and you name the kit as you check it. Shots on phone and desktop with the lid up.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { unit: 'k9', units: { patrol: 1, k9: 1 }, cfg: { sound: false, callCine: false } }, '&seed=69&calm');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
    await a.waitForFunction(() => !!window.__pc.late.pcar, null, { timeout: 20000 }).catch(() => errs.push(vp.tag + ': no car on the map'));
    // on foot, a few steps from the car: nothing yet
    const st = await a.evaluate(() => { const pc = window.__pc, P = pc.P, c = pc.late.pcar; delete pc.S.trunkU; pc.S.unit = 'k9'; /* joined K9 (the save's unit is checked against earned units at load) */ P.inCar = false; P.path = []; P.x = c.x + 4; P.y = c.y + 3; return { n: (pc.S.stat || {}).trunkGear || 0, unit: pc.S.unit }; });
    await a.waitForTimeout(1200); const far = await a.evaluate(() => (window.__pc.S.stat || {}).trunkGear || 0); if (far !== st.n) errs.push(vp.tag + ': the trunk popped while you were across the street');
    // walk up: the trunk pops once, with this unit's kit
    await a.evaluate(() => { const pc = window.__pc, P = pc.P, c = pc.late.pcar; P.x = c.x + .9; P.y = c.y + .8; try { pc.cineF(c.x, c.y, innerWidth < 600 ? 3.2 : 3.6); } catch (e) {} });
    let n1 = 0; for (let i = 0; i < 150 && !(n1 > st.n); i++) { n1 = await a.evaluate(() => (window.__pc.S.stat || {}).trunkGear || 0); if (!(n1 > st.n)) await a.waitForTimeout(100); }
    if (!(n1 > st.n)) errs.push(vp.tag + ': walking up to the car in a new unit did not pop the trunk ' + JSON.stringify(st));
    let said = ''; for (let i = 0; i < 40 && !/Kibble/.test(said); i++) { said = await a.evaluate(() => ((window.__pc.POL || {}).barks || []).filter((x) => x.stg && x.e && x.e.x === window.__pc.P.x && x.e.y === window.__pc.P.y).map((x) => x.text).join('|')); if (!/Kibble/.test(said)) await a.waitForTimeout(100); } /* you name it while the lid is up (Mech-AH) */
    await a.waitForTimeout(900); await a.screenshot({ path: SHOTS + 'tmechah_trunk_line_' + vp.tag + '.png' }); if (!/Kibble, bowl, long line/.test(said)) errs.push(vp.tag + ': you did not name the K9 kit as you checked it (' + said + ')');
    // the line sits above the open trunk, not over it (coordinator on tmechag_trunk_line_phone: the bubble hid the kit)
    const ov = await a.evaluate(() => { const pc = window.__pc, c = pc.late.pcar, b = ((pc.POL || {}).barks || []).find((x) => x.stg && x.r), q = pc.isoXY(c.x, c.y); return b ? { bot: b.r[3], carTop: q[1] - 30, z: (pc.cam || {}).z } : null; });
    if (!ov) errs.push(vp.tag + ': no drawn line to measure'); else if (ov.bot > ov.carTop + 4) errs.push(vp.tag + ': the line was drawn over the car and its open trunk ' + JSON.stringify(ov));
    const stg = await a.evaluate(() => document.body.classList.contains('pcStage')); if (!stg) errs.push(vp.tag + ': the first look did not have the screen to itself');
    await a.waitForFunction(() => !self.__pcStg, null, { timeout: 12000 }).catch(() => errs.push(vp.tag + ': the stage never let go'));
    const k = await a.evaluate(() => window.__pc.S.trunkU); if (k !== 'k9') errs.push(vp.tag + ': the trunk did not remember the unit it showed (' + k + ')');
    // the same unit again: no second pop; a new unit: one more
    await a.evaluate(() => { const pc = window.__pc, P = pc.P, c = pc.late.pcar; P.x = c.x + 5; P.y = c.y + 4; }); await a.waitForTimeout(1600);
    const n2a = await a.evaluate(() => (window.__pc.S.stat || {}).trunkGear || 0); await a.evaluate(() => { const pc = window.__pc, P = pc.P, c = pc.late.pcar; P.x = c.x + .9; P.y = c.y + .8; }); await a.waitForTimeout(1600);
    const n2 = await a.evaluate(() => (window.__pc.S.stat || {}).trunkGear || 0); if (n2 !== n2a) errs.push(vp.tag + ': the trunk popped again for the same unit');
    await a.evaluate(() => { const pc = window.__pc, P = pc.P, c = pc.late.pcar; pc.S.unit = 'patrol'; P.x = c.x + 5; P.y = c.y + 4; }); await a.waitForTimeout(900); await a.evaluate(() => { const pc = window.__pc, P = pc.P, c = pc.late.pcar; P.x = c.x + .9; P.y = c.y + .8; });
    let n3 = n2; for (let i = 0; i < 150 && n3 === n2; i++) { n3 = await a.evaluate(() => (window.__pc.S.stat || {}).trunkGear || 0); if (n3 === n2) await a.waitForTimeout(100); }
    if (!(n3 > n2)) errs.push(vp.tag + ': a new unit did not pop the trunk again');
    await a.waitForTimeout(450); await a.screenshot({ path: SHOTS + 'tmechah_trunk_patrol_' + vp.tag + '.png' }); await a.evaluate(() => { try { window.__pc.cineF(null); } catch (e) {} });
    console.log(vp.tag, JSON.stringify({ st, n1, n2, n3 }));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
