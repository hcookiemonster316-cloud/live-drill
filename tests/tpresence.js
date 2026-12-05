// presence joining and leaving (PLAN100 item 40): two cadets on the same district and shift see each other appear, and
// when one closes the game the other sees them go; others keep their own story (presence carries no quest state)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 900, height: 600 } }); const errs = [];
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7';
  const open = async (cs) => { const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(cs + ': ' + e.message)); await a.goto(U);
    await a.evaluate((cs) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs, home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })), cs);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.myUid, null, { timeout: 30000 }); return a; };
  const A = await open('1-Alpha-12'), B = await open('2-Bravo-7');
  const ub = await B.evaluate(() => window.__pc.myUid), ua = await A.evaluate(() => window.__pc.myUid);
  if (!ub || ub === ua) errs.push('the two cadets share an id');
  const seen = await A.waitForFunction((u) => !!window.__pc.others[u], ub, { timeout: 20000 }).then(() => true, () => false);
  const back = await B.waitForFunction((u) => !!window.__pc.others[u], ua, { timeout: 20000 }).then(() => true, () => false);
  const o = await A.evaluate((u) => { const x = window.__pc.others[u] || {}; return { keys: Object.keys(x).sort().join(','), story: 'story' in x || 'quest' in x || 'side' in x }; }, ub);
  console.log('seen', seen, back, JSON.stringify(o));
  if (!seen || !back) errs.push('the two cadets did not see each other join'); if (o.story) errs.push('presence carries quest state');
  await B.close({ runBeforeUnload: true });
  const gone = await A.waitForFunction((u) => !window.__pc.others[u], ub, { timeout: 20000 }).then(() => true, () => false);
  console.log('gone', gone); if (!gone) errs.push('the cadet who closed the game was still shown');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
