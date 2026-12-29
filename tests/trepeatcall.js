// covers academy/repeatcall.js, academy/career19.js, academy/howto.js (satisfaction 5, Mech-AI): a kind of call that
// comes back goes to another place of its kind nearby. The first noise call at a laundromat is left where dispatch put
// it; the same call again goes to a different laundromat (the card and the pin follow); a call whose own words name its
// place stays put. Phone and desktop shots of the moved call's card.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { xp: 900, calls: 30, cfg: { sound: false, callCine: false } }, '&seed=55&calm');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
    const ok = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; for (let i = 0; i < 120 && !MB._rpt; i++) await new Promise((r) => setTimeout(r, 250)); return !!MB._rpt; });
    if (!ok) { errs.push(vp.tag + ': repeatcall.js never loaded'); await ctx.close(); continue; }
    const r = await a.evaluate(async () => { const pc = window.__pc, MB = (await import('./mechb.js')).MB, W = pc.W, kind = ['laundromat', 'cafe', 'pizza', 'barber', 'books'].find((k) => W.lots.filter((l) => l.kind === k && l.door && l.name).length >= 2), L = W.lots.filter((l) => l.kind === kind && l.door && l.name).sort((x, y) => Math.hypot(x.door[0] - pc.P.x, x.door[1] - pc.P.y) - Math.hypot(y.door[0] - pc.P.x, y.door[1] - pc.P.y));
      const mk = (text) => ({ title: 'Loud music complaint', prio: 3, text: text || 'A neighbor says the music has been going for an hour.', x: L[0].door[0] + .5, y: L[0].door[1] + .5, where: L[0].name, kind, accepted: false });
      const c1 = mk(); MB.reach(c1); const c2 = mk(); MB.reach(c2); const c3 = mk('Music again at ' + L[0].name + '. Same caller.'); MB.reach(c3);
      return { kind, first: c1.where, second: c2.where, moved: !!c2.rptMoved, third: c3.where, at: [c2.x, c2.y], door: L.find((l) => l.name === c2.where) && L.find((l) => l.name === c2.where).door, stat: (pc.S.stat || {}).rptMoved || 0 }; });
    if (r.first === r.second || !r.moved) errs.push(vp.tag + ': the repeat came back at the same place ' + JSON.stringify(r));
    if (r.third !== r.first) errs.push(vp.tag + ': a call that names its place was moved ' + JSON.stringify(r));
    if (!r.door || Math.abs(r.at[0] - r.door[0] - .5) > .01) errs.push(vp.tag + ': the moved call is not at its new door ' + JSON.stringify(r));
    if (!r.stat) errs.push(vp.tag + ': the How to Play stat did not count');
    // the card for a moved call, as the player sees it
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(0); });
    let seen = null; for (let i = 0; i < 30 && !seen; i++) { seen = await a.evaluate(() => { const pc = window.__pc; pc.dispatchCall(); const c = pc.curCall; if (c && c.rptMoved) return c.where; if (c) pc.dropCall(); return null; }); }
    await a.waitForTimeout(800); await a.screenshot({ path: SHOTS + 'tmechai_repeatcall_' + vp.tag + '.png' }); console.log(vp.tag, JSON.stringify(r), 'live moved:', seen);
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
