// your manner moves your partner a little (PLAN100 item 40): the first time a shift you talk the way your partner likes
// (Walsh: straight or funny), their trust goes up by one; a tone they don't care for changes nothing; never twice a shift
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=28';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, cfg: { rideWith: 'walsh' }, pmem: { walsh: { t: 60, log: [] } } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.PART, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, t = () => pc.S.pmem.walsh.t; const t0 = t(); pc.toneTrust('warm'); const t1 = t(); pc.toneTrust('straight'); const t2 = t(); pc.toneTrust('funny'); const t3 = t(); return { t0, t1, t2, t3, told: pc.S.pmem.walsh.log.slice(-1)[0] }; });
  console.log(JSON.stringify(r)); if (r.t1 !== r.t0) errs.push('a tone Walsh does not care for moved his trust'); if (r.t2 !== r.t0 + 1) errs.push('talking straight did not raise his trust by one'); if (r.t3 !== r.t2) errs.push('it moved twice in one shift');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
