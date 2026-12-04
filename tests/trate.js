// how was that shift? (PLAN100 item 100): the shift report ends with an optional one-tap rating; a tap thanks you,
// keeps it on the device and sends it with no name; skipping twice stops asking for a while; it can be turned off
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 420, height: 860 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=13';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.endOfWatch(); }); await a.waitForSelector('#rateBox', { timeout: 8000 }).catch(() => {});
  if (!(await a.$('#rateBox'))) errs.push('no rating on the shift report');
  else { await a.screenshot({ path: 'trate.png' }); await a.click('#rateBox [data-rate="3"]'); await a.waitForTimeout(300);
    const r = await a.evaluate(() => ({ said: document.querySelector('#rateBox small').textContent, rates: window.__pc.S.rates, sent: document.getElementById('rateBox').classList.contains('sent') })); console.log(JSON.stringify(r));
    if (!r.sent || !/Thanks/.test(r.said)) errs.push('tapping a face did not thank you'); if (!r.rates || r.rates.length !== 1 || r.rates[0][1] !== 3) errs.push('the rating was not kept'); }
  const off = await a.evaluate(() => { const pc = window.__pc; pc.S.cfg.rateAsk = false; pc.closeModal(); pc.endOfWatch(); return new Promise((ok) => setTimeout(() => ok(!document.getElementById('rateBox')), 800)); }); if (!off) errs.push('turned off, it still asked');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
