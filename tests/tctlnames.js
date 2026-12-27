// covers academy/index.html (mobile rec 464): every visible control has a name a screen reader can say, on the street in
// portrait and landscape on a phone (the landscape action bar is icon-only: its words stay for screen readers), and in the
// pause menu.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const unnamed = () => [...document.querySelectorAll('button,a[href],input,select,textarea,[role=button],[tabindex]:not([tabindex="-1"])')].filter((e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < .05 || e.closest('[hidden],[aria-hidden="true"]')) return false;
  const nm = (e.getAttribute('aria-label') || '').trim() || (e.getAttribute('aria-labelledby') ? 'x' : '') || (e.innerText || '').trim() || (e.getAttribute('title') || '').trim() || (e.placeholder || '').trim() || (e.labels && e.labels[0] ? e.labels[0].innerText.trim() : ''); return nm.length < 2; }).map((e) => e.tagName + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : ''));
(async () => { const errs = []; const b = await chromium.launch();
  for (const [W, H] of [[390, 844], [844, 390], [375, 667]]) { const a = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=9&calm'); await a.waitForFunction(() => document.querySelectorAll('.hBot button').length > 3, null, { timeout: 30000 }); await a.waitForTimeout(800);
    const st = await a.evaluate(unnamed); if (st.length) errs.push(W + 'x' + H + ' street: ' + st.slice(0, 6).join(', '));
    await a.keyboard.press('Escape'); await a.waitForTimeout(600); const pz = await a.evaluate(unnamed); if (pz.length) errs.push(W + 'x' + H + ' pause: ' + pz.slice(0, 6).join(', '));
    console.log(W + 'x' + H + ': street ' + st.length + ', pause ' + pz.length + ' unnamed'); await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 8).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
