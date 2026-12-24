// covers academy/rewards.js (what paid, on the meter it filled: the 500-mechanics audit's silent rewards)
// an award puts one short line on the ID card's rank line naming the RP, the pay and the source; a second award within
// two seconds adds to the same line instead of stacking another; no toast comes with it; the line fades on its own.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  for (const [w, h, t] of [[1366, 768, 0], [412, 915, 1]]) { const a = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: !!t, hasTouch: !!t })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=9&calm');
    const r = await a.evaluate(async () => { const pc = window.__pc, toast0 = document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent; pc.award(12, 'small talk'); await new Promise((ok) => setTimeout(ok, 500)); pc.award(10, 'citizen contact'); await new Promise((ok) => setTimeout(ok, 400));
      const L = document.querySelectorAll('.rwLine'), e = L[0], R = e && e.getBoundingClientRect(), card = document.getElementById('hRank').closest('.hCard').getBoundingClientRect(), tt = document.getElementById('toast');
      const out = { n: L.length, text: e && e.textContent, on: e && e.classList.contains('on'), near: e && R.top >= card.top - 1 && R.bottom <= card.bottom + 1 && R.left >= card.left - 1 && R.right <= card.right + 1, toast: !tt.hidden && tt.textContent !== toast0 ? tt.textContent : '' }; await new Promise((ok) => setTimeout(ok, 3400)); out.gone = e && !e.classList.contains('on'); return out; });
    console.log(w + 'x' + h + ': ' + JSON.stringify(r)); if (!r.near) console.log(await a.evaluate(() => { const e = document.querySelector('.rwLine').getBoundingClientRect(), c = document.getElementById('hRank').closest('.hCard').getBoundingClientRect(); return JSON.stringify([e.left, e.top, e.right, e.bottom, c.left, c.top, c.right, c.bottom].map(Math.round)); })); if (r.n !== 1) errs.push(w + ': ' + r.n + ' reward lines'); if (!/^\+\d+ RP · \$\d+ · citizen contact$/.test(r.text || '')) errs.push(w + ': the line reads "' + r.text + '"'); if (!r.on) errs.push(w + ': the line is not showing'); if (!r.near) errs.push(w + ': the line is not on the rank card'); if (/RP/.test(r.toast)) errs.push(w + ': a toast came with it'); if (!r.gone) errs.push(w + ': the line did not fade');
    await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
