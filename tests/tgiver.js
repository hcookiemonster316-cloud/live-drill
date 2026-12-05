// gear with a story (PLAN100 item 27): gear earned with a rank says who handed it over and why; a find has no giver
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=24';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => { window.__pc.closeModal(); window.__pc.queueLoot('Rank 25', 1, 'u'); });
  const g = await a.waitForFunction(() => { const e = document.querySelector('.rvGiver'); return e ? e.textContent : null; }, null, { timeout: 25000 }).then((h) => h.jsonValue(), () => null);
  console.log('giver:', g); if (!g || !/Rank 25/.test(g)) errs.push('gear earned with a rank did not say who handed it over');
  await a.screenshot({ path: 'tgiver.png' });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
