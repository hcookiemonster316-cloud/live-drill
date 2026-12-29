// covers academy/precinct.js, academy/interiors.js, academy/pixelfolk.js (satisfaction 76, Mech-AH): the discipline
// ladder (conduct.js) is seen, not just read. Suspended: your badge is gone from your shirt and lies on the sergeant's
// desk in the station; the sergeant says so, the camera pushes in on it, a spot on it. Served: the first visit after,
// the sergeant hands it back (once). On notice: desk duty, a placard and your reports on the desk by the door and a
// clipboard in your hand. Shots on phone and desktop.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  const enter = (a) => a.evaluate(async () => { const pc = window.__pc; if (pc.inside && pc.exitBuilding) { pc.exitBuilding(); await new Promise((r) => setTimeout(r, 700)); } const l = pc.W.lots.find((q) => q.door && /Patrol HQ/.test(q.name || '')); if (!l) return 'no station'; pc.P.inCar = false; pc.enterBuilding(l); for (let i = 0; i < 40 && !pc.inside; i++) await new Promise((r) => setTimeout(r, 150)); await new Promise((r) => setTimeout(r, 600)); return !!pc.inside; });
  const said = async (a, re) => { let t = ''; for (let i = 0; i < 80 && !re.test(t); i++) { t = await a.evaluate(() => { const pc = window.__pc; if (!document.getElementById('modal').hidden) pc.closeModal(); document.querySelectorAll('.rv').forEach((x) => { const k = x.querySelector('[data-a=keep]'); if (k) k.click(); else x.click(); }); return ((pc.POL || {}).barks || []).filter((x) => x.stg).map((x) => x.text).join('|'); }); if (!re.test(t)) await a.waitForTimeout(250); } return t; };
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { xp: 3000, cond: { standing: 40, file: [{ what: 'x' }], debuffs: [{ k: 'rpCall', n: -50, shifts: 1, left: 1, why: 'Suspended without pay' }], pending: [] }, cfg: { sound: false, callCine: false } }, '&seed=76&calm');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
    if (!(await enter(a))) { errs.push(vp.tag + ': could not walk into the station'); await ctx.close(); continue; }
    const t1 = await said(a, /badge/i); if (!/badge stays on my desk/.test(t1)) errs.push(vp.tag + ': the sergeant said nothing about your badge (' + t1 + ')');
    await a.waitForFunction(() => window.__pc.cam.z > window.__pc.cam.zUser + .35, null, { timeout: 3000 }).catch(() => {}); /* the push-in eases */
    const st = await a.evaluate(() => { const pc = window.__pc, W = pc.W, bp = W.props.find((p) => p.k === 'badgep'), sg = W.staff[0]; return { badge: !!bp, near: bp && sg ? Math.hypot(bp.x - sg.x, bp.y - sg.y) : 99, spot: W.props.some((p) => p.k === 'spot'), z: pc.cam.z, zu: pc.cam.zUser }; });
    if (!st.badge || st.near > 2.5) errs.push(vp.tag + ': no badge on the sergeant\'s desk ' + JSON.stringify(st)); if (!st.spot) errs.push(vp.tag + ': the badge had no light on it'); if (!(st.z > st.zu + .3)) errs.push(vp.tag + ': the camera did not push in on the badge ' + JSON.stringify(st));
    await a.waitForTimeout(700); await a.screenshot({ path: SHOTS + 'tmechah_susp_badge_' + vp.tag + '.png' });
    await a.waitForFunction(() => !self.__pcStg && !window.__pc.W.props.some((p) => p.k === 'spot'), null, { timeout: 12000 }).catch(() => errs.push(vp.tag + ': the badge moment never let go'));
    // served: the badge comes back, once
    await a.evaluate(() => { window.__pc.S.cond.debuffs = []; }); await enter(a);
    const t2 = await said(a, /yours again/); if (!/yours again/.test(t2)) errs.push(vp.tag + ': the sergeant did not hand the badge back (' + t2 + ')');
    const gone = await a.evaluate(() => !window.__pc.W.props.some((p) => p.k === 'badgep')); if (!gone) errs.push(vp.tag + ': the badge was still on the desk after it was served');
    await a.waitForFunction(() => !self.__pcStg, null, { timeout: 12000 }).catch(() => {}); const n0 = await a.evaluate(() => (window.__pc.S.stat || {}).precNew || 0); await enter(a); await a.waitForTimeout(2600);
    if ((await a.evaluate(() => (window.__pc.S.stat || {}).precNew || 0)) !== n0) errs.push(vp.tag + ': the badge was handed back twice');
    // on notice: desk duty
    await a.evaluate(() => { window.__pc.S.cond.debuffs = [{ k: 'com', n: -1, shifts: 2, left: 2, why: 'On notice' }]; }); await enter(a);
    const t3 = await said(a, /Desk duty/); if (!/Desk duty/.test(t3)) errs.push(vp.tag + ': nobody told you about desk duty (' + t3 + ')');
    const du = await a.evaluate(() => { const pc = window.__pc, W = pc.W, d = W.props.find((p) => p.k === 'duty'); return d ? Math.hypot(d.x - W.door[0], d.y - W.door[1]) : 99; }); if (du > 9) errs.push(vp.tag + ': no desk-duty placard by the door (' + du + ')');
    await a.waitForTimeout(700); await a.screenshot({ path: SHOTS + 'tmechah_duty_' + vp.tag + '.png' });
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
