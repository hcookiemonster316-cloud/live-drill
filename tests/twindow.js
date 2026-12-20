// one window per save and full screen (desktop recs 301, 302): a second tab on the same save shows "open in another
// window" and never writes the save; "Play here instead" makes the first tab save and step aside, and the second takes
// over after its reload. Alt+Enter asks for full screen.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = []; const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=9&lockon';
  const A = await ctx.newPage(); A.on('pageerror', (e) => errs.push('A ' + e.message));
  await A.goto(U); await A.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await A.reload(); await A.waitForSelector('#start:not([hidden])'); await A.click('#stGo'); await A.click('#mDone').catch(() => {}); await A.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 }); await A.waitForTimeout(800);
  const B = await ctx.newPage(); B.on('pageerror', (e) => errs.push('B ' + e.message)); await B.goto(U); await B.waitForSelector('#winBlock', { timeout: 10000 }).catch(() => errs.push('the second window was not held back'));
  const before = await B.evaluate(() => localStorage.getItem('patrolcity:v1')); await B.evaluate(() => { const pc = window.__pc; if (pc && pc.S) { pc.S.xp = 1; try { pc.flush && pc.flush(); } catch (e) {} } }); await B.waitForTimeout(300);
  await A.evaluate(() => { window.__pc.S.marker = 77; }); 
  const after = await B.evaluate(() => JSON.parse(localStorage.getItem('patrolcity:v1')).xp); if (after === 1) errs.push('the held-back window wrote the save');
  await B.click('#wbHere');
  const saved = await A.evaluate(() => JSON.parse(localStorage.getItem('patrolcity:v1')).marker); if (saved !== 77) errs.push('the first window did not save before stepping aside');
  await B.waitForTimeout(1800); await B.waitForSelector('#start:not([hidden])', { timeout: 15000 }).catch(() => errs.push('the second window did not take over after its reload'));
  if (await B.evaluate(() => !!document.getElementById('winBlock'))) errs.push('the second window is still held back');
  // Alt+Enter asks for full screen (headless may refuse it; the request is what we check)
  const fs = await B.evaluate(async () => { let asked = 0; const o = Element.prototype.requestFullscreen; Element.prototype.requestFullscreen = function () { asked++; return Promise.reject(new Error('headless')); }; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', altKey: true, bubbles: true })); await new Promise((r) => setTimeout(r, 100)); Element.prototype.requestFullscreen = o; return asked; });
  if (fs !== 1) errs.push('Alt+Enter did not ask for full screen (' + fs + ')');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
