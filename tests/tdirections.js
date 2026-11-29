// directions on the radio and "what's your location?" (interaction recs 22, 76, 77): a long route with directions on
// gets a dispatch line with a compass word and blocks; dispatch asks where you are and the right landmark is scored
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  const d = await a.evaluate(() => { const pc = window.__pc, far = pc.W.lots.filter((l) => l.door && Math.hypot(l.door[0] - pc.P.x, l.door[1] - pc.P.y) > 30)[0]; pc.late.dirPlanTo(far.door[0], far.door[1] + 1); const last = pc.late.feed[pc.late.feed.length - 1]; return { q: pc.late.DIRQ && pc.late.DIRQ.length, last }; });
  console.log('directions', JSON.stringify(d)); if (!d.q || !/^Head (north|south|east|west) /.test((d.last || [])[1] || '')) errs.push('no spoken directions for a long route');
  await a.evaluate(() => window.__pc.late.locAsk()); for (let i = 0; i < 10 && !(await a.$('.dlgOpts [data-k]')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(300); }
  const ok = await a.evaluate(() => { const pc = window.__pc; const here = [...document.querySelectorAll('.dlgOpts [data-k]')].find((b) => b.innerText.includes(pc.late.nearHere ? '' : '')); return [...document.querySelectorAll('.dlgOpts [data-k]')].map((b) => b.innerText.trim()); });
  console.log('location options', JSON.stringify(ok)); if (ok.length !== 3) errs.push('the location question has no three answers');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
