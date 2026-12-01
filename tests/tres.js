// Resolution in Settings (owner's idea, 2026-12-01): Full, 3/4 and Half draw that share of the screen's real pixels,
// Auto goes back to following Graphics quality, and the choice is saved
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 2 }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 }, cfg: { drs: false, autoQ: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  const width = () => a.evaluate(() => document.getElementById('view').width);
  const auto = await width();
  for (const [v, share] of [['1', 1], ['.75', .75], ['.5', .5], ['auto', 0]]) {
    await a.evaluate(() => { window.__pc.closeModal(); window.__pc.settings(); }); await a.waitForSelector('.seg[data-k="res"]', { timeout: 5000 }).catch(() => errs.push('no Resolution row in Settings'));
    if (v === '.5') await a.screenshot({ path: process.env.SHOT || '/dev/null' }).catch(() => {});
    await a.click('.seg[data-k="res"] button[data-v="' + v + '"]').catch(() => errs.push('no ' + v + ' button')); await a.waitForTimeout(250);
    const w = await width(), want = share ? Math.round(1000 * 2 * share) : auto; console.log('resolution', v, '-> canvas', w, 'wanted', want);
    if (Math.abs(w - want) > 2) errs.push('Resolution ' + v + ' drew ' + w + ' px wide, not ' + want); }
  const saved = await a.evaluate(() => JSON.parse(localStorage.getItem('patrolcity:v1')).cfg.res); if (saved !== 'auto') errs.push('the choice was not saved (' + saved + ')');
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
