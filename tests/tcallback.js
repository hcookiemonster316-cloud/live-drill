// dialogue plan item 3, callback scheduler: a setup that nobody went back for doesn't vanish; roll call says what
// came of it, and the unpaid count drops to zero after it's told
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, M = pc.MEM; pc.closeModal(); const sh = M.shiftNo;
    M.seeds.push({ k: 'callback', who: 'Ann Pruitt', where: 'Oak St', x: 5, y: 5, did: 0, due: sh, t: 'Noise complaint', sh, right: 1, n: 1 });
    const u0 = M.unpaid; for (let i = 0; i < 4; i++) M.onShift(); const u1 = M.unpaid; M.briefing(); const txt = document.getElementById('modal').innerText; pc.closeModal();
    return { u0, u1, after: M.unpaid, told: /Another unit took it/.test(txt), named: /Ann Pruitt|Noise complaint/.test(txt) }; });
  console.log(JSON.stringify(r)); const bad = [];
  if (!r.told || !r.named) bad.push('faded setup was not told at roll call'); if (r.after !== 0) bad.push('unpaid count did not clear: ' + r.after);
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
