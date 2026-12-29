// covers academy/game.js spreadT, academy/mechb.js (satisfaction 8, Mech-AH): each shift has at least one kind of call
// the player has never handled in this district. After the shift's second call, the next routine call is one whose kind
// isn't in the district's record (S.fstD), once a shift.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
  await C.boot(a, { xp: 900, calls: 12, fst: {}, fstD: {}, cfg: { sound: false, callCine: false } }, '&seed=8&calm');
  await a.evaluate(() => { const pc = window.__pc; if (pc.curCall) pc.dropCall(); pc.closeModal(); });
  const r = await a.evaluate(() => { const pc = window.__pc, SS = pc.SS, k = (t) => String(t).split(':')[0].trim().toLowerCase().slice(0, 48); pc.holdCalls(0); SS.nov = 1;
    for (let i = 0; i < 12; i++) { pc.dispatchCall(); if (pc.curCall) pc.dropCall(); } /* a record of kinds seen here (the card writes it) */
    const F = Object.assign({}, (pc.S.fstD || {})[pc.W.did] || {}); SS.nov = 0; SS.calls = 3; let got = null; for (let i = 0; i < 10 && !got; i++) { pc.dispatchCall(); const c = pc.curCall; if (c && !(c.thread || c.ops || c.deesc || c.pursuit || c.follow || c.rep || c.cons)) got = c.title; if (c) pc.dropCall(); }
    pc.holdCalls(99999); return { seen: Object.keys(F).length, got, novel: got ? !F[k(got)] : null, nov: SS.nov }; });
  console.log(JSON.stringify(r));
  if (!r.seen) errs.push('no record of kinds seen in the district'); if (!r.got) errs.push('no routine call came'); else if (!r.novel) errs.push('the shift\'s new kind of call was one already seen here ' + JSON.stringify(r)); if (r.nov !== 1) errs.push('the novelty was not spent for the shift');
  if (pe.length) errs.push('page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close();
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
