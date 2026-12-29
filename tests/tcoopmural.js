// covers academy/marks24.js, academy/coop3.js, academy/clsjoin.js (satisfaction 83, Mech-AH): a call worked as two
// leaves both names on the block's mural. With no mural on the block, a new one goes up by the nearest front door (two
// officers side by side) with both names along its foot; the shift it goes up the painter is there and names you
// both (+1 block trust, 5 RP); it stays after (the painter says it once). Shots on phone and desktop.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { xp: 900, lname: 'Reyes', cfg: { sound: false, callCine: false } }, '&seed=83&calm&shown');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
    await a.waitForFunction(() => !!globalThis.__pcMarks24, null, { timeout: 20000 }).catch(() => errs.push(vp.tag + ': the murals never loaded'));
    const id = await a.evaluate(() => { const pc = window.__pc, P = pc.P; P.inCar = false; return globalThis.__pcMarks24.together(P.x + 2, P.y + 1, 'Reyes', 'Cadet Pike'); });
    const m = await a.evaluate((id) => (globalThis.__pcMarks24.list() || {})[id] || null, id); if (!m || !m.two || m.two.join() !== 'Reyes,Cadet Pike') errs.push(vp.tag + ': the block did not take both names ' + JSON.stringify(m));
    // walk up to it: the painter names you both
    const xp0 = await a.evaluate(() => window.__pc.S.xp);
    await a.evaluate((id) => { const pc = window.__pc, P = pc.P, [x, y] = id.split(':')[1].split(',').map(Number); P.x = x + 2.2; P.y = y + 1.6; P.path = []; }, id);
    let said = ''; for (let i = 0; i < 80 && !/Pike/.test(said); i++) { said = await a.evaluate(() => { const pc = window.__pc; if (!document.getElementById('modal').hidden) pc.closeModal(); document.querySelectorAll('.rv').forEach((x) => { const k = x.querySelector('[data-a=keep]'); if (k) k.click(); else x.click(); }); return ((pc.POL || {}).barks || []).map((x) => x.text).join('|'); }); if (!/Pike/.test(said)) await a.waitForTimeout(250); }
    if (!/Reyes and Pike/.test(said)) errs.push(vp.tag + ': the painter did not name you both (' + said + ')');
    await a.evaluate((id) => { const pc = window.__pc, [x, y] = id.split(':')[1].split(',').map(Number); try { pc.cineF(x, y, 2.2); } catch (e) {} }, id); await a.waitForTimeout(1500); await a.screenshot({ path: SHOTS + 'tmechah_coopmural_' + vp.tag + '.png' });
    await a.waitForFunction((x0) => window.__pc.S.xp > x0, xp0, { timeout: 8000 }).catch(() => {}); /* the pay lands as the line ends, through the pacing lane */ const xp1 = await a.evaluate(() => window.__pc.S.xp); if (!(xp1 > xp0)) errs.push(vp.tag + ': the painter\'s word paid nothing');
    const once = await a.evaluate((id) => (globalThis.__pcMarks24.list() || {})[id].tsaid, id); if (!once) errs.push(vp.tag + ': the painter would say it again');
    await a.evaluate(() => { try { window.__pc.cineF(null); } catch (e) {} });
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
