// device probe (PLAN100 items 82-90, 97): the built site on emulated devices, since no real phone is at hand.
// Each profile sets the screen, pixel ratio, a CPU slowdown, a network and the device memory the game reads, then
// measures: first load to the start screen, a return visit with the service worker, frame pacing on a shift (classic
// and GPU city), heap, the GPU atlas sheets and uploads, the battery saver, and the time a renderer switch takes.
// Not real hardware: the GPU is SwiftShader (software) and the CPU slowdown is Chrome's. It ranks the profiles against
// each other and catches regressions; real phones' speed reports (item 81) remain the ground truth.
// Run: node tests/devprobe.js [port of a gzip server for the built site, default 8782]
const { chromium } = require('playwright');
const PORT = +(process.argv[2] || 8782), BASE = 'http://localhost:' + PORT + '/academy/';
const PROFILES = [
  { id: 'desktop-edge', label: 'Desktop, Edge-class (1920x1080, no slowdown)', vp: { width: 1920, height: 1080 }, dpr: 1, mobile: false, cpu: 1, net: null, mem: 8, ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0' },
  { id: 'phone-mid', label: 'Mid-range phone (393x851 @2.75, CPU 4x slower, 4G)', vp: { width: 393, height: 851 }, dpr: 2.75, mobile: true, cpu: 4, net: { latency: 150, down: 9e6 }, mem: 4 },
  { id: 'phone-low', label: 'Low-end phone (360x740 @2, CPU 6x slower, slow 4G, 2 GB)', vp: { width: 360, height: 740 }, dpr: 2, mobile: true, cpu: 6, net: { latency: 300, down: 1.6e6 }, mem: 2 }
];
const SAVE = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } };
async function ctxFor(b, p) { const ctx = await b.newContext({ viewport: p.vp, deviceScaleFactor: p.dpr, isMobile: p.mobile, hasTouch: p.mobile, userAgent: p.ua });
  await ctx.addInitScript((m) => { try { Object.defineProperty(navigator, 'deviceMemory', { get: () => m }); } catch (e) {} }, p.mem); return ctx; }
async function throttle(page, p) { const c = await page.context().newCDPSession(page); if (p.cpu > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: p.cpu }); if (p.net) await c.send('Network.emulateNetworkConditions', { offline: false, latency: p.net.latency, downloadThroughput: p.net.down / 8, uploadThroughput: 1e6 / 8 }); return c; }
const frames = (page, ms) => page.evaluate((ms) => new Promise((ok) => { const cm = setInterval(() => { const pc = window.__pc; if (pc && !document.getElementById('modal').hidden) pc.closeModal(); }, 250); setTimeout(() => clearInterval(cm), ms + 100); const t = []; let last = performance.now(); const end = last + ms; const f = (now) => { t.push(now - last); last = now; if (now < end) requestAnimationFrame(f); else { t.shift(); const s = t.slice().sort((a, b) => a - b), mean = t.reduce((a, b) => a + b, 0) / t.length; ok({ n: t.length, fps: +(1000 / mean).toFixed(1), p50: +s[Math.floor(s.length * .5)].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1), jank: +(t.filter((x) => x > 34).length / t.length * 100).toFixed(1), sd: +Math.sqrt(t.reduce((a, b) => a + (b - mean) ** 2, 0) / t.length).toFixed(2) }); } }; requestAnimationFrame(f); }), ms);
(async () => { const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }); const out = [];
  for (const p of PROFILES.filter((q) => !process.env.ONLY || q.id === process.env.ONLY)) { const r = { id: p.id, label: p.label };
    // first load: a new visitor, nothing cached
    { const ctx = await ctxFor(b, p), page = await ctx.newPage(); await throttle(page, p); const t0 = Date.now(); await page.goto(BASE + '?mock&skiptitle'); await page.waitForSelector('#start:not([hidden])', { timeout: 120000 }); r.firstLoad = Date.now() - t0;
      // return visit: the service worker has the code and data
      await page.evaluate(async () => { try { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; } catch (e) {} }); await page.reload(); await page.waitForSelector('#start:not([hidden])', { timeout: 120000 }); await page.waitForTimeout(1500);
      const t1 = Date.now(); await page.reload(); await page.waitForSelector('#start:not([hidden])', { timeout: 120000 }); r.returnVisit = Date.now() - t1; r.swControlled = await page.evaluate(() => !!navigator.serviceWorker.controller); await ctx.close(); }
    // on shift: frame pacing classic and GPU, heap, atlas, switch time, battery saver
    { const ctx = await ctxFor(b, p), page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message)); await page.goto(BASE + '?mock&skiptitle&calm&seed=3'); await page.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), SAVE);
      await page.reload(); await page.waitForSelector('#start:not([hidden])'); await page.click('#stGo'); await page.waitForTimeout(300); await page.click('#mDone').catch(() => {}); await page.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 }); await throttle(page, p);
      await page.evaluate(() => { window.__pc.closeModal(); }); await page.waitForTimeout(4000);
      r.quality = await page.evaluate(() => ({ q: window.__pc.S.cfg.quality, res: window.__pc.S.cfg.res, drs: +(window.__pc.DRS.k || 1).toFixed(2), w: document.querySelector('canvas').width, h: document.querySelector('canvas').height }));
      r.classic = await frames(page, 6000);
      if (process.env.SETTLE) { await page.waitForTimeout(+process.env.SETTLE); r.settled = await frames(page, 6000); r.settledQ = await page.evaluate(() => ({ q: window.__pc.S.cfg.quality, drs: +(window.__pc.DRS.k || 1).toFixed(2) })); }
      const sw0 = await page.evaluate(() => { const pc = window.__pc, t = performance.now(); pc.S.cfg.gpu = true; pc.applyCfg(); return performance.now() - t; }); await page.waitForTimeout(400);
      r.gpuOn = await page.evaluate(() => !!(window.__pc.GPU.on)); r.switchMs = +sw0.toFixed(1);
      r.gpu = await frames(page, 6000); r.gpuStats = await page.evaluate(() => { const s = window.__pc.GPU.stats; return s ? { draws: s.draws, fall: s.fallN, sent: s.sent, sentKpx: Math.round((s.sentPx || 0) / 1000), tex: s.tex, sheets: s.sheets } : null; });
      await page.evaluate(() => { const pc = window.__pc; pc.S.cfg.gpu = false; pc.applyCfg(); }); await page.waitForTimeout(400);
      r.heapMB = await page.evaluate(() => (performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null));
      await page.evaluate(() => { const pc = window.__pc; pc.S.cfg.saver = true; pc.applyCfg(); }); await page.waitForTimeout(500); r.saver = await frames(page, 4000); await page.evaluate(() => { const pc = window.__pc; pc.S.cfg.saver = false; pc.applyCfg(); });
      await page.evaluate(() => window.__pc.closeModal()); await page.waitForTimeout(600); await page.screenshot({ path: '/home/claude/work/dev_' + p.id + '.png' }); r.errors = errs.slice(0, 3); await ctx.close(); }
    out.push(r); console.log(JSON.stringify(r)); }
  require('fs').writeFileSync('/home/claude/work/devprobe.json', JSON.stringify(out, null, 1)); await b.close(); })();
