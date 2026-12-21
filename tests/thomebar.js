// the home indicator zone stays free in landscape (mobile rec 156): on phones held sideways (844x390 and 750x342, touch)
// nothing you can press has its bottom edge within 21 px of the screen's bottom (plus the safe inset), on the street, with
// a call card up, and in a conversation. The real indicator's inset can only be measured on a device; here it is 0.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  for (const [w, h] of [[844, 390], [750, 342]]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false } }, '&seed=9&calm');
    const low = (tag) => a.evaluate((tag) => { const H = innerHeight, sb = parseFloat(getComputedStyle(document.body).getPropertyValue('--safe-b')) || 0, out = [];
      document.querySelectorAll('button, [role="button"], a[href], input, select, .hBtn, [data-i]').forEach((el) => { if (el.closest('[hidden]') || el.disabled) return; const r = el.getBoundingClientRect(), cs = getComputedStyle(el); if (!r.width || !r.height || cs.visibility === 'hidden' || +cs.opacity === 0 || r.bottom <= 0 || r.top >= H || r.right <= 0 || r.left >= innerWidth) return; let p = el; while (p && p !== document.body) { const s = getComputedStyle(p); if (s.pointerEvents === 'none' || +s.opacity === 0) return; p = p.parentElement; } if (r.bottom > H - 21 - sb) out.push((el.id || el.className || el.tagName).toString().slice(0, 30) + ' @' + Math.round(H - r.bottom) + 'px'); }); return out.map((x) => tag + ': ' + x); }, tag);
    const pass = async (tag) => { const l = await low(w + 'x' + h + ' ' + tag); console.log(w + 'x' + h + ' ' + tag + ': ' + (l.length ? l.join(', ') : 'clear')); errs.push(...l); };
    await a.evaluate(() => document.querySelectorAll('.lorePop').forEach((x) => x.remove())); await pass('street'); await a.screenshot({ path: 'w_homebar_' + w + '_street.png' });
    const t = await C.open(a); if (t) { await a.waitForTimeout(900); await pass('call scene'); await a.screenshot({ path: 'w_homebar_' + w + '_call.png' }); await C.clear(a); }
    await a.evaluate(() => { window.__pc.dialogue([['castillo', 'A word.'], ['choice', [{ t: '"Sure."', reply: [['castillo', 'Good.']] }, { t: '"Later."', reply: [['castillo', 'Fine.']] }]]], () => {}); }); await a.waitForTimeout(500); await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(700); await pass('conversation'); await a.screenshot({ path: 'w_homebar_' + w + '_talk.png' });
    await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
