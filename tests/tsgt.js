// the sergeant changes (PLAN100 item 33): Castillo's line at the top of a shift reads your record: disappointed after
// bad shifts, warm after good ones (past the first ranks), skeptical while you're new; once a shift at most
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&seed=25';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 2600, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForTimeout(1200);
  const say = (g) => a.evaluate((g) => { const pc = window.__pc, S = pc.S; S.recentG = g; if (S.vpart === 'castillo') S.vpart = null; /* with Castillo riding along there's no roll-call line; this test is about the line */ for (let i = 0; i < 30; i++) { S.sgtSh = -1; pc.sgtLine(); if (S.sgtSh !== -1) return true; } return false; }, g);
  const B = ["Last few shifts weren't you", "talk after shift", "I'm not angry. I'm watching", 'Every call, every step. I mean it', 'You know better than what', 'One good shift starts it over'], G = ['Good week', 'getting read upstairs', 'one to watch', 'Keep doing what you did', 'You make my job easier', 'asked for you by name'];
  const heard = (L) => a.waitForFunction((L) => L.some((x) => document.body.textContent.includes(x)), L, { timeout: 25000 }).then(() => true, () => false);
  await say(['D', 'C', 'D']); const bad = await heard(B); await say(['S', 'A', 'S']); const good = await heard(G);
  const r = { bad, good };
  console.log(JSON.stringify(r)); if (!r.bad) errs.push('no disappointed line after bad shifts'); if (!r.good) errs.push('no warm line after good shifts');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
