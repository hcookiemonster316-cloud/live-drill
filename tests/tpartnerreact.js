// dialogue plan item 33: with a partner along, a choice that matters gets their face beside it (approves or winces)
// and a point of their trust
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=4';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, vpart: 'walsh' })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); pc.S.vpart = 'walsh'; pc.dialogue([['narr', 'A test line.'], ['narr', 'Another.']]); await new Promise((r) => setTimeout(r, 400)); const t0 = ((pc.S.pmem || {}).walsh || { t: 60 }).t;
    pc.partnerBeat({ trust: 1 }); const up = (document.querySelector('.ptReact') || {}).textContent || ''; const t1 = pc.S.pmem.walsh.t; pc.partnerBeat({ trust: -1 }); const dn = (document.querySelector('.ptReact') || {}).textContent || ''; return { up, dn, t0, t1, t2: pc.S.pmem.walsh.t }; });
  console.log(JSON.stringify(r)); const bad = []; if (!/approves/.test(r.up)) bad.push('no approve chip'); if (!/winces/.test(r.dn)) bad.push('no wince chip'); if (!(r.t1 === r.t0 + 1 && r.t2 === r.t1 - 1)) bad.push('partner trust did not move');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
