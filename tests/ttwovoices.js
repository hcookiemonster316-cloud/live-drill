// dialogue plan item 16: once a shift, dispatch calls your number mid-story; both answers are offered and play, and an
// upset caller minds being put on hold
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8&twov';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); const c = { prio: 3, title: 'Noise', rules: { intent: 'angry' } }; const L = pc.twoVoices(c, 'castillo'), again = pc.twoVoices(c, 'castillo'); const ch = L && L.find((x) => x[0] === 'choice'); return { n: ch ? ch[1].length : 0, upsetLine: ch ? ch[1][0].reply[2][1] : '', again: !!again }; });
  console.log(JSON.stringify(r)); const bad = []; if (r.n !== 2) bad.push('two answers not offered'); if (!/middle of something/.test(r.upsetLine)) bad.push('upset caller did not mind'); if (r.again) bad.push('offered twice in a shift');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
