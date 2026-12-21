// the foot chase held upright (mobile recs 51, 219): on a phone in portrait (412x915 and 390x844, touch) the block turns
// to portrait, the canvas is at least 356 x 560, corners sit 80 px or more apart, LOOK and Call it out are 64 px thumb
// buttons in the two bottom corners, and a seeded chase can be run to its end by swipes alone. Sideways keeps the old block.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  for (const [w, h] of [[412, 915], [390, 844]]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.625 })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false } }, '&seed=19&calm');
    await a.evaluate(() => { window.__r = null; window.__fc = window.__pc.late.FOOT.open({ where: 'Bay St' }, (r) => { window.__r = r || { walked: 1 }; }); }); await a.waitForTimeout(700);
    const m = await a.evaluate(() => { const f = window.__fc, cv = document.querySelector('.footG .fcCv').getBoundingClientRect(), bt = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.left), Math.round(innerWidth - r.right), Math.round(innerHeight - r.bottom)]; };
      return { port: f.port, cv: [Math.round(cv.width), Math.round(cv.height)], gap: f.nodeGap(), look: bt('.fcLook'), call: bt('.fcCall') }; });
    console.log(w + 'x' + h + ': ' + JSON.stringify(m)); await a.screenshot({ path: 'w_footport_' + w + '.png' });
    if (!m.port) errs.push(w + ': the chase did not turn to portrait'); if (m.cv[0] < 356 || m.cv[1] < 560) errs.push(w + ': canvas ' + m.cv.join('x')); if (m.gap < 80) errs.push(w + ': corners ' + m.gap + ' px apart');
    for (const [k, v] of [['LOOK', m.look], ['Call it out', m.call]]) if (v[0] < 64 || v[1] < 64) errs.push(w + ': ' + k + ' is ' + v[0] + 'x' + v[1]);
    if (m.look[2] > m.call[2]) errs.push(w + ': LOOK is not on the left');
    // run it by swipes: toward the suspect, the way a player would read the turned block
    const cvb = await a.evaluate(() => { const r = document.querySelector('.footG .fcCv').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    for (let i = 0; i < 80 && !(await a.evaluate(() => window.__fc.state.over)); i++) {
      const d = await a.evaluate(() => { const s = window.__fc.state, cr = (q) => [q % 7, Math.floor(q / 7)], [mc, mr] = cr(s.me.to != null ? s.me.to : s.me.at), [sc, sr] = cr(s.sus.to); const dc = sc - mc, dr = sr - mr; return Math.abs(dc) >= Math.abs(dr) ? [0, Math.sign(dc) || 1] : [Math.sign(dr), 0]; }); /* the block's columns run down the screen when turned */
      const c = await a.context().newCDPSession(a); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cvb[0], y: cvb[1] }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cvb[0] + d[0] * 60, y: cvb[1] + d[1] * 60 }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await c.detach();
      await a.waitForTimeout(250); }
    const st = await a.evaluate(() => ({ over: window.__fc.state.over, d: Math.round(window.__fc.state.d) })); console.log(w + ': chase by swipes ' + (st.over ? 'ran to its end' : 'still going, ' + st.d + ' apart')); if (!st.over) errs.push(w + ': the chase did not end by swipes');
    await a.screenshot({ path: 'w_footport_' + w + '_end.png' }); await a.close(); }
  { const a = await (await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })).newPage(); await C.boot(a, { cfg: { sound: false } }, '&seed=19&calm'); const p = await a.evaluate(() => window.__pc.late.FOOT.open({}, () => {}).port); console.log('844x390: ' + (p ? 'portrait' : 'the sideways block')); if (p) errs.push('sideways got the portrait block'); await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
