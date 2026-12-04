// color-blind friendly colors (PLAN100 item 94): with the setting on, good and bad in the interface are blue and
// orange instead of green and red; off, nothing changes
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=15';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const col = () => a.evaluate(() => { let d = document.getElementById('tc'); if (!d) { d = document.createElement('div'); d.id = 'tc'; d.className = 'memRow good'; d.textContent = 'x'; document.body.appendChild(d); } return getComputedStyle(d).borderTopColor; });
  const before = await col(); await a.evaluate(() => { window.__pc.S.cfg.cvd = true; window.__pc.applyCfg(); });
  const after = await col(); console.log(before, '->', after);
  if (!/34, 197, 94/.test(before)) errs.push('the good row was not green to begin with: ' + before);
  if (!/59, 130, 246/.test(after)) errs.push('the good row did not turn blue: ' + after);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
