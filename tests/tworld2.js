// the world's shape, the map (PLANWORLD 3, 5, 8, 11, 12, 13, 19): each district has its own light and ground and its own
// sound; Patrol HQ sits in Central as the hub; places have names you hear on the radio; the river runs through
// Riverside; roads leave town on the overview
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=19';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForTimeout(1200);
  const r = await a.evaluate(async () => { const pc = window.__pc, sh = pc.shape(), m = await import('/academy/world.js'); const themes = [0, 1, 2, 3, 4].map((d) => m.buildDistrict(d).D.theme); const river = m.buildDistrict(2).river;
    pc.FMAP.open(); await new Promise((r) => setTimeout(r, 400)); const fc = document.querySelector('.fmCity'), out = !!fc && fc.querySelectorAll('g[stroke-dasharray="3 3"] path').length === 2; pc.FMAP.close(); return Object.assign(sh, { themes, river, out }); });
  console.log(JSON.stringify(r));
  if (new Set(r.lamps).size !== 5) errs.push('the districts don\'t each have their own light');
  if (new Set(r.themes).size !== 5) errs.push('the districts don\'t each have their own ground: ' + r.themes);
  if (!r.hq) errs.push('Patrol HQ is not in Central');
  if (!r.near || typeof r.near !== 'string') errs.push('no place name near you');
  if (!r.river) errs.push('Riverside has no river');
  if (r.sound !== 5) errs.push('the districts don\'t each have a sound');
  if (!r.out) errs.push('no roads out of town on the overview');
  if (!(r.tscale[0] < r.tscale[4] && r.tscale[4] > 1)) errs.push('traffic does not climb with the term: ' + r.tscale);
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
