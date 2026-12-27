// covers academy/game.js (hudDodge, hudW), academy/polish.js (drawBarks): on a 568x320 phone held sideways a street bark
// never sits under the HUD (the toast, the top cards, the minimap, the action bar...): it glides out the shortest way, as
// name tags do. Polish22, from polish21's note (a bark under the toast at 568x320) and its own shot (under the Discovered banner).
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = process.env.SHOTS ? process.env.SHOTS + '/' : '';
(async () => { const errs = []; const b = await chromium.launch();
  for (const [w, h] of [[568, 320], [320, 568]]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true })).newPage(); a.on('pageerror', (e) => errs.push(w + ': ' + e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=5&calm');
    await a.waitForFunction(() => window.__pc && __pc.POL && __pc.tagsHud && __pc.tagsHud()[1].length >= 16, null, { timeout: 30000 }).catch(() => errs.push(w + ': no HUD boxes'));
    await a.evaluate(() => __pc.toast('Dispatch: the road crew on Main Street has a lane closed until noon. Use Bay Avenue.'));
    await a.waitForFunction(() => { const t = document.getElementById('toast'); return t && !t.hidden && t.getBoundingClientRect().width > 0; }, null, { timeout: 8000 }).catch(() => errs.push(w + ': no toast'));
    await a.waitForTimeout(700); // the HUD boxes are read in idle time twice a second
    const H = await a.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(__pc.tagsHud()[1]))));
    if (process.env.DBG) console.log('HUD', H.map(Math.round).join(','));
    let bad = [], n = 0;
    for (let j = 0; j < H.length; j += 4) {
      const cx = (H[j] + H[j + 2]) / 2, cy = (H[j + 1] + H[j + 3]) / 2;
      // (the check reads the HUD boxes of the same frame: the toast can leave mid-run and the bark glides back)
      // a bark drawn over the middle of this HUD box: put its speaker where the bubble would land there
      const ok = await a.evaluate(([cx, cy]) => { const o = __pc.isoXY(0, 0), ax = __pc.isoXY(1, 0), ay = __pc.isoXY(0, 1), a11 = ax[0] - o[0], a21 = ax[1] - o[1], a12 = ay[0] - o[0], a22 = ay[1] - o[1], det = a11 * a22 - a12 * a21, tx = cx - o[0], ty = cy + 70 - o[1];
        const e = { x: (a22 * tx - a12 * ty) / det, y: (a11 * ty - a21 * tx) / det }; __pc.POL.barks.length = 0; __pc.POL.barks.push({ e, text: 'Cold enough for you?', t: 3, t0: 3 }); return true; }, [cx, cy]);
      if (!ok) continue;
      await a.waitForTimeout(450);
      const RR = await a.evaluate(() => new Promise((r) => requestAnimationFrame(() => { const bk = __pc.POL.barks[0]; r(bk && bk.r ? [bk.r.slice(), __pc.tagsHud()[1]] : null); })));
      if (!RR) continue; const [R, H2] = RR; n++; if (process.env.DBG) console.log('box', j / 4, H.slice(j, j + 4).map(Math.round).join(','), 'bark', R.map(Math.round).join(','));
      for (let i = 0; i < H2.length; i += 4) if (R[2] > H2[i] + 2 && R[0] < H2[i + 2] - 2 && R[3] > H2[i + 1] + 2 && R[1] < H2[i + 3] - 2) { bad.push('box ' + j / 4 + ' -> bark ' + R.map(Math.round).join(',') + ' on ' + H2.slice(i, i + 4).map(Math.round).join(',')); break; }
      if (j === 0) await a.screenshot({ path: SHOTS + 'w_barkhud' + w + '.png' });
    }
    console.log(w + 'x' + h + ': ' + n + ' barks placed under ' + H.length / 4 + ' HUD boxes, ' + bad.length + ' still under the HUD');
    if (!n) errs.push(w + ': no bark was drawn'); if (bad.length) errs.push(w + ': ' + bad.slice(0, 3).join(' | '));
    await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 8).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
