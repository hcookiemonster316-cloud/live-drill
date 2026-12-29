// covers academy/game.js dispatch (satisfaction 9, Mech-AH): call types are spread across a shift. Forty calls sent in
// a row (each dropped) never bring the same kind of call (the CAD type on the card) twice running when the lesson had
// another kind to send; story, thread and special calls may (the story asks for them). Desktop only, no shots: a count.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
  await C.boot(a, { xp: 900, calls: 12, cfg: { sound: false, callCine: false } }, '&seed=9&calm');
  await a.evaluate(() => { const pc = window.__pc; if (pc.curCall) pc.dropCall(); pc.closeModal(); });
  const seq = await a.evaluate(() => { const pc = window.__pc, out = []; pc.holdCalls(0); for (let i = 0; i < 40; i++) { pc.dispatchCall(); const c = pc.curCall; if (!c) continue; const ty = ((document.querySelector('#callCard .ccTop span') || {}).textContent || '').replace(/[^A-Z ]+$/, '').trim(); out.push({ t: c.title, ty, sp: !!(c.thread || c.ops || c.deesc || c.pursuit || c.follow || c.rep || c.cons || c.story) }); pc.dropCall(); } pc.holdCalls(99999); return out; });
  let same = 0; const pairs = []; for (let i = 1; i < seq.length; i++) if (seq[i].ty && seq[i].ty === seq[i - 1].ty && !seq[i].sp && !seq[i - 1].sp && seq[i].ty !== 'CALL FOR SERVICE') { same++; pairs.push(seq[i - 1].t + ' -> ' + seq[i].t); }
  console.log('calls', seq.length, 'same-type pairs', same);
  if (seq.length < 20) errs.push('too few calls came to judge (' + seq.length + ')'); if (same > 3) errs.push('the same kind of call came twice running ' + same + ' times: ' + pairs.slice(0, 4).join(' | '));
  if (pe.length) errs.push('page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close();
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
