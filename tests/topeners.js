// covers academy/variety.js dispatchText (satisfaction 7, Mech-AH): the same call never gets the same dispatch line
// word for word twice in a week while the dispatcher has another opener. The same call sent as many times as the
// dispatcher has openers gives that many different lines; a reload (the week's memory is saved) doesn't repeat one.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
  await C.boot(a, { xp: 900, calls: 12, cfg: { sound: false, callCine: false } }, '&seed=7&calm');
  const r = await a.evaluate(() => { const pc = window.__pc, V = pc.VAR, n = (V.dispatcher().d.give || []).length, c = { title: 'Loud music complaint', where: 'Palmetto Row', text: 'Neighbor says the bass is shaking her windows.', prio: 3 }, out = []; for (let i = 0; i < n; i++) out.push(V.dispatchText(c).msg); return { n, out, uniq: new Set(out).size }; });
  console.log('openers', r.n, 'distinct', r.uniq);
  if (r.n < 3) errs.push('the dispatcher has too few openers to judge (' + r.n + ')'); else if (r.uniq < r.n) errs.push('the same call got the same line twice: ' + r.out.join(' | '));
  if (pe.length) errs.push('page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close();
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
