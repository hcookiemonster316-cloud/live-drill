// skills that change what you can do (PLAN100 item 23): learning an active skill puts its ability on the HUD with its
// uses; a passive one doesn't; the ability's button names it
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=22';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 2500, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, el = () => document.getElementById('abil'), n = () => (el() ? el().querySelectorAll('[data-ab]').length : 0); const n0 = n(); pc.learnSkill('com1'); const n1 = n(); pc.learnSkill('com3'); const b = el() && el().querySelector('[data-ab="summon"]');
    return { n0, n1, n2: n(), title: b ? b.title : '', uses: b ? b.textContent : '' }; });
  console.log(JSON.stringify(r));
  if (r.n1 !== r.n0) errs.push('a passive skill put a button on the HUD'); if (r.n2 !== r.n0 + 1 || !/Community Policing/.test(r.title) || !/2/.test(r.uses)) errs.push('the active skill did not show its ability with two uses');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
