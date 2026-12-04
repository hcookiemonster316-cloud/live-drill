// calm, seeded test mode (PLAN100 item 98): ?seed=N makes Math.random repeat, so two loads with the same seed draw the
// same city (the city thread, the first people on the street); ?calm keeps the city's own interruptions (unit leads,
// rumors, nudges, rare finds, street flaggers) from popping up while a test works. __pc.calm() turns it on and off.
const { chromium } = require('playwright');
const URL0 = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle';
const SAVE = { cs: '1-Alpha-12', home: 0, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 1300, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } };
async function run(b, q) { const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(URL0); await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), SAVE);
  await a.goto(URL0 + q); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.peds && window.__pc.peds.length, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc; return { thread: pc.S.thread && pc.S.thread.id, peds: window.__peds0, calm: typeof pc.calm === 'function' }; });
  r.errs = errs; return { a, r }; }
(async () => { const b = await chromium.launch(); const fail = [];
  const one = await run(b, '&seed=7&calm');
  // calm: the unit lead does not interrupt, even when asked to look
  const a = one.a; await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.unitTick(); }); await a.waitForTimeout(1500);
  const lead = await a.evaluate(() => window.__pc.S.unitGo || null); if (lead) fail.push('a unit lead interrupted in calm mode: ' + lead);
  await a.evaluate(() => { window.__pc.calm(false); window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.unitTick(); }); await a.waitForFunction(() => window.__pc.S.unitGo, null, { timeout: 8000 }).catch(() => {});
  const lead2 = await a.evaluate(() => window.__pc.S.unitGo || null); console.log('lead after calm off:', lead2);
  if (!lead2) fail.push('turning calm off did not let the unit lead through');
  await a.close(); const two = await run(b, '&seed=7&calm'), other = await run(b, '&seed=8&calm');
  console.log(JSON.stringify([one.r, two.r, other.r]));
  if (!one.r.calm) fail.push('no __pc.calm');
  const first = (x) => x.r.peds.split(' ').slice(0, 2).join(' '); /* the first people drawn; later ones depend on the game clock's hour */
  if (first(one) !== first(two)) fail.push('the same seed drew a different city');
  if (first(one) === first(other)) fail.push('a different seed drew the identical city (seed ignored?)');
  [one, two, other].forEach((x) => x.r.errs.forEach((e) => fail.push('page error: ' + e)));
  console.log(fail.length ? 'ERRORS ' + fail.join(' / ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0); })();
