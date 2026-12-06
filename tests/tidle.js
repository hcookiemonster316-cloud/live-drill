// dialogue plan item 14: a person waiting on your answer speaks up after 12 s (never a fail), and not on a quiz
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.dialogue([['castillo', 'So. What do you think we do here?'], ['choice', [{ t: 'Wait for backup', reply: [['castillo', 'Okay.']] }, { t: 'Go in now', reply: [['castillo', 'Okay.']] }], 'Your call.']]); });
  await a.waitForFunction(() => !!document.querySelector('.dlgOpts'), null, { timeout: 15000 }).catch(async () => { await a.evaluate(() => document.getElementById('dlg').click()); });
  await a.waitForFunction(() => !!document.querySelector('.dlgOpts'), null, { timeout: 15000 });
  const t0 = Date.now(); await a.waitForSelector('.dlgIdle', { timeout: 16000 }).catch(() => {}); const idle = await a.evaluate(() => (document.querySelector('.dlgIdle') || {}).textContent || ''); const dt = Date.now() - t0;
  await a.click('.dlgOpts [data-k="0"]'); await a.waitForTimeout(500); const stillOpen = await a.evaluate(() => !!document.querySelector('.dlgOpts'));
  console.log(JSON.stringify({ idle, dt, stillOpen })); const bad = []; if (!/Castillo|Dana/i.test(idle)) bad.push('no idle line'); if (dt < 10000) bad.push('idle line too early: ' + dt);
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
