// officer's eye (interaction rec 40): E (or the chip) reveals nearby details for a moment, three uses, refilled at the
// next call; a stash nearby becomes visible
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); pc.FX.caches.push({ x: pc.P.x + 3, y: pc.P.y + 2, shown: false, test: 1 }); });
  await a.waitForFunction(() => window.__pc.free, null, { timeout: 15000 }).catch(() => {}); /* not during the chapter card */ for (let i = 0; i < 30 && (await a.evaluate(() => window.__pc.S.eye)) !== 2; i++) { await a.evaluate(() => { document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); document.getElementById('hEye').click(); }); await a.waitForTimeout(400); } /* a chapter card or scene can hold it for a moment */
  const r = await a.evaluate(() => { const pc = window.__pc, c = pc.FX.caches.find((x) => x.test); return { shown: c.shown, left: pc.S.eye, txt: document.getElementById('hEye').textContent, dim: document.body.classList.contains('eyeOn') }; }); console.log('eye', JSON.stringify(r));
  if (!r.shown) errs.push('the eye did not reveal the stash'); if (r.left !== 2 || r.txt !== 'EYE 2') errs.push('the eye did not count a use'); if (!r.dim) errs.push('no visual answer to the eye');
  await a.evaluate(() => { const pc = window.__pc; pc.S.eye = 0; pc.late.eyeUse(); }); const used = await a.evaluate(() => [window.__pc.S.eye, document.getElementById('hEye').disabled]); if (used[0] !== 0) errs.push('the eye went below zero');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
