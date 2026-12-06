// dialogue plan items 65, 66: on a phone a long line splits at the sentence break nearest its middle into two beats
// from the same speaker; on a desktop it stays whole
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
const LONG = 'I was out back taking the trash to the bins when I heard the glass go, and by the time I came around the side of the building the car was already pulling away. It was dark blue, maybe black, and the back light on the driver side was out.';
(async () => { const b = await chromium.launch(); const bad = [], errs = [];
  for (const [vp, phone] of [[{ width: 393, height: 851, isMobile: true, hasTouch: true }, true], [{ width: 1200, height: 800 }, false]]) { const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
    await a.evaluate((L) => { window.__pc.closeModal(); window.__pc.dialogue([['castillo', L], ['narr', 'End.']]); }, LONG); await a.waitForTimeout(400);
    const first = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.onclick) d.onclick(new MouseEvent('click')); return (document.getElementById('dlgP') || {}).textContent || ''; });
    console.log((phone ? 'phone' : 'desktop') + ': ' + first.length + ' chars');
    if (phone && (first.length > 170 || first.length < 40)) bad.push('phone line not split: ' + first.length); if (!phone && first.length < LONG.length - 5) bad.push('desktop line split'); await ctx.close(); }
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
