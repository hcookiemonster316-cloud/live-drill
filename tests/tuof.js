// the use-of-force timeline (interaction rec 52): when a talk gets away, you order the key moments from memory and the
// footage is laid under it; a correct order matches, a swapped one is flagged
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); const pc = window.__pc; pc.DE.start({ deesc: 'lockout', where: 'Main St', x: pc.P.x, y: pc.P.y }, () => {}); });
  for (let i = 0; i < 12 && !(await a.$('#deUof')); i++) { await a.evaluate(() => { const D = window.__pc.DE; if (D.state) { D.state.voice = 'loud'; D.state.T = D.state.turn < 3 ? 50 : 97; } const bs = [...document.querySelectorAll('.deOpts [data-k]')]; const b = bs[bs.length - 1]; if (b) b.click(); }); await a.waitForTimeout(200); }
  if (!(await a.$('#deUof'))) errs.push('losing the talk offered no force timeline'); else {
    await a.click('#deUof'); await a.waitForSelector('.uofPool button'); const n = await a.evaluate(() => document.querySelectorAll('.uofPool button').length);
    for (let j = 0; j < n; j++) await a.evaluate((j) => { const bs = [...document.querySelectorAll('.uofPool [data-k]')]; const b = bs.find((x) => +x.dataset.k === j); if (b) b.click(); }, j); await a.waitForTimeout(300);
    const r = await a.evaluate(() => [document.querySelector('.deHead b').textContent, document.querySelectorAll('.uofStrip li.ok').length]); console.log('in order', n, JSON.stringify(r)); if (!/Matches the footage/.test(r[0])) errs.push('the right order did not match the footage'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
