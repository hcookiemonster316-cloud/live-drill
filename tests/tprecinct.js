// covers academy/precinct.js, academy/interiors.js (satisfaction 70, Mech-AG): your station changes over your career.
// A new cadet's HQ has the old wooden desks and no photo, and never more cups than trophies earned (a trophy won
// after you walked in puts a case up from the next visit). A graduate with three trophies walks in to
// new desks with monitors, a trophy case with a cup for each trophy (up to eight), their photo by the front desk in a gold frame, and the front
// desk says what's new (once; the next visit says nothing). Shots on phone and desktop inside the station.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  const enter = (a) => a.evaluate(async () => { const pc = window.__pc; if (pc.inside && pc.exitBuilding) pc.exitBuilding(); const l = pc.W.lots.find((q) => q.door && /Patrol HQ|Substation/.test(q.name || '')); if (!l) return 'no station'; pc.P.inCar = false; pc.enterBuilding(l); for (let i = 0; i < 40 && !pc.inside; i++) await new Promise((r) => setTimeout(r, 150)); await new Promise((r) => setTimeout(r, 900)); const W = pc.W; return { inside: !!pc.inside, key: W.key, up: W.props.filter((p) => p.k === 'c' && p.up).length, desks: W.props.filter((p) => p.k === 'c').length, tcase: (W.props.find((p) => p.k === 'tcase') || {}).n || 0, photo: W.props.filter((p) => p.deco === 12).map((p) => p.gold ? 'gold' : 'plain'), cups: Math.min(8, Object.keys(pc.S.trophies || {}).filter((k) => pc.S.trophies[k]).length), prec: pc.S.prec || null }; });
  // a new cadet: nothing yet
  { const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { xp: 50, trophies: {}, cfg: { sound: false, callCine: false } }, '&seed=70&calm'); await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
    const r = await enter(a); console.log('cadet', JSON.stringify(r)); if (!r.inside) errs.push('cadet: could not walk into the station ' + JSON.stringify(r)); else if (r.up || r.tcase > r.cups || r.photo.length) errs.push('cadet: the station already showed a career ' + JSON.stringify(r));
    if (pe.length) errs.push('cadet page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { xp: 9500, trophies: { firstCall: 1, cleanShift: 1, deesc5: 1 }, cfg: { sound: false, callCine: false } }, '&seed=70&calm'); await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
    const r = await enter(a); console.log(vp.tag, JSON.stringify(r));
    if (!r.inside) { errs.push(vp.tag + ': could not walk into the station ' + JSON.stringify(r)); await ctx.close(); continue; }
    if (!r.desks || r.up !== r.desks) errs.push(vp.tag + ': the desks were not the new ones ' + JSON.stringify(r)); if (r.cups < 3 || r.tcase !== r.cups) errs.push(vp.tag + ': the trophy case did not hold a cup for each trophy ' + JSON.stringify(r)); if (r.photo.join() !== 'gold') errs.push(vp.tag + ': no gold-framed photo by the desk ' + JSON.stringify(r));
    let said = ''; for (let i = 0; i < 80 && !said; i++) { await a.evaluate(() => { const pc = window.__pc; if (!document.getElementById('modal').hidden) pc.closeModal(); document.querySelectorAll('.rv').forEach((x) => { const k = x.querySelector('[data-a=keep]'); if (k) k.click(); else x.click(); }); }); /* the shift's card and any keepsake, closed as a player would */ said = await a.evaluate(() => ((window.__pc.POL || {}).barks || []).filter((x) => x.stg).map((x) => x.text).join('|')); if (!said) await a.waitForTimeout(250); }
    if (!/photo|desks|trophy|frame/i.test(said)) errs.push(vp.tag + ': the front desk said nothing about what is new (' + said + ')');
    await a.evaluate(() => { const pc = window.__pc, W = pc.W, t = W.props.find((p) => p.k === 'tcase'), ph = W.props.find((p) => p.deco === 12); const f = t || ph; if (f) { pc.P.x = f.x + 1; pc.P.y = f.y + 1.2; try { pc.cineF(f.x, f.y, innerWidth < 600 ? 2.6 : 2.4); } catch (e) {} } });
    await a.waitForTimeout(1500); await a.screenshot({ path: SHOTS + 'tmechag_precinct_' + vp.tag + '.png' }); await a.evaluate(() => { try { window.__pc.cineF(null); } catch (e) {} });
    // once: the next visit says nothing new
    await a.waitForFunction(() => !self.__pcStg, null, { timeout: 12000 }).catch(() => {}); const n0 = await a.evaluate(() => (window.__pc.S.stat || {}).precNew || 0); await enter(a); await a.waitForTimeout(2200);
    const n1 = await a.evaluate(() => (window.__pc.S.stat || {}).precNew || 0); if (n1 !== n0) errs.push(vp.tag + ': the front desk announced the same thing twice');
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
