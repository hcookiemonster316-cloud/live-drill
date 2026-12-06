// dialogue plan item 52: the Huge text size sets dialogue at 46 px on a 1080p screen, and still fits a phone
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
(async () => { const b = await chromium.launch(); const bad = [], errs = [];
  for (const vp of [{ width: 1920, height: 1080 }, { width: 393, height: 851 }]) { const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(e.message));
    await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, cfg: { tsize: 'xxl' } })));
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
    await a.evaluate(() => { window.__pc.closeModal(); window.__pc.dialogue([['castillo', 'Big words for a big screen.'], ['narr', 'More.']]); }); await a.waitForTimeout(900);
    const r = await a.evaluate(() => { const p = document.querySelector('.dlgBody .dlgTxt p'), box = document.querySelector('.dlgPanel').getBoundingClientRect(); return { fs: p ? parseFloat(getComputedStyle(p).fontSize) : 0, w: box.width, fits: box.right <= innerWidth + 1 && box.left >= -1 }; });
    console.log(vp.width + 'x' + vp.height, JSON.stringify(r)); if (vp.height === 1080 && Math.abs(r.fs - 46) > 1.5) bad.push('not 46 px at 1080p: ' + r.fs); if (!r.fits) bad.push('panel overflows at ' + vp.width); await a.close(); }
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
