// ping the world (interaction rec 3): long-press or right-click a car and the radio call writes itself with colour,
// place and heading; pinging again inside ten seconds draws a word about radio discipline
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  const said = await a.evaluate(() => { const pc = window.__pc, c = pc.traffic.find((x) => !x.bk); c.x = pc.P.x + 2; c.y = pc.P.y + 1; c.path = []; c.stopped = true; const [sx, sy] = pc.scr(c.x, c.y); pc.late.pingAt(sx, sy); return pc.late.feed[pc.late.feed.length - 1]; });
  console.log('ping', JSON.stringify(said)); if (!said || !/Eyes on a .* car at .*heading/.test(said[1])) errs.push('pinging a car did not write the radio call');
  await a.evaluate(() => { const pc = window.__pc; pc.late.pingAt(400, 300); }); await a.waitForFunction(() => window.__pc.late.feed.slice(-4).some((x) => /One at a time/.test(x[1])), null, { timeout: 8000 }).catch(() => {}); const spam = await a.evaluate(() => [(window.__pc.S.stat || {}).pingSpam, window.__pc.late.feed.slice(-3).some((x) => /One at a time/.test(x[1]))]); console.log('spam', JSON.stringify(spam)); if (!spam[0] || !spam[1]) errs.push('a second quick ping drew no discipline note');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
