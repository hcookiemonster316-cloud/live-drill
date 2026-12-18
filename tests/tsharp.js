// rec 460: the picture stays crisp. Seeded street frames are drawn with the city held still at several screen densities
// (High at DPR 1, 1.25 and 2, where the street canvas is drawn at the screen's own density; Ultra at 2.75 and 3) and
// zooms (0.85, 1.15, 2). The page is screenshotted at device pixels and its edge acutance (mean luminance step between
// neighbouring pixels) is compared with the acutance of the canvas's own pixels: where the canvas should land 1:1, any
// resampling on the way to the screen (a canvas a hair too small and stretched by CSS, a fractional offset) softens the
// screenshot and fails at a 3% drop. The canvas backing must also equal its device-pixel box exactly. A live street
// changes from run to run (weather, traffic), so the frame is only ever compared with itself.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = []; const SKEW = +(process.env.SKEW || 1); /* SKEW=1.01: the check's own check, a street canvas stretched 1% by CSS must fail */
  for (const [q, dpr] of [['high', 1], ['high', 1.25], ['high', 2], ['ultra', 2.75], ['ultra', 3]]) {
    const ctx = await b.newContext({ viewport: { width: 640, height: 400 }, deviceScaleFactor: dpr }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(q + dpr + ': ' + e.message));
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8');
    await a.evaluate((q) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { quality: q, qMax: q, autoQ: false, drs: false, glpost: false, gpu: false } })), q);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
    await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
    await a.evaluate(() => { const pc = window.__pc; try { pc.closeModal(); pc.dropCall(); } catch (e) {} pc.calm(true); const h0 = pc.hourNow(); let d = (12 - h0) * 60; if (d < 0) d += 1440; pc.setClock(pc.clock + d); const fx = pc.FX; if (fx) { fx.rain = false; fx.storm = false; fx.fog = 0; fx.drops = []; } /* noon, clear: the same light every run */ const st = document.createElement('style'); st.textContent = 'body > :not(#view):not(#viewGL) { visibility: hidden !important; }'; document.head.appendChild(st); });
    await a.waitForTimeout(3000);
    for (const zm of [.85, 1.15, 2]) {
      const box = await a.evaluate(([zm, SKEW]) => { const pc = window.__pc, cam = pc.cam, cv = document.getElementById('view'); try { pc.closeModal(); } catch (e) {} pc.hold(true); const fx = pc.FX; if (fx) { fx.rain = false; fx.storm = false; fx.fog = 0; fx.drops = []; } cam.zUser = zm; cam.z = zm; cam.zMul = 1;  const t = 5e6; for (let i = 0; i < 40; i++) pc.drawFrame(t, false); if (SKEW !== 1) { cv.style.transformOrigin = '0 0'; cv.style.transform = 'scale(' + SKEW + ')'; } const r = cv.getBoundingClientRect(); return { w: cv.width, h: cv.height, cw: r.width / SKEW, ch: r.height / SKEW, dpr: devicePixelRatio }; }, [zm, SKEW]);
      await a.waitForTimeout(150); const shot = await a.screenshot(); const png = shot.toString('base64');
      const acu = await a.evaluate(async (src) => { const im = new Image(); im.src = 'data:image/png;base64,' + src; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
        const A = (d, W, H) => { const L = new Float32Array(W * H); for (let i = 0; i < W * H; i++) L[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]; let s = 0, n = 0; for (let y = 1; y < H; y++) for (let x = 1; x < W; x++) { const i = y * W + x; s += Math.abs(L[i] - L[i - 1]) + Math.abs(L[i] - L[i - W]); n++; } return s / n; };
        const cv = document.getElementById('view'), w = Math.min(c.width, cv.width), h = Math.min(c.height, cv.height);
        return { shot: +A(g.getImageData(0, 0, w, h).data, w, h).toFixed(3), own: +A(cv.getContext('2d').getImageData(0, 0, w, h).data, w, h).toFixed(3) }; }, png);
      await a.evaluate(() => window.__pc.hold(false));
      const key = q + '|' + dpr + '|' + zm, k = acu.shot / acu.own;
      console.log(key, 'acutance on screen', acu.shot, 'canvas', acu.own, '(' + (k * 100).toFixed(1) + '%) | canvas', box.w + 'x' + box.h, 'for', box.cw + 'x' + box.ch, 'css px');
      if (q === 'high' && dpr <= 2 && k < .97) errs.push(key + ': the street is resampled on its way to the screen (' + (k * 100).toFixed(1) + '% of its own sharpness)');
      if (q === 'high' && dpr <= 2 && (Math.abs(box.w - Math.round(box.cw * dpr)) > 1 || Math.abs(box.h - Math.round(box.ch * dpr)) > 1)) errs.push(key + ': canvas backing ' + box.w + 'x' + box.h + ' is not its device-pixel box ' + Math.round(box.cw * dpr) + 'x' + Math.round(box.ch * dpr));
    }
    await ctx.close(); }
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
