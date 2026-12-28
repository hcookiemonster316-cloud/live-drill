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
    await a.evaluate(() => window.__pc.late.radio('Dispatch', 'Units be advised, the Fifth Street signal is out again.')); /* the city's chatter, mid-moment: it waits (Mech-AF) */
    await a.waitForTimeout(1200); await a.screenshot({ path: SHOTS + 'tmechaf_sour_watch_' + vp.tag + '.png' });
    const lk = await a.evaluate(() => { const B = (window.__pc.POL || {}).barks || [], r = document.getElementById('radio'); return { said: B.filter((b) => b.stg).map((b) => b.text), stg: !!self.__pcStg, radioOp: r ? +getComputedStyle(r).opacity : 1, radioTxt: r ? r.textContent : '' }; });
    if (lk.said.some((t) => /^\s*\(/.test(String(t)))) errs.push(vp.tag + ': a stage direction was spoken in the bubble ' + JSON.stringify(lk.said));
    if (lk.stg && lk.radioOp > .05) errs.push(vp.tag + ': the radio box stayed up over her moment');
    if (lk.stg && /Fifth Street signal/.test(lk.radioTxt)) errs.push(vp.tag + ': dispatch talked over her moment');
    await a.waitForFunction(() => !self.__pcStg, null, { timeout: 15000 }).catch(() => {}); await a.waitForFunction(() => /Fifth Street signal/.test((document.getElementById('radio') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => errs.push(vp.tag + ': the held radio line never came back after her moment')); const ca2 = await a.evaluate(() => globalThis.__pcSours.castillo);
    if (!w) errs.push(vp.tag + ': Castillo had no word as you passed'); if (!ca2 || ca2.gest !== 'cross') errs.push(vp.tag + ': Castillo was not standing with her arms folded ' + JSON.stringify(ca2));
    // the place it happened: people turn their backs
    await a.waitForTimeout(3500); const cold = await a.evaluate(async (d) => { const pc = window.__pc, P = pc.P; P.x = d[0] + .5; P.y = d[1] + 1.5; try { pc.cineF(); } catch (e) {} await new Promise((r) => setTimeout(r, 1600)); /* the camera catches up, as it would on a walk */ const ps = pc.peds.filter((q) => !q.dog && !q.flag && !q.kid && !q.keep).slice(0, 3); ps.forEach((q, i) => { q.x = P.x + 1.5 + i; q.y = P.y + .8; q.path = []; q.wait = 5; }); for (let i = 0; i < 60 && !((pc.S.stat || {}).sourCold); i++) { try { if (pc.curCall) { pc.dropCall(); pc.holdCalls(600); } } catch (e) {} /* dropCall leaves dispatch's countdown at zero: hold it, or the next call is up a frame later (CI 52406103601: call true every look) */ await new Promise((r) => setTimeout(r, 150)); }
      await new Promise((r) => setTimeout(r, 900)); const me = (P.x - P.y); const sw = globalThis.__pcShown, why = [...document.querySelectorAll('.cutscene, .cn, .brief.sc:not(.out), .lorePop, .rv, .ntCard, .tCard')].map((x) => x.className).concat(['modal', 'dlg', 'banner'].filter((i) => { const x = document.getElementById(i); return x && !x.hidden && x.getClientRects().length; })); return { n: (pc.S.stat || {}).sourCold || 0, quiet: sw && sw.quiet(), stg: sw && sw.stage(), why: why.join(','), call: !!pc.curCall, near: pc.peds.filter((q) => Math.hypot(q.x - P.x, q.y - P.y) < 7).length, away: ps.filter((q) => (me - (q.x - q.y) >= 0 ? 1 : -1) === -q.face).length, gone: !globalThis.__pcSours.castillo }; }, set.pl);
    await a.screenshot({ path: SHOTS + 'tmechad_sour_cold_' + vp.tag + '.png' });
    if (!cold.n) errs.push(vp.tag + ': nobody said anything where it happened ' + JSON.stringify(cold)); if (cold.away < 2) errs.push(vp.tag + ': the people there did not turn their backs ' + JSON.stringify(cold));
    // three shifts later it has passed
    const later = await a.evaluate(() => { const pc = window.__pc, S = pc.S; S.cond.pending = []; S.cond.file = [{ id: 'bribe', sev: 4, sh: pc.MEM.shiftNo - 4 }]; return globalThis.__pcSours.state(); });
    if (later) errs.push(vp.tag + ': it was still sour four shifts later');
    console.log(vp.tag, JSON.stringify({ ca, f1, w, ca2, cold }));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  { // Justice Row, the courthouse district: she waits at that district's own station door (its Substation; the County
    // Courthouse steps only where a district has no station, which none of the five has today) (Mech-AE's untested case, Mech-AF)
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { home: 4, unlocked: [0, 1, 2, 3, 4], cfg: { sound: false, callCine: false } }, '&seed=9&calm'); await a.evaluate(() => { setInterval(() => { const pc = window.__pc; try { if (pc.curCall) pc.dropCall(); } catch (e) {} }, 100); });
    await a.waitForFunction(() => !!globalThis.__pcSours, null, { timeout: 40000 }).catch(() => {});
    const set = await a.evaluate(() => { const pc = window.__pc, S = pc.S, W = pc.W, P = pc.P, s = pc.MEM.shiftNo; pc.closeModal(); const st = W.lots.find((l) => l.door && /Patrol HQ|Substation|Police Station|Precinct/i.test(l.name || '')) || W.lots.find((l) => l.door && /^(County )?Courthouse$/i.test(l.name || '')); if (!st) return { did: W.did, none: W.lots.filter((l) => l.door).map((l) => l.name).slice(0, 8) };
      S.cond = S.cond || {}; S.cond.pending = [{ id: 'bribe', sh: s, seen: true, at: st.name, title: 'Speeding driver' }]; S.cond.file = []; S.sour = []; S.sourS = {}; P.inCar = false; P.path = []; P.x = st.door[0] - 4.2; P.y = st.door[1] + 1.6; return { did: W.did, door: st.door, name: st.name, stn: W.lots.filter((l) => l.door && /Patrol HQ|Substation|Police Station|Precinct/i.test(l.name || "")).map((l) => [l.name, l.kind, l.door]) }; });
    if (!set.door) errs.push('justice row: no station door ' + JSON.stringify(set)); else {
      let ca = null; for (let i = 0; i < 40 && !ca; i++) { ca = await a.evaluate(() => globalThis.__pcSours.castillo); if (!ca) await a.waitForTimeout(250); }
      if (!ca) errs.push('justice row: Castillo never stood at the station'); else { const d = Math.hypot(ca.x - set.door[0], ca.y - set.door[1]); if (d > 2.5) errs.push('justice row: Castillo stood ' + d.toFixed(1) + ' from the station door');
        const walk = await a.evaluate(() => { const W = window.__pc.W, c = globalThis.__pcSours.castillo; return !(W.isWall ? W.isWall(c.x, c.y) : false); }); if (!walk) errs.push('justice row: Castillo stood inside a wall'); }
      const card = await a.evaluate(() => !!document.querySelector('.tCard')); let w = 0, under = false; for (let i = 0; i < 160 && !w; i++) { const q = await a.evaluate(() => [(window.__pc.S.stat || {}).sourWatch || 0, !!document.querySelector('.tCard')]); w = q[0]; if (w && q[1]) under = true; if (!w) await a.waitForTimeout(150); } if (under) errs.push('justice row: Castillo spoke under the shift title card');
      await a.waitForTimeout(1200); await a.screenshot({ path: SHOTS + 'tmechaf_sour_court_phone.png' }); if (!w) errs.push('justice row: Castillo had no word at the station door');
      console.log('justice row', JSON.stringify({ set, ca, w, card })); }
    if (pe.length) errs.push('justice row page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
