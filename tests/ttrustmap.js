// the trust layer on the full map (PLAN100 item 43): a block that trusts you is washed green (blue with color-blind
// colors on) and a burned one red (orange); the layer is a toggle in the map's key
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  async function run(cvd) { const a = await b.newPage({ viewport: { width: 420, height: 860 } }); a.on('pageerror', (e) => errs.push(e.message)); const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=30';
    await a.goto(U); await a.evaluate((cvd) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, cfg: { cvd } })), cvd);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.S.btrust = { 0: {} }; for (let x = 0; x < 6; x++) for (let y = 0; y < 6; y++) pc.S.btrust[0][x + ',' + y] = 8; document.getElementById('bMap').click(); });
    await a.waitForSelector('[data-f="trust"]', { timeout: 8000 }); await a.click('[data-f="trust"]'); await a.waitForTimeout(700);
    const px = await a.evaluate(() => { const c = document.querySelector('.fm canvas, #fullMap canvas, canvas.fmCv') || [...document.querySelectorAll('canvas')].filter((x) => x.offsetParent && x.width > 200).pop(); const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let gr = 0, bl = 0; for (let i = 0; i < d.length; i += 16) { const r = d[i], G = d[i + 1], B = d[i + 2]; if (G > r + 25 && G > B + 10) gr++; if (B > r + 25 && B > G) bl++; } return { gr, bl }; });
    await a.screenshot({ path: 'ttrustmap_' + (cvd ? 'cvd' : 'std') + '.png' }); await a.close(); return px; }
  const std = await run(false), cvd = await run(true); console.log(JSON.stringify({ std, cvd }));
  if (!(std.gr > cvd.gr)) errs.push('the trust wash did not turn from green to blue with color-blind colors on');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
