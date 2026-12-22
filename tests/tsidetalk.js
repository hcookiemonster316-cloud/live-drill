// a conversation on a sideways phone (mobile rec 160): the talk is a right-hand column (about 52% of the width, full
// height) and the scene plays in the left half. On a call's stage the cast stands whole in the left half (canvas left of
// the column, the one you're talking to inside it); on the street the camera slides so you stand left of the column.
// The radio line and the narration sit in the left half, clear of the column.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  for (const [w, h] of [[844, 390], [750, 342]]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage(); a.on('pageerror', (e) => errs.push(e.message)); const tag = w + 'x' + h;
    await C.boot(a, { cfg: { sound: false } }, '&seed=9&calm');
    // the street: a talk opens, the camera slides you into the left half
    await a.evaluate(() => { window.__pc.dialogue([['castillo', 'A word.'], ['castillo', 'Walk with me.']], () => {}); }); await a.waitForTimeout(1600);
    const st = await a.evaluate(() => { const pc = window.__pc, P = pc.P, p = document.querySelector('#dlg .dlgPanel').getBoundingClientRect(), me = pc.scr(P.x, P.y); return { me: me.map(Math.round), panel: [Math.round(p.left), Math.round(p.top), Math.round(p.width), Math.round(p.height)], side: pc.SIDEDLG.x }; });
    console.log(tag + ' street: ' + JSON.stringify(st)); if (st.panel[2] < w * .45 || st.panel[2] > w * .6) errs.push(tag + ': the column is ' + st.panel[2] + ' px wide'); if (st.panel[3] < h * .85) errs.push(tag + ': the column is not full height (' + st.panel[3] + ')'); if (st.me[0] > st.panel[0] - 30) errs.push(tag + ': you stand under the column on the street (x ' + st.me[0] + ')');
    await a.screenshot({ path: 'w_sidetalk_street_' + w + '.png' }); await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(400); await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(800); await C.clear(a);
    // a call's stage
    const t = await C.open(a); if (!t) { errs.push(tag + ': no call scene'); await a.close(); continue; } await a.waitForTimeout(1500);
    const r = await a.evaluate(() => { const cv = document.querySelector('.brief.stage .bfCv'), p = document.querySelector('#dlg .dlgPanel'), R = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; }, rad = [...document.querySelectorAll('.dlgRadio .drRow, .sceneCap.on')].map(R);
      return { cv: cv && R(cv), panel: R(p), rad, fit: cv && getComputedStyle(cv).objectFit, pos: cv && getComputedStyle(cv).objectPosition }; });
    console.log(tag + ' stage: ' + JSON.stringify(r));
    if (!r.cv) errs.push(tag + ': no stage'); else { if (r.cv[2] > r.panel[0] + 2) errs.push(tag + ': the stage runs under the column'); /* the set's window x 40..370 at the canvas's scale: the one you're talking to (x 330) stands inside it */ const k = (r.cv[2] - r.cv[0]) / 330, them = r.cv[0] + (330 - 40) * k; if (them + 14 * k > r.cv[2]) errs.push(tag + ': the one you came for is cut at the edge'); if (r.cv[3] > h + 1 || r.cv[1] < 0) errs.push(tag + ': the stage is cropped top or bottom'); }
    for (const q of r.rad) if (q[2] > r.panel[0] + 2) errs.push(tag + ': a radio line or the narration runs under the column');
    await a.screenshot({ path: 'w_sidetalk_stage_' + w + '.png' }); await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
