// The district loading card comes down with the GPU city on (it read the renderer's stats as a function and froze on
// the card, 2026-12-10), and with the classic renderer; and it never outlasts its cap.
const { chromium } = require('playwright');
const SAVE = { cs: '1-Alpha-12', home: 0, unlocked: [0, 1, 2], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } };
(async () => { const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }); const errs = [];
  for (const gpu of [true, false]) { const a = await b.newPage({ viewport: { width: 1100, height: 720 } }); a.on('pageerror', (e) => errs.push(e.message));
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=3&cards' + (gpu ? '&gpu' : ''));
    await a.evaluate(([s, gpu]) => localStorage.setItem('patrolcity:v1', JSON.stringify(Object.assign(s, { cfg: { gpu, autoQ: false, quality: 'high' } }))), [SAVE, gpu]); await a.reload();
    await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
    const t0 = Date.now(); const up = await a.waitForFunction(() => window.__pc && window.__pc.W && document.getElementById('ld').hidden, null, { timeout: 15000 }).then(() => true).catch(() => false);
    const on = await a.evaluate(() => !!(window.__pc.GPU && window.__pc.GPU.on)); console.log((gpu ? 'GPU city' : 'classic') + ' (on: ' + on + '): first card ' + (up ? 'lifted after ' + (Date.now() - t0) + ' ms' : 'STUCK'));
    if (!up) errs.push('loading card stuck ' + (gpu ? 'with the GPU city' : 'on classic')); if (gpu && !on) console.log('  (the GPU city did not run here; the trip below still checks the card)');
    await a.evaluate(() => { window.__pc.closeModal(); window.__pc.travel(1); }); const t1 = Date.now();
    const up2 = await a.waitForFunction(() => document.getElementById('ld').hidden, null, { timeout: 8000 }).then(() => true).catch(() => false);
    console.log('  trip card ' + (up2 ? 'lifted after ' + (Date.now() - t1) + ' ms' : 'STUCK')); if (!up2) errs.push('trip card stuck'); await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
