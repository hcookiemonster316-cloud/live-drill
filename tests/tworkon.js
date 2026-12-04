// one thing to work on (PLAN100 item 8): the shift report names the part of a call that went worst most often this
// shift, in the debrief's own words; a shift with nothing weak shows nothing
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 420, height: 860 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=18';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.SS, null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; pc.SS.lows = [['Body camera', 'Off at contact'], ['Statement', 'Taken late, some detail drifted'], ['Body camera', 'Off at contact']]; pc.closeModal(); pc.endOfWatch(); });
  await a.waitForSelector('.rptWork', { timeout: 6000 }).catch(() => {}); const t = await a.evaluate(() => ((document.querySelector('.rptWork') || {}).textContent || '')); console.log(t);
  if (!/Body camera \(2 calls\): Off at contact/.test(t)) errs.push('the report did not name the most common weak spot');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
