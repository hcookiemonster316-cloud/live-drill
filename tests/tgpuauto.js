// the Auto pick between the classic and GPU city (PLAN100 82.8): within 5% keeps the GPU city, a clearly slower GPU
// city loses, and under the 30 fps floor a faster GPU city always wins
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = [];
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle'); await a.waitForFunction(() => window.__pc && window.__pc.gpuPick, null, { timeout: 30000 });
  const cases = [[16.7, 16.9, true], [16.7, 17.5, true], [16.7, 18.0, false], [20, 25, false], [40, 38, true], [40, 41, true], [40, 44, false], [100, 66, true], [8.3, 8.0, true]];
  const got = await a.evaluate((cs) => cs.map(([c, f]) => window.__pc.gpuPick(c, f)), cases);
  cases.forEach(([c, f, want], i) => { if (got[i] !== want) errs.push('classic ' + c + ' ms vs GPU ' + f + ' ms picked ' + (got[i] ? 'GPU' : 'classic')); });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
