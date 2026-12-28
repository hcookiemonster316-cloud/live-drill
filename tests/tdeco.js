// covers academy/record.js, academy/world.js (satisfaction 93, Mech-AE): a block that trusts you dresses for the
// season (events.js lookSeason: a wreath over the holidays, lanterns in the fog weeks, bunting in summer, a welcome flag
// in the school months), a +7 block dresses a second storefront, a block that doesn't trust you never does, and the
// first time you walk past one in a season a neighbor says why (the shown stage) and it pays 3 RP; only once.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { cfg: { sound: false } }, '&seed=93&calm');
    await a.evaluate(() => { setInterval(() => { const pc = window.__pc; try { if (pc.curCall) pc.dropCall(); } catch (e) {} }, 100); });
    const set = await a.evaluate(async () => { const pc = window.__pc, W = pc.W, P = pc.P, did = W.did, sea = (await import('./events.js')).lookSeason(); pc.closeModal();
      const lots = W.lots.filter((l) => l.bld && l.bx != null && l.door).sort((p, q) => Math.hypot(p.door[0] - P.x, p.door[1] - P.y) - Math.hypot(q.door[0] - P.x, q.door[1] - P.y)); const stn = (l) => l.kind === 'hq' || /Patrol HQ|Substation|Police Station|Precinct/i.test(l.name || ''), sb = W.lots.filter(stn).map((l) => l.bx + ',' + l.by); const ks = [...new Set(lots.map((l) => l.bx + ',' + l.by))].filter((k) => !sb.includes(k)).slice(0, 3); /* the station's block is checked on its own below (Mech-AF) */
      pc.S.btrust = pc.S.btrust || {}; pc.S.btrust[did] = { [ks[0]]: 8, [ks[1]]: 4, [ks[2]]: -5 }; if (sb[0]) pc.S.btrust[did][sb[0]] = 8; pc.S.decoS = {}; pc.REC.dress(W, did);
      const of = (k) => W.props.filter((p) => p.rec && p.t === 'deco' && Math.floor((p.x - 2) / 11) + ',' + Math.floor((p.y - 2) / 11) === k).map((p) => p.v);
      const stDeco = sb[0] ? of(sb[0]) : []; let stBoard = []; if (sb[0]) { pc.S.btrust[did][sb[0]] = -8; pc.REC.dress(W, did); stBoard = W.props.filter((p) => p.rec && p.front && W.lots.some((l) => stn(l) && l.bld && Math.abs(p.y - (l.bld.y + l.bld.d)) < .3 && p.x >= l.bld.x && p.x <= l.bld.x + l.bld.w)).map((p) => p.t); pc.S.btrust[did][sb[0]] = 8; pc.REC.dress(W, did); }
      return { sea, ks, sb: sb[0], stDeco, stBoard, hi: of(ks[0]), mid: of(ks[1]), lo: of(ks[2]) }; });
    if (set.stDeco.length) errs.push(vp.tag + ': the station block got decorations on its curb ' + JSON.stringify(set.stDeco)); if (set.stBoard.length) errs.push(vp.tag + ': something was hung on the station front ' + JSON.stringify(set.stBoard));
    const want = { holiday: 'wreath', winter: 'lantern', summer: 'bunting', school: 'gflag' }[set.sea];
    if (!set.hi.length || !set.mid.length) errs.push(vp.tag + ': a trusting block did not dress for the season ' + JSON.stringify(set));
    if (set.lo.length) errs.push(vp.tag + ': a block that doubts you dressed up ' + JSON.stringify(set));
    if (!(set.hi.length >= 2) || !(set.hi.length > set.mid.length) && set.mid.length) errs.push(vp.tag + ': a +7 block did not dress a second storefront ' + JSON.stringify(set));
    if (![...set.hi, ...set.mid].some((v) => v === want || (want === 'wreath' && v === 'lantern'))) errs.push(vp.tag + ': the decorations do not match the season ' + set.sea + ' ' + JSON.stringify(set));
    // walk up to it: a neighbor's word, once, and 3 RP
    const xp0 = await a.evaluate(() => window.__pc.S.xp);
    const near = await a.evaluate(() => { const pc = window.__pc, W = pc.W, P = pc.P, d = W.props.find((p) => p.rec && p.t === 'deco'); if (!d) return null; P.x = d.x + 1.4; P.y = d.y + 1.6; const ped = (pc.peds || []).find((q) => !q.dog && !q.kid && !q.flag); if (ped) { ped.x = d.x + .6; ped.y = d.y + 1.2; ped.path = []; } pc.cam && (pc.cam.x = P.x); return { x: d.x, y: d.y, v: d.v }; });
    let seen = 0; for (let i = 0; i < 60 && !seen; i++) { seen = await a.evaluate(() => (window.__pc.S.stat || {}).decoSeen || 0); if (!seen) await a.waitForTimeout(200); }
    await a.waitForTimeout(1400); await a.screenshot({ path: SHOTS + 'tmechaf_deco_' + vp.tag + '.png' }); await a.waitForTimeout(1200);
    let paid = 0; for (let i = 0; i < 40 && paid < 3; i++) { paid = (await a.evaluate(() => window.__pc.S.xp)) - xp0; if (paid < 3) await a.waitForTimeout(200); } /* the 3 RP land after the line: wait for them */
    if (!seen) errs.push(vp.tag + ': no neighbor spoke at the dressed block ' + JSON.stringify(near)); if (!(paid >= 3)) errs.push(vp.tag + ': no RP for the dressed block (' + paid + ')');
    await a.evaluate(() => { const pc = window.__pc; pc.P.x += .5; }); await a.waitForTimeout(6500); const again = await a.evaluate(() => (window.__pc.S.stat || {}).decoSeen || 0); if (again !== seen) errs.push(vp.tag + ': the neighbor spoke again in the same season');
    console.log(vp.tag, JSON.stringify({ set, near, seen, paid }));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
