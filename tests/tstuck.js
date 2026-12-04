// stuck-state watchdog (PLAN100 item 97): paused with nothing on screen for about ten seconds comes back on its own;
// paused under a real card or menu stays paused
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=12';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  // nothing on screen: comes back
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.setPaused(true); });
  await a.waitForFunction(() => !window.__pc.paused, null, { timeout: 22000 }).catch(() => {}); const back = await a.evaluate(() => !window.__pc.paused); console.log('back on its own:', back);
  if (!back) errs.push('paused with nothing on screen stayed stuck');
  // a real menu: stays paused
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.settings(); window.__pc.setPaused(true); });
  await a.waitForTimeout(16000); const held = await a.evaluate(() => window.__pc.paused); if (!held) errs.push('the watchdog unpaused under an open menu');
  console.log('held under menu:', held);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
