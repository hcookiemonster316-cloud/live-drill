// rec 216 (academy/portraitpx.js): the talking portrait at the screen's density and on whole pixels. At DPR 2 and 3 the
// portrait canvas backing must equal its CSS size times the device pixel ratio; with the head still, every art pixel
// must be the same whole number of device pixels (each run of one colour along a row and a column is a multiple of
// that size; it was 8.4 device pixels at 2x, so runs of 8 and 9 alternated). Screenshots (tilted too) go to tests/out.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [dpr, w, h, mob] of [[2, 1280, 800, false], [3, 393, 851, true]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mob, hasTouch: mob }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(dpr + 'x: ' + e.message));
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=5');
    await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
    await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
    await a.evaluate(() => { const pc = window.__pc; try { pc.closeModal(); pc.dropCall(); } catch (e) {} pc.calm(true); pc.dlg([['castillo', 'Stay with me on this one, rookie. Eyes up.'], ['castillo', 'Good. Now we go.']]); });
    await a.waitForFunction(() => { const c = document.querySelector('#dlg .dlgCv'); return c && c.clientWidth > 0; }, null, { timeout: 20000 });
    await a.waitForTimeout(4000); /* the line typed out and the head settled */
    const r = await a.evaluate(() => { const c = document.querySelector('#dlg .dlgCv'), css = c.getBoundingClientRect().width, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, W = c.width;
      const runs = {}; const px = (x, y) => { const i = (y * W + x) * 4; return d[i + 3] < 250 ? -1 : (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; };
      for (let y = 0; y < W; y += 3) { let x = 0; while (x < W) { const v = px(x, y); let n = 1; while (x + n < W && px(x + n, y) === v) n++; if (v >= 0 && x > 0 && x + n < W) runs[n] = (runs[n] || 0) + 1; x += n; } }
      for (let x = 0; x < W; x += 3) { let y = 0; while (y < W) { const v = px(x, y); let n = 1; while (y + n < W && px(x, y + n) === v) n++; if (v >= 0 && y > 0 && y + n < W) runs[n] = (runs[n] || 0) + 1; y += n; } }
      return { css: Math.round(css * 10) / 10, back: W, want: Math.round(css * devicePixelRatio), runs }; });
    const lens = Object.keys(r.runs).map(Number), tot = lens.reduce((s, n) => s + r.runs[n], 0), P = Math.round(4.2 * r.back / 96);
    const off = lens.filter((n) => n % P).reduce((s, n) => s + r.runs[n], 0); /* runs that aren't whole art pixels */
    console.log(dpr + 'x', 'css', r.css, 'backing', r.back, 'art pixel', P, 'device px;', tot, 'runs,', off, 'not a multiple of it; shortest', lens.slice(0, 6).map((n) => n + ':' + r.runs[n]).join(' '));
    await a.locator('#dlg .dlgPort').screenshot({ path: 'portrait_' + dpr + 'x.png' }).catch(() => {});
    if (Math.abs(r.back - r.want) > 1) errs.push(dpr + 'x: portrait backing ' + r.back + ' px for ' + r.css + ' CSS px (want ' + r.want + ')');
    if (!tot) errs.push(dpr + 'x: no portrait drawn'); else if (off / tot > .02) errs.push(dpr + 'x: ' + off + ' of ' + tot + ' colour runs are not whole art pixels of ' + P + ' device pixels');
    // a tilted head: a question tilts it; the screenshot shows its edges (smooth, not stair-stepped)
    await a.evaluate(() => window.__pc.dlg([['castillo', 'You hear that?'], ['castillo', 'Thought so.']])); await a.waitForTimeout(1800);
    await a.locator('#dlg .dlgPort').screenshot({ path: 'portrait_tilt_' + dpr + 'x.png' }).catch(() => {});
    await ctx.close(); }
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
