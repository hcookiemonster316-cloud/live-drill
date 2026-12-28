// covers academy/sours.js, academy/conduct.js, academy/shown2.js (satisfaction 77; Mech-AD): after a wrong choice,
// Castillo stands outside the station, arms folded, keeping you in view, with one line as you pass (asking before the
// hearing, telling after); where it happened, the people nearby turn their backs and one says so; nothing once three
// clean shifts have gone by.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=9&calm');
    await a.evaluate(() => { setInterval(() => { const pc = window.__pc; try { if (pc.curCall) pc.dropCall(); } catch (e) {} }, 100); }); /* a call the city sends meanwhile holds the street (never on a call): this test is about the street */
    await a.waitForFunction(() => !!globalThis.__pcSours, null, { timeout: 40000 }).catch(() => errs.push(vp.tag + ': sours.js never installed'));
    const drop = () => a.evaluate(() => { try { if (window.__pc.curCall) window.__pc.dropCall(); } catch (e) {} });
    const set = await a.evaluate(() => { const pc = window.__pc, S = pc.S, W = pc.W, P = pc.P, s = pc.MEM.shiftNo; pc.closeModal(); const st = W.lots.find((l) => l.door && /Patrol HQ/.test(l.name)), pl = W.lots.filter((l) => l.door && l.name && l !== st && Math.hypot(l.door[0] - st.door[0], l.door[1] - st.door[1]) > 30)[0];
      S.cond = S.cond || {}; S.cond.pending = [{ id: 'bribe', sh: s, seen: true, at: pl.name, title: 'Speeding driver' }]; S.cond.file = []; S.sour = [{ at: pl.name, did: W.did, sh: s }]; S.sourS = {}; P.inCar = false; P.path = []; P.x = st.door[0] + 8; P.y = st.door[1] + 2; return { st: st.door, pl: pl.door, name: pl.name }; });
    let ca = null; for (let i = 0; i < 40 && !ca; i++) { await drop(); ca = await a.evaluate(() => globalThis.__pcSours.castillo); if (!ca) await a.waitForTimeout(250); }
    if (!ca) errs.push(vp.tag + ': Castillo never stood at the station');
    const f1 = ca && ca.face; await a.evaluate((d) => { const P = window.__pc.P; P.x = d[0] - 1.2 - 3; P.y = d[1] + 1.6; }, set.st);
    let w = 0; for (let i = 0; i < 40 && !w; i++) { await drop(); w = await a.evaluate(() => (window.__pc.S.stat || {}).sourWatch || 0); if (!w) await a.waitForTimeout(150); }
    await a.waitForTimeout(1200); await a.screenshot({ path: SHOTS + 'tmechad_sour_watch_' + vp.tag + '.png' }); const ca2 = await a.evaluate(() => globalThis.__pcSours.castillo);
    if (!w) errs.push(vp.tag + ': Castillo had no word as you passed'); if (!ca2 || ca2.gest !== 'cross') errs.push(vp.tag + ': Castillo was not standing with her arms folded ' + JSON.stringify(ca2));
    // the place it happened: people turn their backs
    await a.waitForTimeout(3500); const cold = await a.evaluate(async (d) => { const pc = window.__pc, P = pc.P; P.x = d[0] + .5; P.y = d[1] + 1.5; try { pc.cineF(); } catch (e) {} await new Promise((r) => setTimeout(r, 1600)); /* the camera catches up, as it would on a walk */ const ps = pc.peds.filter((q) => !q.dog && !q.flag && !q.kid && !q.keep).slice(0, 3); ps.forEach((q, i) => { q.x = P.x + 1.5 + i; q.y = P.y + .8; q.path = []; q.wait = 5; }); for (let i = 0; i < 60 && !((pc.S.stat || {}).sourCold); i++) { try { if (pc.curCall) pc.dropCall(); } catch (e) {} await new Promise((r) => setTimeout(r, 150)); }
      await new Promise((r) => setTimeout(r, 900)); const me = (P.x - P.y); return { n: (pc.S.stat || {}).sourCold || 0, away: ps.filter((q) => (me - (q.x - q.y) >= 0 ? 1 : -1) === -q.face).length, gone: !globalThis.__pcSours.castillo }; }, set.pl);
    await a.screenshot({ path: SHOTS + 'tmechad_sour_cold_' + vp.tag + '.png' });
    if (!cold.n) errs.push(vp.tag + ': nobody said anything where it happened'); if (cold.away < 2) errs.push(vp.tag + ': the people there did not turn their backs ' + JSON.stringify(cold));
    // three shifts later it has passed
    const later = await a.evaluate(() => { const pc = window.__pc, S = pc.S; S.cond.pending = []; S.cond.file = [{ id: 'bribe', sev: 4, sh: pc.MEM.shiftNo - 4 }]; return globalThis.__pcSours.state(); });
    if (later) errs.push(vp.tag + ': it was still sour four shifts later');
    console.log(vp.tag, JSON.stringify({ ca, f1, w, ca2, cold }));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
