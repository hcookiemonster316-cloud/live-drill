// rewards travel to the meter they fill (PLAN100 item 25): partner trust flies to the partner's pips (gold motes) and a
// learned fact to the facts meter (blue), not only RP to the rank line
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=26';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, cfg: { rideWith: 'walsh' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.FEEL, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const F = window.__pc.FEEL; window.__pc.closeModal(); F.fly(30, 400, 400, 'hMast', 'fact'); F.fly(20, 400, 400, 'hPtn', 'trust'); return { fact: document.querySelectorAll('.mote.fact').length, trust: document.querySelectorAll('.mote.trust').length, mast: !!document.getElementById('hMast'), ptn: !!(document.getElementById('hPtn') || {}).offsetParent }; });
  console.log(JSON.stringify(r)); if (r.mast && !r.fact) errs.push('no fact motes'); if (r.ptn && !r.trust) errs.push('no trust motes'); if (!r.mast) errs.push('no facts meter on the HUD');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
