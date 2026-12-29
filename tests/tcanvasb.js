// covers academy/game.js (IOSB, canvasTot, the sprite and ground trims), academy/playtest.js (the canvas line): mobile 379,
// one canvas budget on iOS. On Playwright's iPhone SE profile (a 2x iPhone: 220 MB) the game drives across the district
// to all four corners and back, and every canvas together (sprites, cached ground, the street, its sheets and layers)
// stays under the budget at every sample; the Speed readout and the speed report name the total and the budget; a
// desktop profile has no iOS budget (0) and keeps its own caps. The peak names its parts (window.__pc.cvParts: sprites,
// ground, screen, dark, glow, street buffer, light, glow layer, whole ground). CI 52406103601's 250 MB was a camera pan
// across the district: fresh ground chunks were too young for the age rule, so past the budget they now go out of view.
const { chromium, devices } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const b = await chromium.launch();
  const a = await (await b.newContext(devices['iPhone SE'])).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await a.addInitScript(() => { window.__cvMax = 0; const f = () => { try { const pc = window.__pc; if (pc && pc.PT && pc.W) { const r = pc.PT.speedReport(); if (r.cvmem[0] > window.__cvMax) { window.__cvMax = r.cvmem[0]; window.__cvAt = { ms: Math.round(performance.now()), sprites: r.spritesMB, parts: pc.cvParts ? pc.cvParts().join(' ') : '', x: pc.P && Math.round(pc.P.x), y: pc.P && Math.round(pc.P.y) }; } } } catch (e) {} setTimeout(f, 500); }; setTimeout(f, 500); }); // from the first frame on, twice a second
  await C.boot(a, { cfg: { sound: false, callCine: false, perf: true } }, '&seed=7&calm');
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.PT, null, { timeout: 30000 });
  const cap = await a.evaluate(() => window.__pc.PT.speedReport().cvmem); console.log('start', JSON.stringify(cap));
  if (!cap || cap[1] !== 220) errs.push('iPhone SE budget is not 220 MB: ' + JSON.stringify(cap));
  let max = 0, n = 0; const N = await a.evaluate(() => window.__pc.W.N || 143);
  const pts = [[8, 8], [N - 9, 8], [N - 9, N - 9], [8, N - 9], [Math.round(N / 2), Math.round(N / 2)]];
  for (const [x, y] of pts) {
    await a.evaluate(([x, y]) => { const pc = window.__pc; pc.P.x = x; pc.P.y = y; }, [x, y]);
    for (let i = 0; i < 6; i++) { await a.evaluate(() => new Promise((r) => { let k = 0; const f = () => (++k >= 150 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); })); // 150 frames: the trims run every 20 and 128
      const r = await a.evaluate(() => window.__pc.PT.speedReport().cvmem); n++; if (r[0] > max) max = r[0]; if (r[0] > r[1]) errs.push('over the budget at ' + x + ',' + y + ': ' + r[0] + ' MB'); }
  }
  const whole = await a.evaluate(() => window.__cvMax); console.log('samples', n, 'max', max, 'MB; the whole session', whole, 'MB'); if (whole > 220) errs.push('over the budget during the session: ' + whole + ' MB (at the peak: ' + JSON.stringify(await a.evaluate(() => window.__cvAt)) + ')');
  const txt = await a.evaluate(() => { const pc = window.__pc; return pc.PT.speedText(pc.PT.speedReport()).split('\n').find((l) => /^Canvas:/.test(l)) || ''; });
  console.log(txt); if (!/MB of the 220 MB budget/.test(txt)) errs.push('speed text has no canvas line: ' + txt);
  const d = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); d.on('pageerror', (e) => errs.push(e.message));
  await C.boot(d, { cfg: { sound: false, callCine: false } }, '&seed=7&calm'); await d.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.PT, null, { timeout: 30000 });
  const dc = await d.evaluate(() => window.__pc.PT.speedReport().cvmem); console.log('desktop', JSON.stringify(dc)); if (!dc || dc[1] !== 0) errs.push('desktop got an iOS budget: ' + JSON.stringify(dc));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
