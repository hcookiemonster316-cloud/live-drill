// covers academy/index.html (mobile rec 92): on a 412x915 and a 360x740 phone, a card's main action sits in the bottom
// 15% of the screen (cards rise from the bottom edge), the pause page's Resume is a full-width 56 px footer there, and
// the last tile of the pause menu can still be scrolled clear of it.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  for (const [w, h] of [[412, 915], [360, 740]]) { const a = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=9&calm');
    const m = await a.evaluate(() => { window.__pc.openModal('<h2>Uniform inspection</h2><p>Your sergeant checks your gear.</p><div class="qAct"><button type="button" id="xGo">Hit the street</button></div>'); return new Promise((r) => setTimeout(() => { const q = document.getElementById('xGo').getBoundingClientRect(); r((q.top + q.height / 2) / innerHeight); }, 600)); });
    await a.evaluate(() => window.__pc.closeModal()); await a.waitForTimeout(300);
    await a.evaluate(() => document.getElementById('bPause').click()); await a.waitForSelector('.pmResume', { timeout: 4000 }); await a.waitForTimeout(500);
    const p = await a.evaluate(() => { const r = document.querySelector('.pmResume').getBoundingClientRect(), ts = [...document.querySelectorAll('.pmT')], last = ts[ts.length - 1]; const sc = document.querySelector('.ixBody') || last.closest('[class]'); sc.scrollTop = sc.scrollHeight; const L = last.getBoundingClientRect(); return { c: (r.top + r.height / 2) / innerHeight, h: Math.round(r.height), w: Math.round(r.width), hid: L.bottom > r.top + 1 && L.top < r.bottom ? Math.round(L.bottom - r.top) : 0, top: Math.round(r.top) }; });
    console.log(w + 'x' + h + ': card action at ' + m.toFixed(2) + ', Resume ' + JSON.stringify(p)); await a.screenshot({ path: 'w_phonefoot_' + w + '.png' });
    if (m < .85) errs.push(w + ': card action at ' + m.toFixed(2) + ' of the height'); if (p.c < .85) errs.push(w + ': Resume at ' + p.c.toFixed(2)); if (p.h < 56 || p.w < w - 40) errs.push(w + ': Resume is ' + p.w + 'x' + p.h); if (p.hid) errs.push(w + ': the last tile stays under Resume'); await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
