// dialogue plan item 28: a regular whose friendship has grown past what they've told you is marked as having something
// new; hearing the line clears it; the setting hides the marks
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S, n = { id: 'ruth', name: 'Ruth' }; S.npc = S.npc || {}; S.npc.ruth = 3; S.heart = {}; const before = pc.hasNew(n); S.heart.ruth = 3; const after = pc.hasNew(n); S.npc.ruth = 0; const stranger = pc.hasNew(n); return { before, after, stranger }; });
  console.log(JSON.stringify(r)); const bad = []; if (!r.before) bad.push('a friend with an unheard line is not marked'); if (r.after) bad.push('still marked after hearing it'); if (r.stranger) bad.push('a stranger is marked');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
