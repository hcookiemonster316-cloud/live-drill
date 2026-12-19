// rec 7: dragging a window edge costs at most one ground repaint. A 1920x1080 window's width is dragged in and back out
// (a resize every frame or so for 3 s, Playwright resizing the viewport as a window edge would); the ground buffer keeps
// its size while the screen still fits it, the ground resolution and auto-adjust wait for the drag to end, and the
// ground repaints at most once (it repainted at every applied step: 20-23 times here).
// Prints the repaint count and the worst frame during the drag (the desktop budget is 50 ms; this machine is slower).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } }); const a = await ctx.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && (!document.getElementById('ld') || document.getElementById('ld').hidden), null, { timeout: 60000 });
  await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} }); await a.waitForTimeout(3000);
  const g0 = await a.evaluate(() => { window.__FI = []; window.__T0 = performance.now(); window.__GL = window.__pc.GBFULL; let l = performance.now(); const f = (t) => { window.__FI.push(t - l); l = t; const g = window.__pc.GBFULL; if (g !== window.__GL) { (window.__GT = window.__GT || []).push([Math.round(t - window.__T0), innerWidth, window.__pc.GB && window.__pc.GB.c.width]); window.__GL = g; } if (window.__FI.length < 2000) requestAnimationFrame(f); }; requestAnimationFrame(f); return window.__pc.GBFULL; });
  const t0 = Date.now(); let k = 0; while (Date.now() - t0 < 3000) { const p = (Date.now() - t0) / 3000, w = Math.round(1920 - 480 * Math.sin(p * Math.PI)); await a.setViewportSize({ width: w, height: 1080 }); k++; await a.waitForTimeout(16); }
  await a.setViewportSize({ width: 1920, height: 1080 }); await a.waitForTimeout(800);
  const r = await a.evaluate((g0) => { const fi = window.__FI.slice(1); return { gt: window.__GT, full: window.__pc.GBFULL - g0, worst: Math.round(Math.max(...fi)), med: Math.round(fi.slice().sort((x, y) => x - y)[fi.length >> 1]) }; }, g0);
  if (process.env.DBG) console.log(JSON.stringify(r.gt)); console.log(k, 'resize steps over 3 s; ground repaints', r.full, '; frames: median', r.med, 'ms, worst', r.worst, 'ms');
  if (r.full > 1) errs.push('the drag repainted the ground ' + r.full + ' times (want at most one)');
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
