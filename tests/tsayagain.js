// dialogue plan item 23: "Say again" on the call card asks dispatch to repeat the call in short words, once a call
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); for (let k = 0; k < 6 && !pc.call; k++) pc.dispatchCall(); });
  await a.waitForSelector('#ccAgain', { timeout: 10000 }); await a.evaluate(() => document.getElementById('ccAgain').click()); await a.waitForFunction(() => { const c = window.__pc.call; return c && document.getElementById('radio').innerText.indexOf(c.title) >= 0; }, null, { timeout: 8000 }).catch(() => {}); /* the repeat can wait for the call intro to finish */
  const r = await a.evaluate(() => ({ radio: document.getElementById('radio').innerText, again: !!document.getElementById('ccAgain'), title: window.__pc.call && window.__pc.call.title }));
  console.log(JSON.stringify(r)); const bad = []; if (r.title && r.radio.indexOf(r.title) < 0) bad.push('dispatch did not repeat the call'); if (r.again) bad.push('button still offered');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
