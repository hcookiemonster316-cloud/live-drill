// rec 219 (academy/minimap.js): the minimap at the screen's density, without shimmer. At DPR 1, 2 and 3 (desktop and phone sizes) the
// canvas backing must equal its CSS size times the device pixel ratio. Then the player is moved by small, uneven steps
// and the minimap drawn again: the edges of the map under the markers must be the earlier picture moved by whole device
// pixels (it was resampled at a new sub-pixel phase each draw, so its edges changed every time). Screenshots go to tests/out.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [dpr, w, h, mob] of [[1, 1280, 800, false], [2, 1280, 800, false], [3, 393, 851, true]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mob, hasTouch: mob }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(dpr + 'x: ' + e.message));
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=5');
    await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, explored: {} })));
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
    await a.waitForFunction(() => window.__pc && window.__pc.W && document.getElementById('mini').width !== 240, null, { timeout: 60000 }).catch(() => {});
    await a.waitForTimeout(1500);
    const r = await a.evaluate(async () => { const pc = window.__pc, m = document.getElementById('mini'); try { pc.closeModal(); pc.dropCall(); } catch (e) {} pc.calm(true);
      const css = m.getBoundingClientRect().width, out = { css: Math.round(css * 10) / 10, back: m.width, want: Math.round(css * devicePixelRatio) };
      pc.citizens.length = 0; /* moving dots would differ for their own reasons */ const g = m.getContext('2d'), P = pc.P, x0 = P.x, y0 = P.y; const grab = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(g.getImageData(0, 0, m.width, m.height)))));
      await new Promise((ok) => setTimeout(ok, 200)); const A = await grab(); const ca = m.width / 240 * .72 * 2.8 * Math.SQRT1_2, s = 240 / Math.round(Math.sqrt(pc.W.g.length));
      let worst = 0, sum = 0, n = 0; for (const [dx, dy] of [[.137, 0], [0, .291], [.41, .23], [-.33, .07]]) { P.x = x0 + dx; P.y = y0 + dy; await new Promise((ok) => setTimeout(ok, 120)); const B = await grab();
        // where the old picture should now be, in whole device pixels (the minimap's own rounding)
        const N = Math.round(240 / s), s2 = 240 / N, e0 = Math.round(m.width / 2 - ca * (x0 * s2 - y0 * s2)), f0 = Math.round(m.height / 2 - ca * (x0 * s2 + y0 * s2)), e1 = Math.round(m.width / 2 - ca * (P.x * s2 - P.y * s2)), f1 = Math.round(m.height / 2 - ca * (P.x * s2 + P.y * s2)), sx = e1 - e0, sy = f1 - f0;
        let diff = 0, cnt = 0; const W2 = m.width, cx = W2 / 2, R0 = W2 * .2, R1 = W2 * .46; for (let y = 0; y < W2; y++) for (let x = 0; x < W2; x++) { const d = Math.hypot(x - cx, y - cx); if (d < R0 || d > R1) continue; const x2 = x + sx, y2 = y + sy; if (x2 < 0 || y2 < 0 || x2 >= W2 || y2 >= W2) continue; const i = (y * W2 + x) * 4, j = (y2 * W2 + x2) * 4, i2 = i + 4; if (Math.abs(A.data[i] - A.data[i2]) + Math.abs(A.data[i + 1] - A.data[i2 + 1]) + Math.abs(A.data[i + 2] - A.data[i2 + 2]) < 20) continue; /* edges only: flat roads and lots look the same at any phase */ cnt++; if (Math.abs(A.data[i] - B.data[j]) + Math.abs(A.data[i + 1] - B.data[j + 1]) + Math.abs(A.data[i + 2] - B.data[j + 2]) > 6) diff++; }
        const fr = diff / Math.max(1, cnt); if (!sx && !sy) out.still = (out.still || 0) + 1; worst = Math.max(worst, fr); sum += fr; n++; }
      P.x = x0; P.y = y0; out.moved = Math.round(sum / n * 1000) / 10; out.worst = Math.round(worst * 1000) / 10; return out; });
    console.log(dpr + 'x', JSON.stringify(r)); await a.locator('#mini').screenshot({ path: 'minimap_' + dpr + 'x.png' }).catch(() => {});
    if (Math.abs(r.back - r.want) > 1) errs.push(dpr + 'x: minimap backing ' + r.back + ' px for ' + r.css + ' CSS px (want ' + r.want + ')');
    if (r.worst > 3) errs.push(dpr + 'x: ' + r.worst + '% of the map edges changed after a small move (shimmer; want under 3%)');
    await ctx.close(); }
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
