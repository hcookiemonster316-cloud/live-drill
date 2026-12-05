// keyboard play (PLAN100 item 95): a dialogue choice can be reached with Tab and taken with Enter, and the focused
// button shows a visible ring
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=34';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => { window.__pc.closeModal(); window.__kp = null; window.__pc.dialogue([['choice', [{ t: 'First way', fx: () => { window.__kp = 1; } }, { t: 'Second way', fx: () => { window.__kp = 2; } }], 'Pick one']], () => {}); });
  await a.waitForSelector('#dlg .dlgOpts button', { timeout: 6000 });
  let ring = null; for (let i = 0; i < 25; i++) { await a.keyboard.press('Tab'); const f = await a.evaluate(() => { const e = document.activeElement; return e && e.closest && e.closest('#dlg .dlgOpts') && e.tagName === 'BUTTON' ? getComputedStyle(e).outlineStyle + '|' + e.textContent : null; }); if (f) { ring = f; break; } }
  if (!ring) errs.push('Tab never reached a choice'); else { await a.keyboard.press('Enter'); await a.waitForTimeout(400); const kp = await a.evaluate(() => window.__kp); console.log('focused:', ring, '· picked:', kp); if (!kp) errs.push('Enter did not take the focused choice'); if (/^none\|/.test(ring)) errs.push('no visible focus ring'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
