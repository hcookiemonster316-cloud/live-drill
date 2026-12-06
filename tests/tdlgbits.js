// dialogue plan items 29, 31, 46: passers-by have a two-line exchange for pairs, a welcome back after days away,
// and rumors can name the regular they came from
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, lastSeen: Date.now() - 6 * 864e5 })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc; pc.FX.rain = false; const pair = pc.lineFor('pair'), away = pc.lineFacts().away, back = pc.lineFor('partner'); return { pair, away, back }; });
  console.log(JSON.stringify(r)); const bad = []; if (!/\|/.test(r.pair || '')) bad.push('no two-line pair'); if (!r.away) bad.push('days away not seen'); if (!/remembered where the station|gone a while/.test(r.back || '')) bad.push('partner did not welcome you back');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
