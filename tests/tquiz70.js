// a question on a phone never takes more than 70% of the screen (mobile rec 176): a seeded run of call scenes at 390x664
// and 320x568 (touch); every time a question's answers are up, the dialogue panel's height is measured against the
// screen, and the four answers are all on screen without scrolling.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  for (const [w, h] of [[390, 664], [320, 568]]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false } }, '&seed=27&calm');
    await a.evaluate(() => { window.__qm = []; const look = () => { const d = document.getElementById('dlg'); if (!d || d.hidden) return; const o = d.querySelector('.dlgOpts.q'); if (!o) return; const p = d.querySelector('.dlgPanel').getBoundingClientRect(), bs = [...o.querySelectorAll('[data-k]')], off = bs.filter((x) => { const r = x.getBoundingClientRect(); return r.bottom > innerHeight + 1 || r.top < 0; }).length;
      const k = (d.querySelector('.dlgQ') || {}).textContent || ''; if (off && !window.__qshot) { window.__qshot = 1; window.__qinfo = [...d.querySelectorAll('.dlgPanel *')].filter((e) => e.children.length < 3 && e.getBoundingClientRect().height > 20).slice(0, 12).map((e) => (e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().height)).join(' '); } if (!window.__qm.some((q) => q.k === k.slice(0, 50))) window.__qm.push({ k: k.slice(0, 50), f: +(p.height / innerHeight).toFixed(3), off, n: bs.length }); else { const q = window.__qm.find((x) => x.k === k.slice(0, 50)); if (q) { q.f = Math.max(q.f, +(p.height / innerHeight).toFixed(3)); q.off = Math.max(q.off, off); } } };
      new MutationObserver(() => requestAnimationFrame(look)).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] }); });
    for (let i = 0; i < 6; i++) { const t = await C.open(a); if (!t) break; await C.play(a); await C.clear(a); if ((await a.evaluate(() => window.__qm.length)) >= 4) break; }
    const qm = await a.evaluate(() => window.__qm); if (process.env.DBG) console.log(await a.evaluate(() => window.__qinfo)); await a.screenshot({ path: 'w_quiz70_' + w + '.png' }); console.log(w + 'x' + h + ': ' + qm.length + ' questions; tallest ' + Math.max(0, ...qm.map((q) => q.f)) + ' of the screen'); qm.forEach((q) => console.log('   ' + q.f + (q.off ? ' (' + q.off + ' answers off screen)' : '') + '  ' + q.k));
    if (!qm.length) errs.push(w + ': no question came up'); qm.forEach((q) => { if (q.f > .7) errs.push(w + ': a question took ' + Math.round(q.f * 100) + '% of the screen'); if (q.off) errs.push(w + ': ' + q.off + ' answers off screen'); });
    await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
