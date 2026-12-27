// battery saver (PLAN100 item 90): Always holds a steady 30 frames a second (never below the floor, never above), Off
// lets the screen's own rate back, and the look does not change (same resolution scale either way). Mobile 353: with no
// battery API (iPhones), Auto says it follows Low Power Mode and turns on when the browser's 30 Hz cap is found
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 420, height: 860 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=18';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.SS, null, { timeout: 30000 });
  const rate = async () => { const f0 = await a.evaluate(() => window.__pc.FRN); await a.waitForTimeout(2000); const f1 = await a.evaluate(() => window.__pc.FRN); return (f1 - f0) / 2; };
  const off0 = await rate();
  await a.evaluate(() => { const pc = window.__pc; pc.S.cfg.saver = true; pc.applyCfg(); }); await a.waitForTimeout(300);
  const on = await rate(), k1 = await a.evaluate(() => [window.__pc.SAVER, window.__pc.DRS.k]);
  await a.evaluate(() => { const pc = window.__pc; pc.S.cfg.saver = false; pc.applyCfg(); }); await a.waitForTimeout(300);
  const off = await rate(), k2 = await a.evaluate(() => [window.__pc.SAVER, window.__pc.DRS.k]);
  await a.evaluate(() => { const pc = window.__pc; pc.S.cfg.saver = 'auto'; pc.applyCfg(); }); await a.waitForTimeout(300); const auto = await a.evaluate(() => window.__pc.SAVER);
  console.log(JSON.stringify({ off0, on, off, k1, k2, auto }));
  if (!k1[0] || k2[0]) errs.push('the saver did not switch on and off');
  if (on > 32.5) errs.push('the saver ran faster than 30 fps: ' + on);
  if (on < 24 && Math.min(off0, off) >= 45) errs.push('the saver fell well under the 30 fps floor: ' + on); /* a loaded test machine that can't draw 45 a second unsaved can't judge the floor */
  if (off + 1 < on) errs.push('turning the saver off did not let the frame rate back up (' + off + ' vs ' + on + ')');
  if (auto) errs.push('Auto switched the saver on with no low battery (the test browser reports none)');
  { const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await c2.addInitScript(() => { delete Navigator.prototype.getBattery; }); const p = await c2.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(U); await p.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { saver: 'auto' } })));
    await p.reload(); await p.waitForSelector('#start:not([hidden])'); await p.click('#stGo'); await p.waitForTimeout(300); await p.click('#mDone').catch(() => {}); await p.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.SS, null, { timeout: 30000 });
    await p.evaluate(() => { const pc = window.__pc; pc.S.cfg.saver = 'auto'; setInterval(() => { pc.DRS.capped = true; }, 20); pc.applyCfg(); /* hold the cap the frame check would find on an iPhone in Low Power Mode */ });
    const lpm = await p.waitForFunction(() => window.__pc.SAVER, null, { timeout: 6000 }).then(() => true, () => false);
    await p.evaluate(() => window.__pc.settings()); const lbl = await p.waitForFunction(() => document.body.innerText.includes('Low Power Mode, or after 20 min'), null, { timeout: 15000 }).then(() => true, () => false);
    console.log(JSON.stringify({ iphoneAuto: lpm, label: lbl })); if (!lpm) errs.push('with no battery API, Auto did not turn on in Low Power Mode (30 Hz cap)'); if (!lbl) errs.push('the Auto label does not name Low Power Mode on a phone without a battery API'); await c2.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
