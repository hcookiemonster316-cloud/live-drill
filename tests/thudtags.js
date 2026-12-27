// covers academy/game.js (label, hudW), academy/polish.js (drawBarks): on a 320x568 phone no name tag on the street hides
// under the HUD (LOOK, the act button and its label, the shift card, the top cards, the minimap, the radio button): a tag in the
// way steps out its nearest side. Polish21, from polish20's 320 px shots ('Your marked patrol car' under LOOK and the shift card).
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const b = await chromium.launch();
  for (const seed of [9, 3]) { const a = await (await b.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=' + seed + '&calm');
    await a.waitForFunction(() => window.__pc && __pc.tagsHud && __pc.tagsHud()[0].length >= 8 && __pc.tagsHud()[1].length >= 16, null, { timeout: 30000 }).catch(() => errs.push('seed ' + seed + ': no tags or HUD boxes to check'));
    let bad = [], n = 0; for (let k = 0; k < 6; k++) { const [T, H] = await a.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(__pc.tagsHud())))); n += T.length / 4;
      for (let i = 0; i < T.length; i += 4) for (let j = 0; j < H.length; j += 4) if (T[i + 2] > H[j] + 1 && T[i] < H[j + 2] - 1 && T[i + 3] > H[j + 1] + 1 && T[i + 1] < H[j + 3] - 1) bad.push(T.slice(i, i + 4).map(Math.round).join(',')); await a.waitForTimeout(150); }
    console.log('seed ' + seed + ': ' + n + ' tag frames checked, ' + bad.length + ' under the HUD'); await a.screenshot({ path: 'w_hudtags' + seed + '.png' });
    if (bad.length) errs.push('seed ' + seed + ': tags under the HUD ' + [...new Set(bad)].slice(0, 4).join(' | ')); await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 8).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
