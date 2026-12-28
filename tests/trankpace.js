// covers academy/rewards.js, academy/career21.js (rank pace, first-hour playtest; Mech-AD): a brand-new cadet's ranks
// follow calls, not the tutorial's steps. The variety bonus doesn't count the tutorial or a new cadet's first two calls,
// the capstone call waits out day one (the seventh call), and the variety banner no longer prints "+N RP" (the award
// flies to the counter, satisfaction 82).
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const b = await chromium.launch(); const errs = []; const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
  await C.boot(a, { xp: 0, calls: 0, newCad: 1, stat: {}, cfg: { sound: false } }, '&seed=3&calm');
  const r = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, w = (ms) => new Promise((r) => setTimeout(r, ms)); const ban = []; const bn = document.getElementById('banner');
    const ob = new MutationObserver(() => { if (bn && !bn.hidden) ban.push(bn.innerText.replace(/\s+/g, ' ')); }); if (bn) ob.observe(bn, { subtree: true, childList: true, characterData: true, attributes: true });
    S.newCad = 1; S.calls = 0; S.vary = null; for (const k of ['small talk', 'shift order', 'arrest made', 'pursuit ended']) pc.award(10, k); await w(300); const early = S.vary ? S.vary.paid || 0 : 0, kinds0 = S.vary ? Object.keys(S.vary.k).length : 0;
    S.calls = 3; for (const k of ['small talk', 'shift order', 'arrest made']) pc.award(10, k); await w(1500); const paid = S.vary ? S.vary.paid || 0 : 0;
    const M = await import('/academy/career21.js'); let ok = false; for (let i = 0; i < 300 && !ok; i++) { try { M.capDue(); ok = true; } catch (e) { await w(100); } } if (!ok) return { inst: 0, sig: !!globalThis.__sigP }; /* career20 installs it a while after boot */ S.xp = 190; const at3 = M.capDue(); S.calls = 7; const at7 = M.capDue(); ob.disconnect();
    return { early, kinds0, paid, at3, at7, rank: pc.L.rankFull(190).sub, ban: ban.filter((x) => /kinds of work/.test(x)).slice(0, 2) , src: /different kinds of work today\. \+|least-worked track today\. \+\d|Bonus: ' \+ \(15/.test(await (await fetch('/academy/rewards.js')).text()) }; });
  console.log(JSON.stringify(r)); if (r.inst === 0) { console.log('ERRORS career21.js never installed ' + JSON.stringify(r)); process.exit(1); }
  if (r.early || r.kinds0) errs.push('the variety bonus counted a new cadet\'s work before the third call ' + JSON.stringify(r));
  if (r.paid !== 3) errs.push('three kinds after the third call did not pay the variety bonus ' + JSON.stringify(r));
  if (r.at3) errs.push('the capstone call was due on day one (call 3)'); if (!r.at7) errs.push('the capstone call never came due at rank 10 after the seventh call');
  if (r.src || r.ban.some((x) => /\+\d+ RP/.test(x))) errs.push('a rewards banner still prints +N RP ' + (r.ban[0] || '')); /* the banner itself waits out a new cadet's first shift, so the text is checked at its source */
  if (pe.length) errs.push('page errors: ' + pe.slice(0, 2).join(' / ')); await b.close();
  if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); } console.log('no errors');
})();
