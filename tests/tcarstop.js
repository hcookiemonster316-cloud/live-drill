// covers academy/carstop.js, academy/shown2.js (satisfaction 85; Mech-AD): stopped in the cruiser on a block that
// trusts you, someone comes to your window with a word (3 RP); on a block that doesn't, someone crosses your bumper
// slowly, arms folded; in between, nobody comes over.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=11&calm');
    await a.evaluate(() => { setInterval(() => { const pc = window.__pc; try { if (pc.curCall) pc.dropCall(); } catch (e) {} }, 100); }); /* a call the city sends meanwhile holds the street (never on a call): this test is about the street */
    await a.waitForFunction(() => !!globalThis.__pcCarStop, null, { timeout: 40000 }).catch(() => errs.push(vp.tag + ': carstop.js never installed'));
    const setT = (t) => a.evaluate((t) => { const pc = window.__pc, S = pc.S, P = pc.P, k = Math.floor((P.x - 2) / 11) + ',' + Math.floor((P.y - 2) / 11); S.btrust = S.btrust || {}; S.btrust[pc.W.did] = S.btrust[pc.W.did] || {}; S.btrust[pc.W.did][k] = t; }, t);
    const prep = () => a.evaluate(() => { const pc = window.__pc, P = pc.P; try { if (pc.curCall) pc.dropCall(); } catch (e) {} pc.closeModal(); const ps = pc.peds.filter((q) => !q.dog && !q.flag && !q.keep && !q.kid).slice(0, 2); ps.forEach((q, i) => { q.x = P.x + 2.5 + i; q.y = P.y + 2; q.path = []; q.wait = 9; }); });
    await a.evaluate(() => { const P = window.__pc.P; P.inCar = true; P.path = []; P.vel = 0; }); await prep(); await setT(1);
    const mid = await a.evaluate(() => globalThis.__pcCarStop.mood()); if (mid) errs.push(vp.tag + ': a block in between sent someone over (' + mid + ')');
    // a trusting block: it comes on its own after a moment's stop
    await setT(6); const xp0 = await a.evaluate(() => window.__pc.S.xp); let w = 0;
    for (let i = 0; i < 80 && !w; i++) { await a.evaluate(() => { try { if (window.__pc.curCall) window.__pc.dropCall(); } catch (e) {} const P = window.__pc.P; P.vel = 0; P.path = []; }); w = await a.evaluate(() => (window.__pc.S.stat || {}).carWave || 0); if (!w) await a.waitForTimeout(150); }
    await a.waitForTimeout(1300); await a.screenshot({ path: SHOTS + 'tmechad_carwave_' + vp.tag + '.png' }); await a.waitForTimeout(1500); const paid = (await a.evaluate(() => window.__pc.S.xp)) - xp0;
    if (!w) errs.push(vp.tag + ': nobody came to the window on a trusting block'); if (!(paid >= 3)) errs.push(vp.tag + ': no RP for the wave (' + paid + ')');
    // a block that doesn't trust you
    await a.waitForTimeout(3000); await prep(); await setT(-5); const k = await a.evaluate(() => globalThis.__pcCarStop.mood()); let played = false; for (let i = 0; i < 60 && !played; i++) { played = await a.evaluate(() => globalThis.__pcCarStop.play('cold')); if (!played) await a.waitForTimeout(200); } /* the window moment and its stage end first */
    let c = 0; for (let i = 0; i < 60 && !c; i++) { c = await a.evaluate(() => (window.__pc.S.stat || {}).carCold || 0); if (!c) await a.waitForTimeout(150); }
    await a.waitForTimeout(1300); await a.screenshot({ path: SHOTS + 'tmechad_carcold_' + vp.tag + '.png' });
    if (k !== 'cold' || !played || !c) errs.push(vp.tag + ': the cold block did not show it ' + JSON.stringify({ k, played, c }));
    console.log(vp.tag, JSON.stringify({ mid, w, paid, k, played, c }));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
