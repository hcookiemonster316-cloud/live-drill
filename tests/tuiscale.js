// one HUD scale on desktop (desktop recs 174, 175, 211): --ui follows the screen (1 at 1366x768, about 1.38 at 1920x1080,
// about 1.84 at 2560x1440), every HUD panel carries the same zoom (the radio, Cases, the minimap and the action bar were
// on different scales), the Interface scale setting multiplies it, and the HUD's room never drops under 1100x620
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [w, h, want] of [[1366, 768, 1], [1920, 1080, 1.38], [2560, 1440, 1.84]]) {
    const a = await b.newPage({ viewport: { width: w, height: h } }); a.on('pageerror', (e) => errs.push(e.message));
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7');
    await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1200);
    const r = await a.evaluate(() => { const ui = +getComputedStyle(document.documentElement).getPropertyValue('--ui'), z = (q) => { let e = document.querySelector(q); if (!e) return 0; let k = 1; while (e) { k *= +getComputedStyle(e).zoom || 1; e = e.parentElement; } return +k.toFixed(3); }; /* the scale it's drawn at: on a wide screen the story column carries the zoom for the panels inside it (desktop rec 176) */ return { ui, z: ['.hBot', '#radio', '#qTrack', '.mini', '#hExp', '#orders'].map(z), bar: Math.round(document.querySelector('.hBot').getBoundingClientRect().height) }; });
    console.log(w + 'x' + h, '--ui', r.ui, 'zooms', r.z.join(','), 'action bar', r.bar, 'px =', (100 * r.bar / h).toFixed(1) + '%');
    if (Math.abs(r.ui - want) > .03) errs.push(w + 'x' + h + ': --ui ' + r.ui + ', expected about ' + want);
    if (r.z.some((x) => Math.abs(x - r.ui) > .01)) errs.push(w + 'x' + h + ': panels on different scales ' + r.z.join(','));
    const u2 = await a.evaluate(() => { window.__pc.S.cfg.uiScale = '1.5'; dispatchEvent(new Event('resize')); return +getComputedStyle(document.documentElement).getPropertyValue('--ui'); });
    const cap = Math.min(w / 1100, h / 620); console.log('  at 150%:', u2, '(cap', cap.toFixed(2) + ')'); if (u2 > cap + .01 || u2 < Math.min(want * 1.5, cap) - .03) errs.push(w + 'x' + h + ': 150% gave ' + u2);
    await a.evaluate(() => { window.__pc.S.cfg.uiScale = '1'; dispatchEvent(new Event('resize')); }); await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
