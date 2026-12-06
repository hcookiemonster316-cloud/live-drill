// first-run graphics tier by device (low-end phone pass): a touch phone with 2 GB or few cores starts on Low, one with
// 4 GB on Medium, a mouse-driven computer on High; a save that already chose a tier keeps it
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=4&startq';
(async () => { const b = await chromium.launch(); let bad = 0; const errs = [];
  const run = async (o, mem, cores, saved) => { const ctx = await b.newContext(o); await ctx.addInitScript(([m, c, s]) => { if (m) Object.defineProperty(navigator, 'deviceMemory', { get: () => m }); if (c) Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => c }); if (s && !localStorage.getItem('patrolcity:v1')) localStorage.setItem('patrolcity:v1', JSON.stringify({ seenCine: 1, tutDone: 1, cfg: { quality: s } })); }, [mem, cores, saved]);
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); await p.goto(U); await p.waitForFunction(() => window.__pc && window.__pc.S && window.__pc.S.cfg, null, { timeout: 30000 }); const q = await p.evaluate(() => window.__pc.S.cfg.quality); await ctx.close(); return q; };
  const phone = { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
  const cases = [['2 GB phone', phone, 2, 8, null, 'low'], ['4-core phone', phone, 8, 4, null, 'low'], ['4 GB phone', phone, 4, 8, null, 'medium'], ['8 GB phone', phone, 8, 8, null, 'high'], ['desktop', { viewport: { width: 1280, height: 800 } }, 2, 4, null, 'high'], ['2 GB phone with a saved High', phone, 2, 8, 'high', 'high']];
  for (const [n, o, m, c, s, want] of cases) { const q = await run(o, m, c, s); console.log(n + ':', q); if (q !== want) { bad++; console.log('  expected', want); } }
  console.log(errs.length ? 'errors: ' + errs.slice(0, 3).join(' | ') : 'no errors'); await b.close(); process.exit(bad || errs.length ? 1 : 0); })();
