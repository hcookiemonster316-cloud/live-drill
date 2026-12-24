// covers academy/board.js
// covers academy/index.html (mobile rec 178): quiz answers are big enough to hit while reading. On 320x568, 360x740 and
// 412x915 every answer row is 48 px or taller (52 where there's room: 412x915), the gap between rows is 8 px or more,
// the whole row is the target (a tap at its far right edge answers), and the letter badge is 20 px on the 320 phone.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  for (const [w, h, min] of [[320, 568, 48], [360, 740, 48], [412, 915, 52]]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=9&calm');
    let got = false; for (let tr = 0; tr < 3 && !got; tr++) { if (tr) { await C.clear(a); for (let q = 0; q < 6 && !(await a.evaluate(() => document.getElementById('dlg').hidden)); q++) { await a.keyboard.press('Escape'); await a.waitForTimeout(300); } } await C.open(a); /* a call without a question: another */
    for (let i = 0; i < 60 && !got; i++) { got = await a.evaluate(() => document.querySelectorAll('#dlg .dlgOpts.q [data-k]:not([disabled])').length > 1); if (got) break; await a.evaluate(() => { const ch = document.querySelector('#dlg .dlgOpts:not(.q) [data-k]:not([disabled])'); if (ch) ch.click(); else document.getElementById('dlg').click(); }); await a.waitForTimeout(250); } }
    if (!got) { errs.push(w + ': no quiz came up in three calls'); await a.close(); continue; } await a.waitForTimeout(700);
    const r = await a.evaluate(() => { const bs = [...document.querySelectorAll('#dlg .dlgOpts.q [data-k]')], rs = bs.map((x) => x.getBoundingClientRect()), gaps = rs.slice(1).map((q, i) => Math.round(q.top - rs[i].bottom)), kk = document.querySelector('#dlg .dlgOpts.q .kk'); const last = rs[rs.length - 1]; const hit = document.elementFromPoint(last.right - 4, last.top + last.height / 2); return { h: rs.map((q) => Math.round(q.height)), gaps, kk: kk ? Math.round(kk.getBoundingClientRect().width) : 0, edge: !!(hit && hit.closest('[data-k]') === bs[bs.length - 1]), inView: rs.every((q) => q.bottom <= innerHeight && q.top >= 0) }; });
    console.log(w + 'x' + h + ': ' + JSON.stringify(r)); await a.screenshot({ path: 'w_quizrows_' + w + '.png' });
    if (r.h.some((x) => x < min)) errs.push(w + ': an answer row under ' + min + ' px (' + r.h + ')'); if (r.gaps.some((g) => g < 8)) errs.push(w + ': rows ' + r.gaps + ' px apart'); if (!r.edge) errs.push(w + ': the row edge is not the target'); if (w === 320 && r.kk > 20) errs.push('the badge is ' + r.kk + ' px on the 320 phone');
    await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
