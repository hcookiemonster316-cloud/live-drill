// a case step with a call button on a phone (story shot tnodes_track, 412x915): the button sits on its own row under
// the step, and the case title and the step read in full (no ellipsis, no clipped line); the button is whole on screen.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  for (const [w, h] of [[412, 915], [360, 740]]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false } }, '&seed=4&calm');
    const r = await a.evaluate(() => { window.__pc.setPaused(true); window.__pc.hold && window.__pc.hold(true); const el = document.getElementById('objBar') || document.querySelector('.objBar'); el.hidden = false; el.style.display = ''; el.dataset.t = '__test'; el.innerHTML = '<i class="objArr">➤</i><span><small>Where the car went</small><b>Answer the crash call at Fifth and Harbor</b></span><em id="objD">1395 ft</em><button type="button" class="objCall" id="objCall">📱 Call Cadet Jordan Pike</button>';
      const q = (s) => el.querySelector(s), cut = (e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1, br = q('.objCall').getBoundingClientRect(), sr = q('span').getBoundingClientRect();
      return { title: cut(q('small')), step: cut(q('b')), btnOn: br.left >= 0 && br.right <= innerWidth && br.bottom <= innerHeight, below: br.top >= sr.bottom - 1, btnCut: cut(q('.objCall')), h: Math.round(el.getBoundingClientRect().height) }; });
    console.log(w + 'x' + h + ': ' + JSON.stringify(r)); if (r.title) errs.push(w + ': case title cut'); if (r.step) errs.push(w + ': step cut'); if (!r.btnOn || r.btnCut) errs.push(w + ': call button not whole'); if (!r.below) errs.push(w + ': button beside the step, not under it');
    await a.screenshot({ path: 'w_objcall_' + w + '.png' }); await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
