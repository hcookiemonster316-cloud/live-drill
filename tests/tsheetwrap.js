// rec 141: the night light sheets wrap around: while the view pans across the district they slide and re-cut only the
// strips that came into view. A frame drawn from a sheet that slid a dozen times must match the same frame drawn from a
// freshly made sheet (no seams, no doubled cuts, no missing lights), on High (full-size layers) and Medium (half size)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  for (const q of ['high', 'medium']) {
    const a = await b.newPage({ viewport: { width: 1100, height: 700 } }); a.on('pageerror', (e) => errs.push(q + ': ' + e.message));
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=6');
    await a.evaluate((q) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'night', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { quality: q, qMax: q, autoQ: false, drs: false, glpost: false, gpu: false } })), q);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
    await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
    await a.evaluate(() => { const pc = window.__pc; const h0 = pc.hourNow(); let d = (23 - h0) * 60; if (d < 0) d += 1440; pc.setClock(pc.clock + d); try { pc.closeModal(); pc.dropCall(); } catch (e) {} pc.calm(true); });
    await a.waitForTimeout(2500);
    const r = await a.evaluate(() => { const pc = window.__pc, cam = pc.cam, cv = document.getElementById('view'); pc.hold(true); let t = performance.now();
      const grab = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c.getContext('2d').getImageData(0, 0, c.width, c.height).data; };
      for (let i = 0; i < 10; i++) pc.drawFrame(t += 16, false); // the sheet is used once the zoom has held 8 frames
      const sx = cam.x, sy = cam.y; for (let i = 1; i <= 40; i++) { cam.x = sx + i * 45; cam.y = sy + i * 26; pc.drawFrame(t += 16, false); }
      const info = pc.sheetInfo(); const A = grab(); pc.sheetReset(); pc.drawFrame(t, false); const B = grab(); pc.hold(false);
      let sum = 0, big = 0; const n = A.length / 4; for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); sum += d; if (d > 24) big++; }
      return { info, mean: sum / n, big: big / n }; });
    console.log(q, JSON.stringify(r));
    if (!r.info.dark || !(r.info.dark.slid > 0)) errs.push(q + ': the dark sheet never slid (' + JSON.stringify(r.info) + ')');
    if (!(r.mean < 1.5) || !(r.big < .002)) errs.push(q + ': a slid sheet differs from a fresh one (mean ' + r.mean.toFixed(2) + ', ' + (r.big * 100).toFixed(2) + '% of pixels)');
    await a.close(); }
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
